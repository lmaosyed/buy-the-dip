from sqlalchemy import Column, Integer, String, Date, DECIMAL, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from ..database import Base

class Fundamental(Base):
    __tablename__ = "fundamentals"

    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String, ForeignKey("stocks.symbol"), index=True)
    quarter = Column(Date, index=True) # First day of the quarter, e.g., 2023-01-01

    # Profitability
    roe = Column(DECIMAL(10, 4))
    roce = Column(DECIMAL(10, 4))
    net_profit_margin = Column(DECIMAL(10, 4))
    revenue_growth_qoq = Column(DECIMAL(10, 4))
    revenue_growth_yoy = Column(DECIMAL(10, 4))

    # Valuation
    pe_ratio = Column(DECIMAL(10, 4))
    pb_ratio = Column(DECIMAL(10, 4))
    peg_ratio = Column(DECIMAL(10, 4))
    price_to_sales = Column(DECIMAL(10, 4))
    ev_ebitda = Column(DECIMAL(10, 4))

    # Financial Health
    debt_to_equity = Column(DECIMAL(10, 4))
    current_ratio = Column(DECIMAL(10, 4))
    quick_ratio = Column(DECIMAL(10, 4))
    interest_coverage = Column(DECIMAL(10, 4))

    stock = relationship("Stock", backref="fundamentals")

    __table_args__ = (
        UniqueConstraint('symbol', 'quarter', name='uq_fundamental_symbol_quarter'),
    )
