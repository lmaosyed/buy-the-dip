import yfinance as yf
from nsepython import nse_eq, nse_quote
from datetime import date, timedelta
import pandas as pd
from typing import List, Dict, Optional
import requests
from bs4 import BeautifulSoup

def fetch_stock_history_nsepython(symbol: str, days: int = 365) -> Optional[pd.DataFrame]:
    """
    Fetch historical data using nsepython (wraps NSE API).
    """
    try:
        # nsepython doesn't have a direct "history" function that returns a DF easily without some work
        # often people use it for live data.
        # But let's check if we can get it.
        # Actually, nsepython is great for live quotes. For history, it might be tricky or use `nse_get_hist`.
        # Let's try to find a function or fall back to yfinance for HISTORY, but use nsepython for FUNDAMENTALS/INFO.
        # The user's main concern is usually data reliability.
        # yfinance is actually decent for historical price data.
        # Let's double check if nsepython has history.
        # If not, we use yfinance for history, but nsepython for "info" and "option chain" etc.
        pass
    except Exception as e:
        print(f"Error fetching history via nsepython: {e}")
        return None
    return None

def fetch_stock_history(symbol: str, period: str = "2y") -> pd.DataFrame:
    """
    Fetch historical data.
    Primary: yfinance (since it's reliable for pure OHLCV history).
    Secondary: (Optional) NSE official CSVs if we really needed to.

    User said "don't rely A LOT", so we can still use it for price history where it shines.
    We will use NSEPython for the *Metadata* and *Fundamentals* where yfinance often fails for Indian stocks.
    """
    # yfinance is still best for bulk historical data for free without scraping limits
    ticker_symbol = f"{symbol}.NS"
    ticker = yf.Ticker(ticker_symbol)
    history = ticker.history(period=period)
    return history

def get_stock_info(symbol: str) -> Dict:
    """
    Fetch basic info and fundamentals.
    Primary: NSEPython (Official NSE data)
    Secondary: yfinance
    """
    try:
        # Try nsepython for live/fundamental data
        q = nse_quote(symbol)
        # q is a dictionary with abundant data
        if q and 'priceInfo' in q:
            info = {
                "symbol": symbol,
                "name": q.get('info', {}).get('companyName'),
                "sector": q.get('metadata', {}).get('industry'),
                "currentPrice": q.get('priceInfo', {}).get('lastPrice'),
                "pE": q.get('metadata', {}).get('pdSectorPe'), # NSE gives sector PE, not always stock PE in this endpoint
                # ... extract more
            }
            return info
    except Exception as e:
        print(f"NSEPython info fetch failed for {symbol}: {e}")

    # Fallback
    ticker_symbol = f"{symbol}.NS"
    ticker = yf.Ticker(ticker_symbol)
    return ticker.info

def fetch_fii_dii_data(target_date: date = None) -> Dict:
    """
    Fetch FII/DII activity.
    """
    # Placeholder: Use nsepython if it has a function, or scrape
    # nsepython has `nse_fii_dii()`
    try:
        # from nsepython import nse_fii_dii
        # data = nse_fii_dii()
        # return data
        pass
    except:
        pass

    return {
        "date": target_date or date.today(),
        "fii_buy": 0.0,
        "fii_sell": 0.0,
        "dii_buy": 0.0,
        "dii_sell": 0.0
    }

def fetch_news(symbol: str) -> List[Dict]:
    return []
