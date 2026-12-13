from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.alerts import create_alert, get_alerts, check_alerts
from pydantic import BaseModel
from typing import Optional

router = APIRouter(prefix="/alerts", tags=["alerts"])

class AlertCreate(BaseModel):
    symbol: str
    target_score: Optional[float] = None
    target_price: Optional[float] = None
    condition: str = "ABOVE" # ABOVE, BELOW

@router.post("/")
def add_alert(alert: AlertCreate, db: Session = Depends(get_db)):
    return create_alert(db, alert.dict())

@router.get("/")
def list_alerts(active_only: bool = False, db: Session = Depends(get_db)):
    return get_alerts(db, active_only)

@router.post("/check")
def trigger_check(db: Session = Depends(get_db)):
    """Manually trigger alert check (for testing)"""
    triggered = check_alerts(db)
    return {"status": "checked", "triggered_count": len(triggered)}
