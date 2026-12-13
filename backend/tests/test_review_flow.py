import json
import pandas as pd
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from app.main import app
from app.database import Base, get_db
from app.models.stock import Stock
from app.models.score import Score
from app.services.analysis import calculate_technical_indicators
from datetime import date

def test_short_history_is_json_safe_and_does_not_mutate_input():
    data = pd.DataFrame({"close": [10., 11., 12.]})
    result = calculate_technical_indicators(data)
    json.dumps(result, allow_nan=False)
    assert result["sma_200"] is None
    assert list(data.columns) == ["close"]

def test_screener_returns_only_latest_score_and_stock_name():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)
    with Session() as db:
        db.add(Stock(symbol="DEMO", name="Synthetic Company", sector="Technology"))
        db.add_all([Score(symbol="DEMO", date=date(2025,1,1), final_score=50), Score(symbol="DEMO", date=date(2025,1,2), final_score=80)])
        db.commit()
    def database():
        with Session() as db: yield db
    app.dependency_overrides[get_db] = database
    try:
        client = TestClient(app)
        rows = client.get("/screener/").json()
        assert len(rows) == 1
        assert rows[0]["final_score"] == 80
        assert rows[0]["stock"]["name"] == "Synthetic Company"
        assert client.get("/stocks/MISSING").status_code == 404
    finally:
        app.dependency_overrides.clear()
        engine.dispose()
