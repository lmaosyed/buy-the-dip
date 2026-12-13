from sqlalchemy.orm import Session
from app.models.stock import Stock
from app.models.price import Price
from app.models.score import Score
from app.services.technical import compute_all_technical_indicators
from app.services.fundamental import score_fundamental
import pandas as pd
from datetime import date

def calculate_technical_score(df: pd.DataFrame) -> float:
    if df.empty:
        return 50.0

    latest = df.iloc[-1]
    score = 0.0

    # RSI (0-100)
    rsi = latest.get('RSI', 50)
    if 30 <= rsi <= 70:
        score += 20
    elif rsi < 30: # Oversold - potential buy
        score += 15

    # Trend
    close = latest['Close']
    sma50 = latest.get('SMA_50', close)
    if close > sma50:
        score += 15

    # MACD
    macd = latest.get('MACD', 0)
    signal = latest.get('MACD_Signal', 0)
    if macd > signal:
        score += 20

    # Volume
    # If volume > avg volume ?
    # Simplified:
    score += 15 # Placeholder for volume analysis

    # Low Volatility (ATR check? or BB width?)
    # Placeholder
    score += 15

    # Uptrend confirmed
    if latest.get('EMA_20', 0) > sma50:
         score += 15

    return min(score, 100.0)

def calculate_institutional_score(stock: Stock) -> float:
    # 20% weight in total
    # Check FII flows, Promoter holding

    score = 50.0 # Start neutral

    # TODO: Get real institutional data relation
    # For MVP, using placeholder logic
    # if stock.promoter_holding > 50: score += 10

    return score

def calculate_sentiment_score(stock: Stock, db: Session) -> float:
    # 15% weight
    # Query mongo for recent news
    return 50.0 # Placeholder

def calculate_macro_score() -> float:
    # 10% weight
    # Check Nifty trend, VIX
    return 60.0 # Slightly bullish default

def update_scores_for_stock(db: Session, symbol: str):
    stock = db.query(Stock).filter(Stock.symbol == symbol).first()
    if not stock:
        return

    # Get Prices
    prices = db.query(Price).filter(Price.symbol == symbol).order_by(Price.date).all()
    if not prices:
        return

    # Convert to DF
    data = [{
        "Open": float(p.open), "High": float(p.high), "Low": float(p.low), "Close": float(p.close), "Volume": int(p.volume)
    } for p in prices]
    df = pd.DataFrame(data)

    # Compute Technicals
    df_tech = compute_all_technical_indicators(df)
    tech_score = calculate_technical_score(df_tech)

    # Fundamental Score
    # fund_data = stock.fundamentals[-1] if stock.fundamentals else None
    fund_score = 50.0 # score_fundamental(fund_data)

    # Institutional
    inst_score = calculate_institutional_score(stock)

    # Sentiment
    sent_score = calculate_sentiment_score(stock, db)

    # Macro
    macro_score = calculate_macro_score()

    # Weighted Ensemble
    # Technical: 25%, Fundamental: 30%, Inst: 20%, Sent: 15%, Macro: 10%
    final_score = (
        (tech_score * 0.25) +
        (fund_score * 0.30) +
        (inst_score * 0.20) +
        (sent_score * 0.15) +
        (macro_score * 0.10)
    )

    # Save Score
    today = date.today()
    score_entry = Score(
        symbol=symbol,
        date=today,
        technical_score=tech_score,
        fundamental_score=fund_score,
        institutional_score=inst_score,
        sentiment_score=sent_score,
        macro_score=macro_score,
        final_score=final_score
    )

    # Update or Insert
    existing = db.query(Score).filter(Score.symbol == symbol, Score.date == today).first()
    if existing:
        existing.technical_score = tech_score
        existing.final_score = final_score
        # ... update others
    else:
        db.add(score_entry)

    db.commit()
    print(f"Updated score for {symbol}: {final_score}")

def update_all_scores(db: Session):
    stocks = db.query(Stock).all()
    for stock in stocks:
        try:
            update_scores_for_stock(db, stock.symbol)
        except Exception as e:
            print(f"Error scoring {stock.symbol}: {e}")
