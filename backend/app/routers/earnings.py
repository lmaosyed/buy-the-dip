from fastapi import APIRouter
from app.services.earnings import predict_earnings_surprise

router = APIRouter(prefix="/earnings", tags=["earnings"])

@router.get("/predict/{symbol}")
def get_earnings_prediction(symbol: str):
    """
    Get earnings surprise prediction for a stock.
    """
    return predict_earnings_surprise(symbol)
