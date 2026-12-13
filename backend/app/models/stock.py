from sqlalchemy import Column, String, DateTime, Float
from sqlalchemy.sql import func
from ..database import Base

class Stock(Base):
    __tablename__ = "stocks"

    symbol = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=True)
    sector = Column(String, nullable=True)
    market_cap_category = Column(String, nullable=True) # Large, Mid, Small
    last_updated = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
