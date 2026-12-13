import sys
import os
from datetime import date, timedelta
import yfinance as yf
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models.stock import Stock
from app.models.price import Price
from app.services.data_fetcher import fetch_stock_history

def fetch_daily_prices(db: Session):
    print("Fetching daily prices...")
    stocks = db.query(Stock).all()

    # If no stocks, populate some initial Nifty 50 stocks for testing
    if not stocks:
        initial_symbols = ["RELIANCE", "TCS", "INFY", "HDFCBANK", "ICICIBANK", "SBIN", "BHARTIARTL", "ITC", "KOTAKBANK", "LIGTH"]
        print("Populating initial Nifty 50 stocks...")
        for sym in initial_symbols:
            db.add(Stock(symbol=sym, name=sym, sector="Unknown", market_cap_category="Large"))
        db.commit()
        stocks = db.query(Stock).all()

    for stock in stocks:
        print(f"Fetching data for {stock.symbol}...")
        try:
            # Fetch last 5 days just to be safe and cover weekends/holidays
            hist = fetch_stock_history(stock.symbol, period="5d")

            for index, row in hist.iterrows():
                # index is Timestamp
                record_date = index.date()

                # check if exists
                existing = db.query(Price).filter(Price.symbol == stock.symbol, Price.date == record_date).first()
                if not existing:
                    price_entry = Price(
                        symbol=stock.symbol,
                        date=record_date,
                        open=float(row['Open']),
                        high=float(row['High']),
                        low=float(row['Low']),
                        close=float(row['Close']),
                        volume=int(row['Volume'])
                    )
                    db.add(price_entry)

            db.commit()
        except Exception as e:
            print(f"Error fetching {stock.symbol}: {e}")
            db.rollback()

    print("Daily price fetch completed.")

if __name__ == "__main__":
    db = SessionLocal()
    try:
        fetch_daily_prices(db)
    finally:
        db.close()
