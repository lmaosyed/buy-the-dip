"""JSON-safe chart indicators built from the local pandas implementation."""
import math
import pandas as pd
from app.services.technical import calculate_rsi, calculate_macd, calculate_sma


def calculate_technical_indicators(df: pd.DataFrame):
    if df.empty:
        return {}
    close = pd.to_numeric(df["close"], errors="coerce")
    macd, signal = calculate_macd(close)
    series = {"rsi": calculate_rsi(close), "macd": macd, "macd_signal": signal,
              "sma_20": calculate_sma(close, 20), "sma_50": calculate_sma(close, 50),
              "sma_200": calculate_sma(close, 200)}
    return {name: float(values.iloc[-1]) if math.isfinite(float(values.iloc[-1])) else None
            for name, values in series.items()}
