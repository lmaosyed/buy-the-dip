from fastapi import APIRouter
# Placeholder for market overview
router = APIRouter(prefix="/market", tags=["market"])

@router.get("/overview")
def get_market_overview():
    return {
        "nifty": {"value": 22000, "change": 0.5},
        "vix": {"value": 13.5, "status": "Low"},
        "regime": "Bullish"
    }
