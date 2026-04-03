from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text, Enum
from sqlalchemy.sql import func
from app.database import Base
import enum

class ThreatLevel(str, enum.Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class ThreatCategory(str, enum.Enum):
    SCAM = "scam"
    PHISHING = "phishing"
    MONEY_LAUNDERING = "money_laundering"
    RADICALIZATION = "radicalization"
    MALWARE = "malware"
    FRAUD = "fraud"
    SAFE = "safe"

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True)
    email = Column(String(100), unique=True, index=True)
    full_name = Column(String(100))
    hashed_password = Column(String(255))
    role = Column(String(20), default="analyst")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class ScanResult(Base):
    __tablename__ = "scan_results"
    id = Column(Integer, primary_key=True, index=True)
    scan_type = Column(String(20))  # url, text, email
    input_data = Column(Text)
    threat_level = Column(String(20))
    threat_category = Column(String(30))
    confidence_score = Column(Float)
    indicators = Column(Text)  # JSON string
    analyst_note = Column(Text, nullable=True)
    scanned_by = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class IncidentReport(Base):
    __tablename__ = "incident_reports"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200))
    description = Column(Text)
    threat_category = Column(String(30))
    threat_level = Column(String(20))
    evidence = Column(Text, nullable=True)
    reporter_name = Column(String(100))
    reporter_contact = Column(String(100))
    status = Column(String(20), default="open")  # open, investigating, resolved
    assigned_to = Column(String(100), nullable=True)
    resolution = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class ThreatIntelligence(Base):
    __tablename__ = "threat_intelligence"
    id = Column(Integer, primary_key=True, index=True)
    ioc_type = Column(String(30))  # url, ip, hash, domain, phone
    ioc_value = Column(String(500), index=True)
    threat_category = Column(String(30))
    threat_level = Column(String(20))
    source = Column(String(100))
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    first_seen = Column(DateTime(timezone=True), server_default=func.now())
    last_seen = Column(DateTime(timezone=True), server_default=func.now())
