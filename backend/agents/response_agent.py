from datetime import datetime
from database import responses_collection, alerts_collection, incidents_collection
from agents.trace_agent import trace_agent_step

async def trigger_response(event_dict: dict) -> dict:
    """
    Response Agent Purpose:
    - trigger actions (block ip, lock user, raise alert, terminate session)
    - store in responses collection
    """
    event_id = event_dict.get("_id")
    severity = event_dict.get("severity", "info")
    recommended_action = event_dict.get("recommended_action", "none")
    ip = event_dict.get("ip", "unknown")
    threat = event_dict.get("threat_classification", "normal")
    
    action_taken = "none"
    
    # Simple logic mapping recommendation and threat to action
    if recommended_action == "block ip" or severity == "critical":
        action_taken = "block ip"
    elif recommended_action == "lock user" or threat == "insider":
        action_taken = "lock user"
    elif recommended_action == "raise alert" or severity == "high":
        action_taken = "raise alert"
        
    if action_taken != "none":
        # 1. Store response
        response_doc = {
            "action": action_taken,
            "reason": f"Triggered by {event_dict.get('ai_analysis', 'Policy')} for {threat}",
            "time": datetime.utcnow()
        }
        await responses_collection.insert_one(response_doc)
        
        # 2. Store alert
        alert_doc = {
            "type": threat,
            "severity": severity,
            "action": action_taken,
            "time": datetime.utcnow(),
            "status": "open"
        }
        await alerts_collection.insert_one(alert_doc)
        
        # 3. Store incident if critical
        if severity == "critical":
            incident_doc = {
                "attack_type": threat,
                "ip": ip,
                "blocked": action_taken == "block ip",
                "time": datetime.utcnow()
            }
            await incidents_collection.insert_one(incident_doc)
            
        await trace_agent_step(event_id, "Response Agent", "Trigger Action", f"Executing action: {action_taken}")
        
    else:
        await trace_agent_step(event_id, "Response Agent", "Trigger Action", f"No action required (Normal Activity)")
        
    return event_dict
