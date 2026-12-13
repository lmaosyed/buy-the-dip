from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.services.portfolio import analyze_portfolio_holdings, PortfolioItem, PortfolioAnalysisResponse

router = APIRouter(prefix="/portfolio", tags=["portfolio"])

@router.post("/analyze", response_model=PortfolioAnalysisResponse)
def analyze_portfolio(holdings: List[PortfolioItem], db: Session = Depends(get_db)):
    """
    Analyze a list of stock holdings and return portfolio health metrics.
    """
    if not holdings:
        raise HTTPException(status_code=400, detail="No holdings provided")

    return analyze_portfolio_holdings(db, holdings)
