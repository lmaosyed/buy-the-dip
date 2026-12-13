from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.stock import Stock
from app.models.score import Score
from app.models.price import Price
from sqlalchemy import func
from typing import Optional, List

router = APIRouter(prefix="/screener", tags=["screener"])

@router.get("/")
def screen_stocks(
    min_score: float = 0,
    max_score: float = 100,
    sector: Optional[str] = None,
    db: Session = Depends(get_db)
):
    latest = db.query(Score.symbol, func.max(Score.date).label("date")).group_by(Score.symbol).subquery()
    query = db.query(Score).join(Stock).join(latest, (Score.symbol == latest.c.symbol) & (Score.date == latest.c.date)).filter(
        Score.final_score >= min_score,
        Score.final_score <= max_score
    )

    if sector:
        query = query.filter(Stock.sector == sector)

    results = []
    for score in query.order_by(Score.final_score.desc()).all():
        price = db.query(Price).filter(Price.symbol == score.symbol).order_by(Price.date.desc()).first()
        results.append({"symbol": score.symbol, "final_score": float(score.final_score),
                        "stock": {"name": score.stock.name, "prices": [{"close": float(price.close)}] if price else []}})
    return results
