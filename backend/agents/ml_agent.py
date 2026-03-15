import numpy as np
from sklearn.ensemble import IsolationForest
from agents.trace_agent import trace_agent_step

# Initialize a global mock model
# In a real scenario, this would be trained periodically on historical data or loaded from disk.
# We will fit it lazily with some baseline data and the incoming data.
model = IsolationForest(contamination=0.1, random_state=42)

# Baseline "normal" training data (login_count, request_count, file_access_count, ip_change, admin_access)
baseline_data = np.array([
    [1, 5, 2, 0, 0],
    [2, 10, 5, 0, 0],
    [1, 8, 1, 0, 1],
    [3, 15, 8, 1, 0],
    [1, 2, 0, 0, 0],
    [2, 20, 10, 0, 0],
    [1, 4, 3, 0, 0]
])

is_fitted = False

async def detect_anomalies(event_dict: dict) -> dict:
    """
    ML Anomaly Detection Agent Purpose:
    - use machine learning to detect abnormal patterns
    - Input features: login_count, request_count, file_access_count, ip_change, admin_access
    - Output: normal, suspicious, attack
    """
    global is_fitted
    
    event_id = event_dict.get("_id")
    
    # Extract structural features (mocked up from event dict properties injected by previous agents)
    login_count = 1 if event_dict.get("event_type") == "login" else 0
    request_count = event_dict.get("request_count", 1)
    file_access_count = 1 if "file" in str(event_dict.get("event", "")).lower() else 0
    ip_change = 0 # simplistically 0 for this single event context
    admin_access = 1 if "admin" in str(event_dict.get("page", "")).lower() else 0
    
    features = np.array([[login_count, request_count, file_access_count, ip_change, admin_access]])
    
    if not is_fitted:
        model.fit(baseline_data)
        is_fitted = True
        
    # Predict (-1 is anomaly, 1 is normal)
    prediction = model.predict(features)[0]
    
    # Anomaly score (lower is more abnormal)
    score = model.decision_function(features)[0]
    
    classification = "normal"
    if prediction == -1:
        if score < -0.1:
            classification = "attack"
            event_dict["severity"] = "critical"
        else:
            classification = "suspicious"
            if event_dict.get("severity") in ["info", "low"]:
                event_dict["severity"] = "medium"
                
    event_dict["ml_classification"] = classification
    event_dict["ml_score"] = float(score)
    
    await trace_agent_step(event_id, "ML Agent", "Anomaly Detection", f"Isolation Forest prediction: {classification} (Score: {score:.3f})")
    
    return event_dict
