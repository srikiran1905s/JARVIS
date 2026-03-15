from agents.trace_agent import trace_agent_step

async def analyze_behavior(event_dict: dict) -> dict:
    """
    Behavior Analysis Agent Purpose:
    - detect unusual user activity
    - multiple login
    - admin access by guest
    - large download
    """
    event_id = event_dict.get("_id")
    user = str(event_dict.get("user", "")).lower()
    page = str(event_dict.get("page", "")).lower()
    event_name = str(event_dict.get("event", "")).lower()
    
    # Check for admin access by guest
    if "admin" in page and "guest" in user:
        event_dict["severity"] = "high"
        await trace_agent_step(event_id, "Behavior Agent", "User Access Check", f"Unusual activity: Guest attempted to access admin page")
        
    # Check for large downloads or data leaks
    elif "download" in event_name and "large" in event_name:
        event_dict["severity"] = "medium"
        await trace_agent_step(event_id, "Behavior Agent", "File Activity", f"Unusual activity: Large download detected")
        
    else:
        await trace_agent_step(event_id, "Behavior Agent", "User Access Check", f"Behavior appears normal for user {user}")
        
    return event_dict
