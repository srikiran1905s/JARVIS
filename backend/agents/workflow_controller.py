from agents.log_agent import process_log
from agents.analyzer_agent import analyze_log
from agents.network_agent import monitor_network
from agents.behavior_agent import analyze_behavior
from agents.ml_agent import detect_anomalies
from agents.langchain_agent import reason_about_log
from agents.threat_agent import classify_threat
from agents.response_agent import trigger_response
import traceback

async def process_log_workflow(event_dict: dict):
    """
    Workflow Controller Agent Purpose:
    - control agent order: Log -> Analyzer -> Network -> Behavior -> ML -> LangChain -> Threat -> Response -> Trace (Internal)
    """
    try:
        # Pipeline execution
        event_dict = await process_log(event_dict)
        event_dict = await analyze_log(event_dict)
        event_dict = await monitor_network(event_dict)
        event_dict = await analyze_behavior(event_dict)
        event_dict = await detect_anomalies(event_dict)
        event_dict = await reason_about_log(event_dict)
        event_dict = await classify_threat(event_dict)
        event_dict = await trigger_response(event_dict)
        return event_dict
        
    except Exception as e:
        print(f"Workflow error: {e}")
        traceback.print_exc()
