from fastapi import FastAPI, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import asyncio
import httpx
import json
from datetime import datetime
import uuid

from database import (
    db, LogEvent, Alert, AgentStatus, TraceEvent, 
    logs_collection, alerts_collection, agents_collection, trace_collection
)
from agents.workflow_controller import process_log_workflow

# SSE broadcast queue for real-time threat alerts
_threat_subscribers: list[asyncio.Queue] = []

async def broadcast_threat(threat: dict):
    for q in _threat_subscribers:
        await q.put(threat)

app = FastAPI(title="Multi-Agent Cyber Defense Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class LogPayload(BaseModel):
    event: str
    user: str
    ip: str
    page: str

@app.post("/api/log")
async def receive_log(payload: LogPayload, background_tasks: BackgroundTasks):
    log_id = str(uuid.uuid4())
    event_dict = payload.model_dump()
    event_dict["_id"] = log_id
    event_dict["time"] = datetime.utcnow()
    event_dict["severity"] = "info" # default
    
    # Store immediate log
    await logs_collection.insert_one(event_dict)
    
    # Trigger multi-agent workflow in background
    background_tasks.add_task(process_log_workflow, event_dict)
    
    return {"status": "received", "id": log_id}

@app.get("/api/logs")
async def get_logs(limit: int = 100):
    logs = await logs_collection.find().sort("time", -1).limit(limit).to_list(limit)
    for log in logs:
        log["id"] = str(log.pop("_id", uuid.uuid4()))
    return logs

@app.get("/api/alerts")
async def get_alerts(limit: int = 50):
    alerts = await alerts_collection.find().sort("time", -1).limit(limit).to_list(limit)
    for alert in alerts:
        alert["id"] = str(alert.pop("_id", uuid.uuid4()))
    return alerts

@app.get("/api/trace")
async def get_traces(limit: int = 100):
    traces = await trace_collection.find().sort("time", -1).limit(limit).to_list(limit)
    for t in traces:
        t["id"] = str(t.pop("_id", uuid.uuid4()))
        if "event_id" in t:
            t["event_id"] = str(t["event_id"])
    return traces

@app.get("/api/agents")
async def get_agents():
    agents = await agents_collection.find().to_list(100)
    for a in agents:
        a["id"] = str(a.pop("_id", uuid.uuid4()))
    return agents

@app.post("/api/simulate")
async def simulate_attack(background_tasks: BackgroundTasks):
    from agents.simulator import trigger_simulation
    background_tasks.add_task(trigger_simulation)
    return {"status": "simulation_started"}

@app.post("/api/ingest")
async def ingest_from_vm(background_tasks: BackgroundTasks):
    """Fetch alerts from Ubuntu VM, run each through the full agent pipeline."""
    async with httpx.AsyncClient(timeout=10) as client:
        resp = await client.get("http://192.168.56.101:5000/alerts")
        resp.raise_for_status()
        vm_alerts = resp.json()

    ingested = 0
    for alert in vm_alerts:
        log_id = str(alert.get("_id", uuid.uuid4()))
        # Check if already processed
        existing = await logs_collection.find_one({"_id": log_id})
        if existing:
            continue

        event_dict = {
            "_id": log_id,
            "event": alert.get("type", "unknown"),
            "user": alert.get("user", "unknown"),
            "ip": alert.get("source_ip", alert.get("ip", "unknown")),
            "page": "/vm-alert",
            "time": datetime.utcnow(),
            "severity": "info",
            "detail": alert.get("detail", ""),
            "blocked": alert.get("blocked", False),
            "raw": alert,
        }
        await logs_collection.insert_one(event_dict)
        background_tasks.add_task(_run_pipeline_and_broadcast, event_dict.copy())
        ingested += 1

    return {"status": "ok", "ingested": ingested}

async def _run_pipeline_and_broadcast(event_dict: dict):
    """Run full agent pipeline then broadcast threat via SSE."""
    result = await process_log_workflow(event_dict)
    # process_log_workflow returns None on error; use event_dict which is mutated in-place
    threat = event_dict.get("threat_classification", "unknown")
    severity = event_dict.get("severity", "info")
    ip = event_dict.get("ip", "unknown")
    ai = event_dict.get("ai_analysis", "")
    action = event_dict.get("recommended_action", "none")

    if threat not in ("normal", None) or severity in ("high", "critical"):
        await broadcast_threat({
            "threat": threat,
            "severity": severity,
            "ip": ip,
            "action": action,
            "summary": ai[:120] if ai else f"{threat} detected from {ip}",
            "time": datetime.utcnow().strftime("%H:%M:%S"),
        })

@app.get("/api/threat-alerts")
async def threat_alerts_sse():
    """SSE stream — pushes threat alert JSON whenever a new threat is detected."""
    queue: asyncio.Queue = asyncio.Queue()
    _threat_subscribers.append(queue)

    async def event_stream():
        try:
            while True:
                threat = await queue.get()
                yield f"data: {json.dumps(threat)}\n\n"
        finally:
            _threat_subscribers.remove(queue)

    return StreamingResponse(event_stream(), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})

@app.get("/api/health")
async def health_check():
    return {"status": "ok"}

@app.on_event("startup")
async def start_polling():
    asyncio.create_task(poll_ubuntu())

async def poll_ubuntu():
    while True:
        try:
            async with httpx.AsyncClient(timeout=5) as client:
                resp = await client.get("http://192.168.56.101:5000/logs")
                vm_logs = resp.json()
            for log in vm_logs:
                log_id = str(log.get("_id", str(uuid.uuid4())))
                existing = await logs_collection.find_one({"_id": log_id})
                if existing:
                    continue
                event_dict = {
                    "_id": log_id,
                    "event": log.get("event", "unknown"),
                    "user": log.get("user", "attacker"),
                    "ip": log.get("ip", "unknown"),
                    "page": log.get("page", "/attack"),
                    "time": datetime.utcnow(),
                    "severity": log.get("severity", "high"),
                    "detail": log.get("detail", ""),
                    "blocked": log.get("blocked", False),
                    "threat_classification": log.get("threat_classification", "Attack"),
                    "recommended_action": "block ip",
                    "ai_analysis": log.get("detail", ""),
                    "ml_score": 0.95,
                    "ml_classification": log.get("event", "Attack")
                }
                await logs_collection.insert_one(event_dict)
                print(f"Synced from Ubuntu: {log.get('ip')}")
        except Exception as e:
            print(f"Polling error: {e}")
        await asyncio.sleep(3)
