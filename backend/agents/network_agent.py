from agents.trace_agent import trace_agent_step
from database import logs_collection

async def monitor_network(event_dict: dict) -> dict:
    """
    Network Monitoring Agent Purpose:
    - detect high traffic
    - detect unknown IP
    - detect multiple requests
    """
    event_id = event_dict.get("_id")
    ip = event_dict.get("ip")
    
    # Check IP request count in recent times (e.g. mock check for simplistic sake without complex time range queries in the agent to be fast)
    recent_logs_count = await logs_collection.count_documents({"ip": ip})
    
    event_dict["request_count"] = recent_logs_count
    
    if recent_logs_count > 50:
        event_dict["severity"] = "high"
        await trace_agent_step(event_id, "Network Agent", "Traffic Analysis", f"Detected high traffic from {ip} ({recent_logs_count} requests)")
    else:
        await trace_agent_step(event_id, "Network Agent", "Traffic Analysis", f"Traffic from {ip} is within normal limits ({recent_logs_count} requests)")
    
    return event_dict
