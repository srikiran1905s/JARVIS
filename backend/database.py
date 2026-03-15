from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pydantic import BaseModel, Field
from typing import Optional, Any
from datetime import datetime

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://192.168.56.101:27017/")
DATABASE_NAME = os.getenv("DATABASE_NAME", "cyberdefense")

client = AsyncIOMotorClient(MONGO_URI, serverSelectionTimeoutMS=5000)
db = client[DATABASE_NAME]

# Collections
logs_collection = db["logs"]
alerts_collection = db["alerts"]
agents_collection = db["agents"]
incidents_collection = db["incidents"]
responses_collection = db["responses"]
trace_collection = db["trace"]

# Models
class LogEvent(BaseModel):
    event: str
    user: str
    ip: str
    time: datetime = Field(default_factory=datetime.utcnow)
    page: str
    severity: str = "info"

class Alert(BaseModel):
    type: str
    severity: str
    action: str
    time: datetime = Field(default_factory=datetime.utcnow)
    status: str = "open"

class AgentStatus(BaseModel):
    name: str
    status: str
    last_run: datetime = Field(default_factory=datetime.utcnow)

class TraceEvent(BaseModel):
    event_id: str
    step: str
    agent: str
    message: str
    time: datetime = Field(default_factory=datetime.utcnow)

class Incident(BaseModel):
    attack_type: str
    ip: str
    blocked: bool
    time: datetime = Field(default_factory=datetime.utcnow)

class ResponseAction(BaseModel):
    action: str
    reason: str
    time: datetime = Field(default_factory=datetime.utcnow)
