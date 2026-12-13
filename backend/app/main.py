import os
from fastapi import FastAPI
from contextlib import asynccontextmanager
from .database import engine, Base
from app.routers import stocks, screener, backtest, market, portfolio, options, alerts, earnings
from .config import settings

@asynccontextmanager
async def lifespan(app):
    Base.metadata.create_all(bind=engine)
    yield

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Equity Intelligence Terminal API", lifespan=lifespan)

# Configure CORS
origins = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to Equity Intelligence Terminal API"}

# Include routers (commented out until created)
app.include_router(stocks.router)
app.include_router(screener.router)
app.include_router(backtest.router)
app.include_router(market.router)
app.include_router(portfolio.router)
app.include_router(options.router)
app.include_router(alerts.router)
app.include_router(earnings.router)
