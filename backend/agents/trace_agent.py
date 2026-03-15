from datetime import datetime
from database import trace_collection

async def trace_agent_step(event_id: str, agent_name: str, step: str, message: str):
    """
    Trace Agent Purpose: store step by step execution
    """
    trace_record = {
        "event_id": event_id,
        "agent": agent_name,
        "step": step,
        "message": message,
        "time": datetime.utcnow()
    }
    await trace_collection.insert_one(trace_record)
    print(f"[{agent_name}] {step}: {message}")
