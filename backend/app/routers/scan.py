import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas
from app.auth import get_current_user
from app.services.scam_detector import analyze_text
from app.services.url_analyzer import analyze_url

router = APIRouter(prefix="/scan", tags=["Threat Scanner"])

def _save_scan(db, scan_type, input_data, result, user_id=None):
    record = models.ScanResult(
        scan_type=scan_type,
        input_data=input_data[:1000],
        threat_level=result["threat_level"],
        threat_category=result["threat_category"],
        confidence_score=result["confidence_score"],
        indicators=json.dumps(result["indicators"]),
        scanned_by=user_id,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record

@router.post("/url", response_model=schemas.ScanResponse)
def scan_url(
    req: schemas.URLScanRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    result = analyze_url(req.url)
    record = _save_scan(db, "url", req.url, result, current_user.id)
    return {
        **result,
        "scan_type": "url",
        "input_data": req.url,
        "id": record.id,
        "created_at": record.created_at,
    }

@router.post("/text", response_model=schemas.ScanResponse)
def scan_text(
    req: schemas.TextScanRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    result = analyze_text(req.text)
    record = _save_scan(db, "text", req.text, result, current_user.id)
    return {
        **result,
        "scan_type": "text",
        "input_data": req.text[:200] + "..." if len(req.text) > 200 else req.text,
        "id": record.id,
        "created_at": record.created_at,
    }

@router.post("/public/url", response_model=schemas.ScanResponse)
def scan_url_public(req: schemas.URLScanRequest, db: Session = Depends(get_db)):
    """Public endpoint — no auth required for demo/public portal."""
    result = analyze_url(req.url)
    record = _save_scan(db, "url", req.url, result)
    return {**result, "scan_type": "url", "input_data": req.url,
            "id": record.id, "created_at": record.created_at}

@router.post("/public/text", response_model=schemas.ScanResponse)
def scan_text_public(req: schemas.TextScanRequest, db: Session = Depends(get_db)):
    """Public endpoint — no auth required for demo/public portal."""
    result = analyze_text(req.text)
    record = _save_scan(db, "text", req.text, result)
    return {**result, "scan_type": "text",
            "input_data": req.text[:200] + "..." if len(req.text) > 200 else req.text,
            "id": record.id, "created_at": record.created_at}

@router.get("/history", response_model=list[schemas.ScanResponse])
def get_scan_history(
    skip: int = 0, limit: int = 50,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    import json
    scans = (db.query(models.ScanResult)
             .order_by(models.ScanResult.created_at.desc())
             .offset(skip).limit(limit).all())
    result = []
    for s in scans:
        result.append({
            "scan_type": s.scan_type,
            "input_data": s.input_data,
            "threat_level": s.threat_level,
            "threat_category": s.threat_category,
            "confidence_score": s.confidence_score,
            "indicators": json.loads(s.indicators) if s.indicators else [],
            "explanation": "",
            "recommendations": [],
            "id": s.id,
            "created_at": s.created_at,
        })
    return result
