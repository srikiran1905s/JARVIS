from agents.trace_agent import trace_agent_step

async def classify_threat(event_dict: dict) -> dict:
    """
    Threat Classification Agent Purpose:
    - classify threat
    - types: normal, suspicious, brute_force, ddos, unauthorized, data_leak, insider
    """
    event_id = event_dict.get("_id")
    event_name = str(event_dict.get("event", "")).lower()
    severity = event_dict.get("severity", "info")
    ml_class = event_dict.get("ml_classification", "normal")
    user = str(event_dict.get("user", "")).lower()
    
    threat_type = "normal"
    
    if ml_class == "attack" or severity in ["high", "critical"]:
        if "login" in event_name or "brute" in event_name:
            threat_type = "brute_force"
        elif "ddos" in event_name or event_dict.get("request_count", 0) > 100:
            threat_type = "ddos"
        elif "admin" in str(event_dict.get("page", "")).lower() and "guest" in user:
            threat_type = "unauthorized"
        elif "download" in event_name:
            threat_type = "data_leak"
        elif "insider" in event_name or ("admin" in user and "unusual" in event_name):
            threat_type = "insider"
        else:
            threat_type = "suspicious"
            
    elif ml_class == "suspicious" or severity == "medium":
        threat_type = "suspicious"
        
    event_dict["threat_classification"] = threat_type
    
    await trace_agent_step(event_id, "Threat Agent", "Classification", f"Classified threat as: {threat_type}")
    
    return event_dict
