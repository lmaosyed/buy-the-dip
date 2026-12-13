from app.database import engine, Base
from app.models.stock import Stock
from app.models.price import Price
from app.models.fundamental import Fundamental
from app.models.institutional import Institutional
from app.models.score import Score
from app.models.alert import Alert

def init_db():
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("Tables created successfully.")

if __name__ == "__main__":
    init_db()
