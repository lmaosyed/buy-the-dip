import sys
import os
import feedparser
from datetime import datetime
from sqlalchemy.orm import Session
from app.database import SessionLocal, get_mongo_db
from app.models.stock import Stock

# MongoDB collection
mongo_db = get_mongo_db()
news_collection = mongo_db["news"]

def fetch_news_for_stock(symbol: str):
    print(f"Fetching news for {symbol}...")
    # RSS Feed URL
    rss_url = f"https://news.google.com/rss/search?q={symbol}+stock+news+india&hl=en-IN&gl=IN&ceid=IN:en"

    feed = feedparser.parse(rss_url)

    new_articles = 0
    for entry in feed.entries[:5]: # Top 5 news per stock
        try:
            # Check if article exists
            if news_collection.find_one({"link": entry.link}):
                continue

            published_parsed = entry.published_parsed
            published_at = datetime(*published_parsed[:6]) if published_parsed else datetime.now()

            article = {
                "symbol": symbol,
                "headline": entry.title,
                "source": entry.source.title if hasattr(entry, 'source') else "Google News",
                "url": entry.link,
                "published_at": published_at,
                "sentiment_score": 0.0, # To be filled by sentiment analysis
                "sentiment_label": "neutral"
            }

            news_collection.insert_one(article)
            new_articles += 1
        except Exception as e:
            print(f"Error processing entry for {symbol}: {e}")

    print(f"Added {new_articles} new articles for {symbol}.")

def fetch_all_news(db: Session):
    stocks = db.query(Stock).all()
    # Also fetch general market news
    fetch_news_for_stock("Indian Stock Market")

    for stock in stocks:
        fetch_news_for_stock(stock.symbol)

if __name__ == "__main__":
    db = SessionLocal()
    try:
        fetch_all_news(db)
    finally:
        db.close()
