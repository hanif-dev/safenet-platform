from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app import models, schemas
from app.auth import get_current_user

router = APIRouter(prefix="/reports", tags=["Incident Reports"])

@router.post("/", response_model=schemas.IncidentOut, status_code=201)
def create_report(
    report: schemas.IncidentCreate,
    db: Session = Depends(get_db)
):
    """Public endpoint — anyone can submit an incident report."""
    incident = models.IncidentReport(**report.model_dump())
    db.add(incident)
    db.commit()
    db.refresh(incident)
    return incident

@router.get("/", response_model=List[schemas.IncidentOut])
def get_reports(
    skip: int = 0, limit: int = 50,
    status: str = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    q = db.query(models.IncidentReport)
    if status:
        q = q.filter(models.IncidentReport.status == status)
    return q.order_by(models.IncidentReport.created_at.desc()).offset(skip).limit(limit).all()

@router.get("/{report_id}", response_model=schemas.IncidentOut)
def get_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    report = db.query(models.IncidentReport).filter(models.IncidentReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return report

@router.patch("/{report_id}", response_model=schemas.IncidentOut)
def update_report(
    report_id: int,
    update: schemas.IncidentUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    report = db.query(models.IncidentReport).filter(models.IncidentReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    for field, value in update.model_dump(exclude_none=True).items():
        setattr(report, field, value)
    db.commit()
    db.refresh(report)
    return report
