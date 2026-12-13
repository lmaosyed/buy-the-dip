from typing import List, Dict
from sqlalchemy.orm import Session
from app.models.stock import Stock
from app.models.score import Score
from app.models.price import Price
from pydantic import BaseModel

class PortfolioItem(BaseModel):
    symbol: str
    quantity: int
    avg_price: float

class PortfolioAnalysisResponse(BaseModel):
    total_value: float
    portfolio_score: float
    holdings_analysis: List[Dict]
    recommendations: List[str]

def analyze_portfolio_holdings(db: Session, holdings: List[PortfolioItem]) -> PortfolioAnalysisResponse:
    total_value = 0.0
    total_weighted_score = 0.0

    analyzed_holdings = []
    recommendations = []

    for item in holdings:
        # Fetch data
        symbol = item.symbol.upper()
        # Find latest price
        latest_price_entry = db.query(Price).filter(Price.symbol == symbol).order_by(Price.date.desc()).first()
        current_price = float(latest_price_entry.close) if latest_price_entry else item.avg_price

        # Find latest score
        latest_score_entry = db.query(Score).filter(Score.symbol == symbol).order_by(Score.date.desc()).first()
        score = float(latest_score_entry.final_score) if latest_score_entry else 50.0 # Default neutral if no score

        value = current_price * item.quantity
        total_value += value
        total_weighted_score += (score * value)

        holding_analysis = {
            "symbol": symbol,
            "quantity": item.quantity,
            "current_price": current_price,
            "current_value": value,
            "score": score,
            "pnl": (current_price - item.avg_price) * item.quantity,
            "pnl_percent": ((current_price - item.avg_price) / item.avg_price) * 100 if item.avg_price else 0
        }
        analyzed_holdings.append(holding_analysis)

        # Generate specific recommendation
        if score < 40:
            recommendations.append(f"Consider reducing exposure to {symbol} (Score: {score}) due to weak technicals/fundamentals.")
        elif score > 80:
             recommendations.append(f"{symbol} is a high conviction hold (Score: {score}).")

    portfolio_score = total_weighted_score / total_value if total_value > 0 else 0

    # Portfolio level recommendations
    if portfolio_score < 50:
         recommendations.insert(0, "Your portfolio has a low aggregate conviction score. Consider rebalancing into higher quality stocks.")
    elif portfolio_score > 75:
         recommendations.insert(0, "Excellent! Your portfolio is aligned with our AI's high conviction picks.")

    return PortfolioAnalysisResponse(
        total_value=total_value,
        portfolio_score=round(portfolio_score, 2),
        holdings_analysis=analyzed_holdings,
        recommendations=recommendations
    )
