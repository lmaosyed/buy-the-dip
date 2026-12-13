from sqlalchemy import Column, Integer, String, Date, DECIMAL, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from ..database import Base

class Score(Base):
    __tablename__ = "scores"

    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String, ForeignKey("stocks.symbol"), index=True)
    date = Column(Date, index=True)

    # Sub-scores (0-100)
    technical_score = Column(DECIMAL(5, 2))
    fundamental_score = Column(DECIMAL(5, 2))
    institutional_score = Column(DECIMAL(5, 2))
    sentiment_score = Column(DECIMAL(5, 2))
    macro_score = Column(DECIMAL(5, 2))

    # Final Conviction Score
    final_score = Column(DECIMAL(5, 2))

    stock = relationship("Stock", backref="scores")

    __table_args__ = (
        UniqueConstraint('symbol', 'date', name='uq_score_symbol_date'),
    )
