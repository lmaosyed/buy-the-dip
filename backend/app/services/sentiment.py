import os
from functools import lru_cache
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

@lru_cache(maxsize=1)
def get_finbert():
    """Download the optional model only when explicitly enabled and first used."""
    if os.getenv("ENABLE_FINBERT", "false").lower() != "true":
        return None
    try:
        from transformers import pipeline
        return pipeline("sentiment-analysis", model="ProsusAI/finbert", device=-1)
    except (ImportError, OSError):
        return None

vader = SentimentIntensityAnalyzer()

def analyze_sentiment(text: str) -> dict:
    """
    Analyze sentiment of a text using FinBERT (preferred) or VADER.
    Returns score between -1 (negative) and 1 (positive).
    """
    if not text:
        return {"score": 0.0, "label": "neutral"}

    finbert = get_finbert()
    if finbert:
        try:
            # FinBERT returns [{'label': 'positive', 'score': 0.95}]
            # labels: positive, negative, neutral
            result = finbert(text[:512])[0] # Truncate to 512 tokens
            label = result['label']
            score = result['score']

            if label == 'positive':
                final_score = score
            elif label == 'negative':
                final_score = -score
            else: # neutral
                final_score = 0.0

            return {"score": final_score, "label": label}
        except Exception as e:
            print(f"FinBERT error: {e}")
            # Fallback to VADER

    # VADER fallback
    scores = vader.polarity_scores(text)
    compound = scores['compound']

    if compound >= 0.05:
        label = "positive"
    elif compound <= -0.05:
        label = "negative"
    else:
        label = "neutral"

    return {"score": compound, "label": label}
