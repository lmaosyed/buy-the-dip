from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.backtest import run_backtest

router = APIRouter(prefix="/backtest", tags=["backtest"])

@router.get("/{symbol}")
def backtest_stock(symbol: str, db: Session = Depends(get_db)):
    result = run_backtest(db, symbol)
    return result
