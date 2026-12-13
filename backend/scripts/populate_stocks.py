from app.database import SessionLocal, engine
from app.models.stock import Stock
from sqlalchemy.orm import Session

def seed_stocks():
    db = SessionLocal()

    nifty_50 = [
        {"symbol": "RELIANCE", "name": "Reliance Industries Ltd", "sector": "Energy"},
        {"symbol": "TCS", "name": "Tata Consultancy Services Ltd", "sector": "IT"},
        {"symbol": "HDFCBANK", "name": "HDFC Bank Ltd", "sector": "Financial Services"},
        {"symbol": "INFY", "name": "Infosys Ltd", "sector": "IT"},
        {"symbol": "ICICIBANK", "name": "ICICI Bank Ltd", "sector": "Financial Services"},
        {"symbol": "HINDUNILVR", "name": "Hindustan Unilever Ltd", "sector": "Consumer Goods"},
        {"symbol": "ITC", "name": "ITC Ltd", "sector": "Consumer Goods"},
        {"symbol": "SBIN", "name": "State Bank of India", "sector": "Financial Services"},
        {"symbol": "BHARTIARTL", "name": "Bharti Airtel Ltd", "sector": "Telecom"},
        {"symbol": "LICI", "name": "Life Insurance Corporation of India", "sector": "Financial Services"},
        {"symbol": "KOTAKBANK", "name": "Kotak Mahindra Bank Ltd", "sector": "Financial Services"},
        {"symbol": "WIPRO", "name": "Wipro Ltd", "sector": "IT"},
        {"symbol": "HCLTECH", "name": "HCL Technologies Ltd", "sector": "IT"},
        {"symbol": "AXISBANK", "name": "Axis Bank Ltd", "sector": "Financial Services"},
        {"symbol": "ASIANPAINT", "name": "Asian Paints Ltd", "sector": "Consumer Goods"},
        {"symbol": "MARUTI", "name": "Maruti Suzuki India Ltd", "sector": "Automobile"},
        {"symbol": "TITAN", "name": "Titan Company Ltd", "sector": "Consumer Goods"},
        {"symbol": "SUNPHARMA", "name": "Sun Pharmaceutical Industries Ltd", "sector": "Pharma"},
        {"symbol": "BAJFINANCE", "name": "Bajaj Finance Ltd", "sector": "Financial Services"},
        {"symbol": "ULTRACEMCO", "name": "UltraTech Cement Ltd", "sector": "Construction"},
        {"symbol": "LT", "name": "Larsen & Toubro Ltd", "sector": "Construction"},
        {"symbol": "TATASTEEL", "name": "Tata Steel Ltd", "sector": "Metals"},
        {"symbol": "NTPC", "name": "NTPC Ltd", "sector": "Energy"},
        {"symbol": "POWERGRID", "name": "Power Grid Corporation of India Ltd", "sector": "Energy"},
        {"symbol": "NESTLEIND", "name": "Nestle India Ltd", "sector": "Consumer Goods"},
        {"symbol": "ONGC", "name": "Oil & Natural Gas Corporation Ltd", "sector": "Energy"},
        {"symbol": "M&M", "name": "Mahindra & Mahindra Ltd", "sector": "Automobile"},
        {"symbol": "INDUSINDBK", "name": "IndusInd Bank Ltd", "sector": "Financial Services"},
        {"symbol": "ADANIENT", "name": "Adani Enterprises Ltd", "sector": "Metals"},
        {"symbol": "JSWSTEEL", "name": "JSW Steel Ltd", "sector": "Metals"},
        {"symbol": "TATAMOTORS", "name": "Tata Motors Ltd", "sector": "Automobile"},
        {"symbol": "GRASIM", "name": "Grasim Industries Ltd", "sector": "Construction"},
        {"symbol": "HINDALCO", "name": "Hindalco Industries Ltd", "sector": "Metals"},
        {"symbol": "DRREDDY", "name": "Dr. Reddy's Laboratories Ltd", "sector": "Pharma"},
        {"symbol": "CIPLA", "name": "Cipla Ltd", "sector": "Pharma"},
        {"symbol": "SBILIFE", "name": "SBI Life Insurance Company Ltd", "sector": "Financial Services"},
        {"symbol": "BAJAJFINSV", "name": "Bajaj Finserv Ltd", "sector": "Financial Services"},
        {"symbol": "BPCL", "name": "Bharat Petroleum Corporation Ltd", "sector": "Energy"},
        {"symbol": "TECHM", "name": "Tech Mahindra Ltd", "sector": "IT"},
        {"symbol": "BRITANNIA", "name": "Britannia Industries Ltd", "sector": "Consumer Goods"},
        {"symbol": "COALINDIA", "name": "Coal India Ltd", "sector": "Metals"},
        {"symbol": "DIVISLAB", "name": "Divi's Laboratories Ltd", "sector": "Pharma"},
        {"symbol": "EICHERMOT", "name": "Eicher Motors Ltd", "sector": "Automobile"},
        {"symbol": "TATACONSUM", "name": "Tata Consumer Products Ltd", "sector": "Consumer Goods"},
        {"symbol": "APOLLOHOSP", "name": "Apollo Hospitals Enterprise Ltd", "sector": "Healthcare"},
        {"symbol": "HEROMOTOCO", "name": "Hero MotoCorp Ltd", "sector": "Automobile"},
        {"symbol": "UPL", "name": "UPL Ltd", "sector": "Chemicals"}
    ]

    print(f"Seeding {len(nifty_50)} stocks...")

    for stock_data in nifty_50:
        exists = db.query(Stock).filter(Stock.symbol == stock_data["symbol"]).first()
        if not exists:
            stock = Stock(**stock_data)
            db.add(stock)
            print(f"Added {stock_data['symbol']}")
        else:
            print(f"Skipped {stock_data['symbol']} (already exists)")

    db.commit()
    db.close()
    print("Seeding complete.")

if __name__ == "__main__":
    seed_stocks()
