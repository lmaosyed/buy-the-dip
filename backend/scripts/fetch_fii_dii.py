import sys
import os
import requests
from datetime import date
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models.institutional import Institutional
# We'll attach this data to a dummy symbol like 'MARKET_FII' or similar if we want to store daily aggregate
# or distributing it is not really possible per stock daily for FII.
# Actually, the user wants daily FII/DII buying/selling data (which is market wide)
# AND "Shareholding patterns" (which is stock specific).
# The Institutional table has `symbol` column.
# For market-wide FII data, maybe we use a special symbol "NIFTY50" or "MARKET".

def fetch_fii_dii_data(db: Session):
    print("Fetching FII/DII data...")
    # Placeholder for scraping logic.
    # For now, we will just log that we are running.
    # Proper scraper needs to handle NSE website anti-bot or Moneycontrol structure.

    # Example logic (commented out until we verify source):
    # url = "https://www.moneycontrol.com/stocks/marketstats/fii_dii_activity/index.php"
    # response = requests.get(url)
    # ... parse ...

    # Inserting mock data for "MARKET" to verify pipeline
    today = date.today()
    market_symbol = "MARKET_STATS" # We might need to create this stock entry first

    # Ensure MARKET_STATS stock exists
    from app.models.stock import Stock
    existing_stock = db.query(Stock).filter(Stock.symbol == market_symbol).first()
    if not existing_stock:
        db.add(Stock(symbol=market_symbol, name="Market Statistics", sector="Indices", market_cap_category="Macro"))
        db.commit()

    existing_record = db.query(Institutional).filter(Institutional.symbol == market_symbol, Institutional.date == today).first()
    if not existing_record:
        # data = scrape_fii_dii()
        # Mock values
        data = {
            "fii_buy": 1000.0, "fii_sell": 800.0, "fii_net": 200.0,
            "dii_buy": 500.0, "dii_sell": 600.0, "dii_net": -100.0
        }

        record = Institutional(
            symbol=market_symbol,
            date=today,
            fii_buy_value=data['fii_buy'],
            fii_sell_value=data['fii_sell'],
            fii_net_value=data['fii_net'],
            dii_buy_value=data['dii_buy'],
            dii_sell_value=data['dii_sell'],
            dii_net_value=data['dii_net']
        )
        db.add(record)
        db.commit()
        print(f"FII/DII data for {today} added.")
    else:
        print(f"FII/DII data for {today} already exists.")

if __name__ == "__main__":
    db = SessionLocal()
    try:
        fetch_fii_dii_data(db)
    finally:
        db.close()
