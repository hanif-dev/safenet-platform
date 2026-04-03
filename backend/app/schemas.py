from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# Auth
class UserCreate(BaseModel):
    username: str
    email: str
    full_name: str
    password: str

class UserOut(BaseModel):
    id: int
    username: str
    email: str
    full_name: str
    role: str
    is_active: bool
    created_at: datetime
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut

class LoginRequest(BaseModel):
    username: str
    password: str

# Scan
class URLScanRequest(BaseModel):
    url: str

class TextScanRequest(BaseModel):
    text: str
    language: str = "auto"  # auto, en, ja

class ScanResponse(BaseModel):
    scan_type: str
    input_data: str
    threat_level: str
    threat_category: str
    confidence_score: float
    indicators: List[str]
    explanation: str
    recommendations: List[str]
    id: Optional[int] = None
    created_at: Optional[datetime] = None
    class Config:
        from_attributes = True

# Incident Reports
class IncidentCreate(BaseModel):
    title: str
    description: str
    threat_category: str
    threat_level: str
    evidence: Optional[str] = None
    reporter_name: str
    reporter_contact: str

class IncidentUpdate(BaseModel):
    status: Optional[str] = None
    assigned_to: Optional[str] = None
    resolution: Optional[str] = None

class IncidentOut(BaseModel):
    id: int
    title: str
    description: str
    threat_category: str
    threat_level: str
    reporter_name: str
    status: str
    assigned_to: Optional[str]
    created_at: datetime
    class Config:
        from_attributes = True

# Dashboard
class DashboardStats(BaseModel):
    total_scans: int
    threats_detected: int
    open_incidents: int
    resolved_incidents: int
    threat_breakdown: dict
    recent_scans: List[dict]
    threat_trend: List[dict]
