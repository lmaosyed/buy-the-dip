from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime
from app.database import Base
from datetime import datetime

class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String, index=True)
    target_score = Column(Float, nullable=True)
    target_price = Column(Float, nullable=True)
    condition = Column(String) # "ABOVE", "BELOW"
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    triggered_at = Column(DateTime, nullable=True)
    last_checked_at = Column(DateTime, nullable=True)
