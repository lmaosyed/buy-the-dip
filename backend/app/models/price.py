from sqlalchemy import Column, Integer, String, Date, DECIMAL, BigInteger, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from ..database import Base

class Price(Base):
    __tablename__ = "prices"

    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String, ForeignKey("stocks.symbol"), index=True)
    date = Column(Date, index=True)
    open = Column(DECIMAL(10, 2))
    high = Column(DECIMAL(10, 2))
    low = Column(DECIMAL(10, 2))
    close = Column(DECIMAL(10, 2))
    volume = Column(BigInteger)

    stock = relationship("Stock", backref="prices")

    __table_args__ = (
        UniqueConstraint('symbol', 'date', name='uq_price_symbol_date'),
    )
