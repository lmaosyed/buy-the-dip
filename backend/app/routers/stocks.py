from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.models.stock import Stock
from app.models.score import Score
from app.models.price import Price
# Pydantic schemas would normally be in app/schemas
# Defining simplified response models here for speed, or need to create app/schemas/stock.py
from pydantic import BaseModel
from datetime import date

router = APIRouter(prefix="/stocks", tags=["stocks"])

class StockResponse(BaseModel):
    symbol: str
    name: Optional[str]
    sector: Optional[str]
    current_score: Optional[float]
    price: Optional[float]
    change_percent: Optional[float]

    class Config:
        from_attributes = True

@router.get("/", response_model=List[StockResponse])
def get_stocks(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    stocks = db.query(Stock).offset(skip).limit(limit).all()
    response = []

    for stock in stocks:
        # Get latest score
        latest_score = db.query(Score).filter(Score.symbol == stock.symbol).order_by(Score.date.desc()).first()
        current_score = float(latest_score.final_score) if latest_score else None

        # Get latest price
        latest_price = db.query(Price).filter(Price.symbol == stock.symbol).order_by(Price.date.desc()).first()
        price = float(latest_price.close) if latest_price else 0.0

        # Calculate change (mock for now or fetch previous day)
        change = 0.0 # Placeholder

        response.append(StockResponse(
            symbol=stock.symbol,
            name=stock.name,
            sector=stock.sector,
            current_score=current_score,
            price=price,
            change_percent=change
        ))

    return response

@router.get("/{symbol}")
def get_stock_detail(symbol: str, db: Session = Depends(get_db)):
    stock = db.query(Stock).filter(Stock.symbol == symbol).first()
    if not stock:
        raise HTTPException(status_code=404, detail="Stock not found")

    latest_score = db.query(Score).filter(Score.symbol == symbol).order_by(Score.date.desc()).first()
    latest_price = db.query(Price).filter(Price.symbol == symbol).order_by(Price.date.desc()).first()

    # Get history for chart (last 90 days for better analysis)
    history = db.query(Price).filter(Price.symbol == symbol).order_by(Price.date.asc()).all()

    # Calculate Technicals
    import pandas as pd
    from app.services.analysis import calculate_technical_indicators

    data = [{
        "date": p.date,
        "open": float(p.open),
        "high": float(p.high),
        "low": float(p.low),
        "close": float(p.close),
        "volume": int(p.volume)
    } for p in history]

    df = pd.DataFrame(data)
    technicals = calculate_technical_indicators(df) if not df.empty else {}

    return {
        "symbol": stock.symbol,
        "name": stock.name,
        "sector": stock.sector,
        "score": latest_score,
        "price": latest_price,
        "history": data, # Return full history for charts
        "technicals": technicals
    }
