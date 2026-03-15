from langchain_core.prompts import PromptTemplate
from langchain_community.llms import FakeListLLM
import os
from agents.trace_agent import trace_agent_step

# Configure the underlying LLM
use_fake = os.environ.get("OPENAI_API_KEY") is None

if use_fake:
    # A mock LLM returning predetermined responses for development/demo purposes
    responses = [
        "Multiple failed login attempts detected.\nThis matches brute force pattern.\nRecommended action: block IP.",
        "High volume of repetitive access detected.\nThis matches port scanning and reconnaissance.\nRecommended action: lock user.",
        "Unusual large file access by guest user.\nThis matches potential data exfiltration attempt.\nRecommended action: lock user.",
        "Traffic spike combined with multiple endpoint hits.\nThis matches DoS signature.\nRecommended action: block IP."
    ]
    llm = FakeListLLM(responses=responses)
else:
    from langchain_openai import OpenAI
    llm = OpenAI()

# Initialize the simple LangChain
prompt_template = PromptTemplate(
    input_variables=["event", "ip", "severity", "classification", "score"],
    template="""
    Analyze the following security event log and provide a reasoning, classify the threat, and recommend an action.
    
    Event Details:
    - Event: {event}
    - IP: {ip}
    - Base Severity: {severity}
    - ML Classification: {classification}
    - ML Anomaly Score: {score}
    
    Format:
    [Explanation of what happened]
    [Threat classification confirmation]
    Recommended action: [block IP | lock user | raise alert]
    """
)

chain = prompt_template | llm

async def reason_about_log(event_dict: dict) -> dict:
    """
    LangChain AI Agent Purpose:
    - reason about logs
    - explain attack
    - recommend action
    """
    event_id = event_dict.get("_id")
    event_name = event_dict.get("event", "Unknown")
    ip = event_dict.get("ip", "Unknown")
    severity = event_dict.get("severity", "info")
    classification = event_dict.get("ml_classification", "normal")
    score = event_dict.get("ml_score", 0.0)
    
    # Only run AI agent if the severity is medium/high/critical or ML classification is suspicious/attack
    if severity in ["medium", "high", "critical"] or classification in ["suspicious", "attack"]:
        # Run chain
        response = chain.invoke({
            "event": event_name,
            "ip": ip,
            "severity": severity,
            "classification": classification,
            "score": score
        })
        
        event_dict["ai_analysis"] = response
        
        # Extract recommended action roughly
        recommended_action = "raise alert"
        if "block ip" in response.lower() or "block" in response.lower():
            recommended_action = "block ip"
        elif "lock user" in response.lower() or "lock" in response.lower():
            recommended_action = "lock user"
            
        event_dict["recommended_action"] = recommended_action
        
        await trace_agent_step(event_id, "LangChain Agent", "AI Reasoning", f"Analysis complete. Recommendation: {recommended_action}")
    else:
        event_dict["ai_analysis"] = "Normal activity. No AI reasoning required."
        event_dict["recommended_action"] = "none"
        await trace_agent_step(event_id, "LangChain Agent", "AI Reasoning", f"Skipped AI reasoning due to low severity.")
        
    return event_dict
