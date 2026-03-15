from database import logs_collection
from agents.trace_agent import trace_agent_step

async def process_log(event_dict: dict) -> dict:
    """
    Log Agent Purpose:
    - receive logs from API
    - store in MongoDB
    - send to analyzer
    """
    event_id = event_dict.get("_id", "unknown")
    
    await trace_agent_step(event_id, "Log Agent", "Receive Log", f"Received log from {event_dict.get('ip')} for event {event_dict.get('event')}")
    
    # Store log is actually handled by the main.py immediately before workflow, 
    # but we can ensure it's logged here or do enrichment.
    
    return event_dict
