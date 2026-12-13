from sqlalchemy.orm import Session
from app.models.alert import Alert
from app.models.score import Score
from app.models.price import Price
from datetime import datetime

def create_alert(db: Session, alert_data: dict):
    alert = Alert(**alert_data)
    db.add(alert)
    db.commit()
    db.refresh(alert)
    return alert

def get_alerts(db: Session, active_only: bool = False):
    query = db.query(Alert)
    if active_only:
        query = query.filter(Alert.is_active == True)
    return query.all()

def check_alerts(db: Session):
    """
    Check all active alerts against current data.
    """
    alerts = get_alerts(db, active_only=True)
    triggered = []

    for alert in alerts:
        symbol = alert.symbol

        # Check Score Alert
        if alert.target_score is not None:
            latest_score = db.query(Score).filter(Score.symbol == symbol).order_by(Score.date.desc()).first()
            if latest_score:
                current_score = latest_score.final_score
                if alert.condition == "ABOVE" and current_score >= alert.target_score:
                    triggered.append(alert)
                elif alert.condition == "BELOW" and current_score <= alert.target_score:
                     triggered.append(alert)

        # Check Price Alert
        if alert.target_price is not None:
            latest_price = db.query(Price).filter(Price.symbol == symbol).order_by(Price.date.desc()).first()
            if latest_price:
                 current_price = latest_price.close
                 if alert.condition == "ABOVE" and current_price >= alert.target_price:
                     triggered.append(alert)
                 elif alert.condition == "BELOW" and current_price <= alert.target_price:
                      triggered.append(alert)

    # Process triggered alerts (e.g., mark triggered, send email)
    for alert in triggered:
        print(f"ALERT TRIGGERED: {alert.symbol} {alert.condition} Score {alert.target_score} / Price {alert.target_price}")
        alert.triggered_at = datetime.utcnow()
        alert.is_active = False # Deactivate one-time alerts
        alert.last_checked_at = datetime.utcnow()

    db.commit()
    return triggered
