import pandas as pd
import numpy as np
from sqlalchemy.orm import Session
from app.models.stock import Stock
from app.models.price import Price
from app.services.technical import compute_all_technical_indicators
from app.services.scoring import calculate_technical_score

# Simplified backtest for MVP
# We will only backtest Technical Score for now as Fundamental/Macro data is sparse historically in our DB currently

def run_backtest(db: Session, symbol: str, initial_capital: float = 100000.0):
    prices = db.query(Price).filter(Price.symbol == symbol).order_by(Price.date).all()
    if not prices:
        return {"error": "No data"}

    data = [{
        "Date": p.date, "Open": float(p.open), "High": float(p.high), "Low": float(p.low), "Close": float(p.close), "Volume": int(p.volume)
    } for p in prices]
    df = pd.DataFrame(data)
    df.set_index('Date', inplace=True)

    # Compute indicators
    df = compute_all_technical_indicators(df)

    # Simulate Strategy
    # Rule: Buy if Tech Score > 70, Sell if < 40 (using simplified threshold)

    position = 0 # 0: none, 1: held
    entry_price = 0.0
    cash = initial_capital
    equity = []
    trades = []

    for date, row in df.iterrows():
        # Calculate score (Mocking full ensemble for speed, just using Tech)
        # In real version, we'd call the full scoring engine, but that requires fetching fund/inst data for that specific date
        # Here we approximate using the logic:

        # Re-construct a mini-DF for the score function if needed, or just use row values if logic allows
        # technical.py functions expect series, but here we have the row with pre-calculated indicators
        # Let's adjust calculate_technical_score to accept a row or we manually check here

        score = 50.0
        # Manual score logic based on row (duplicate of scoring.py logic essentially)
        rsi = row.get('RSI', 50)
        if 30 <= rsi <= 70: score += 20
        elif rsi < 30: score += 15

        if row['Close'] > row.get('SMA_50', row['Close']): score += 15
        if row.get('MACD', 0) > row.get('MACD_Signal', 0): score += 20
        if row.get('EMA_20', 0) > row.get('SMA_50', 0): score += 15

        score = min(score, 100.0)

        # Trade Logic
        current_price = row['Close']

        if position == 0 and score > 75:
            # BUY
            shares = cash / current_price
            position = shares
            cash = 0
            entry_price = current_price
            trades.append({
                "type": "BUY", "date": date, "price": current_price, "score": score
            })

        elif position > 0 and score < 60:
            # SELL
            cash = position * current_price
            position = 0
            trades.append({
                "type": "SELL", "date": date, "price": current_price, "score": score,
                "return": (current_price - entry_price) / entry_price
            })

        # Track equity
        current_equity = cash + (position * current_price)
        equity.append(current_equity)

    # Metrics
    final_equity = equity[-1] if equity else initial_capital
    total_return = (final_equity - initial_capital) / initial_capital * 100

    wins = [t for t in trades if t.get('type') == 'SELL' and t.get('return', 0) > 0]
    losses = [t for t in trades if t.get('type') == 'SELL' and t.get('return', 0) <= 0]
    win_rate = len(wins) / len([t for t in trades if t['type'] == 'SELL']) if trades else 0

    return {
        "symbol": symbol,
        "total_return": total_return,
        "final_equity": final_equity,
        "win_rate": win_rate * 100,
        "trades": len(trades),
        "trade_log": trades
    }
