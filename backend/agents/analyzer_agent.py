from agents.trace_agent import trace_agent_step

async def analyze_log(event_dict: dict) -> dict:
    """
    Analyzer Agent Purpose:
    - parse log
    - extract event type
    - determine severity
    """
    event_id = event_dict.get("_id")
    event_name = str(event_dict.get("event", "")).lower()
    page = str(event_dict.get("page", "")).lower()
    user = str(event_dict.get("user", "")).lower()
    
    severity = "info"
    
    if "admin" in page or "admin" in user:
        severity = "medium"
        
    if "failed" in event_name or "error" in event_name:
        severity = "high"
        
    if "attack" in event_name or "brute" in event_name or "ddos" in event_name:
        severity = "critical"
        
    event_dict["severity"] = severity
    event_dict["event_type"] = "login" if "login" in event_name else ("access" if "access" in event_name else "network")
    
    await trace_agent_step(event_id, "Analyzer Agent", "Parse Log", f"Extracted event type '{event_dict['event_type']}', determined base severity: {severity}")
    
    return event_dict
