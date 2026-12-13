"""Create clearly labeled synthetic examples without overwriting existing rows."""
from datetime import date, timedelta
import random
from app.database import Base, engine, SessionLocal
from app.models.stock import Stock
from app.models.price import Price
from app.models.score import Score

def seed():
    Base.metadata.create_all(engine)
    rng = random.Random(42)
    with SessionLocal() as db:
        for index in range(1, 9):
            symbol = f"DEMO{index}"
            if db.get(Stock, symbol):
                continue
            db.add(Stock(symbol=symbol, name=f"Synthetic Company {index}", sector="Technology", market_cap_category="Large"))
            db.flush()
            price = 100.0 * index
            for day in range(250):
                price *= 1 + rng.uniform(-0.02, 0.025)
                db.add(Price(symbol=symbol, date=date(2025, 1, 1)+timedelta(days=day), open=price, high=price*1.02, low=price*.98, close=price, volume=100000))
            db.add(Score(symbol=symbol, date=date(2025,9,7), final_score=60+index*3, technical_score=70, fundamental_score=65, institutional_score=60, sentiment_score=55, macro_score=50))
        db.commit()
    print("Synthetic DEMO1–DEMO8 records are ready; existing records were preserved.")

if __name__ == "__main__":
    seed()
