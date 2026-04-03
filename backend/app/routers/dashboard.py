from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from app.database import get_db
from app import models, schemas
from app.auth import get_current_user

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/stats", response_model=schemas.DashboardStats)
def get_stats(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    total_scans = db.query(models.ScanResult).count()
    threats_detected = db.query(models.ScanResult).filter(
        models.ScanResult.threat_level != "safe"
    ).count()
    open_incidents = db.query(models.IncidentReport).filter(
        models.IncidentReport.status == "open"
    ).count()
    resolved_incidents = db.query(models.IncidentReport).filter(
        models.IncidentReport.status == "resolved"
    ).count()

    # Threat breakdown
    breakdown_rows = db.query(
        models.ScanResult.threat_category,
        func.count(models.ScanResult.id)
    ).group_by(models.ScanResult.threat_category).all()
    threat_breakdown = {row[0]: row[1] for row in breakdown_rows}

    # Recent scans (last 10)
    recent = (db.query(models.ScanResult)
              .order_by(models.ScanResult.created_at.desc())
              .limit(10).all())
    recent_scans = [{
        "id": s.id,
        "scan_type": s.scan_type,
        "threat_level": s.threat_level,
        "threat_category": s.threat_category,
        "confidence_score": s.confidence_score,
        "created_at": s.created_at.isoformat() if s.created_at else None,
    } for s in recent]

    # Threat trend (last 7 days)
    trend = []
    for i in range(6, -1, -1):
        day = datetime.utcnow().date() - timedelta(days=i)
        day_start = datetime.combine(day, datetime.min.time())
        day_end = datetime.combine(day, datetime.max.time())
        count = db.query(models.ScanResult).filter(
            models.ScanResult.created_at >= day_start,
            models.ScanResult.created_at <= day_end,
            models.ScanResult.threat_level != "safe"
        ).count()
        trend.append({"date": day.strftime("%m/%d"), "threats": count})

    return schemas.DashboardStats(
        total_scans=total_scans,
        threats_detected=threats_detected,
        open_incidents=open_incidents,
        resolved_incidents=resolved_incidents,
        threat_breakdown=threat_breakdown,
        recent_scans=recent_scans,
        threat_trend=trend,
    )
