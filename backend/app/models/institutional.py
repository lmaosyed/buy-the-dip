from sqlalchemy import Column, Integer, String, Date, DECIMAL, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from ..database import Base

class Institutional(Base):
    __tablename__ = "institutional"

    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String, ForeignKey("stocks.symbol"), index=True)
    date = Column(Date, index=True)

    # FII/DII Data (Daily/Weekly)
    fii_buy_value = Column(DECIMAL(15, 2))
    fii_sell_value = Column(DECIMAL(15, 2))
    fii_net_value = Column(DECIMAL(15, 2))

    dii_buy_value = Column(DECIMAL(15, 2))
    dii_sell_value = Column(DECIMAL(15, 2))
    dii_net_value = Column(DECIMAL(15, 2))

    # Shareholding (Quarterly but extrapolated)
    promoter_holding = Column(DECIMAL(10, 4)) # Percentage
    pledged_percentage = Column(DECIMAL(10, 4)) # Percentage
    mutual_fund_holding = Column(DECIMAL(10, 4)) # Percentage

    stock = relationship("Stock", backref="institutional_data")

    __table_args__ = (
        UniqueConstraint('symbol', 'date', name='uq_institutional_symbol_date'),
    )
