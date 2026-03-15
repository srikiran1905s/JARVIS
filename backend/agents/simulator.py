import asyncio
from datetime import datetime
import uuid
from database import logs_collection
from agents.workflow_controller import process_log_workflow
import random

async def trigger_simulation():
    """
    Simulates a Brute Force Attack by sending multiple failed login events rapidly from the same IP.
    """
    attacker_ip = f"{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}"
    
    # 1. Send normal traffic first
    for i in range(5):
        log_id = str(uuid.uuid4())
        event = {
            "_id": log_id,
            "event": "page load",
            "user": "anonymous",
            "ip": f"192.168.1.{random.randint(10, 50)}",
            "page": "/home",
            "time": datetime.utcnow(),
            "severity": "info"
        }
        await logs_collection.insert_one(event)
        await process_log_workflow(event)
        
    await asyncio.sleep(2)
    
    # 2. Trigger Brute Force from attacker_ip
    for i in range(15):
        log_id = str(uuid.uuid4())
        event = {
            "_id": log_id,
            "event": "failed login",
            "user": "admin",
            "ip": attacker_ip,
            "page": "/login",
            "time": datetime.utcnow(),
            "severity": "info" # Before analyzer
        }
        await logs_collection.insert_one(event)
        await process_log_workflow(event) # Background task
        await asyncio.sleep(0.1) # Rapid requests

    # 3. Simulate Data Leak Attempt
    log_id = str(uuid.uuid4())
    event = {
        "_id": log_id,
        "event": "large file download",
        "user": "guest",
        "ip": f"10.0.0.{random.randint(1,200)}",
        "page": "/admin/backup.zip",
        "time": datetime.utcnow(),
        "severity": "info"
    }
    await logs_collection.insert_one(event)
    await process_log_workflow(event)
