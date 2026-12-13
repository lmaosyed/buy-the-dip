from app.models.fundamental import Fundamental

def score_fundamental(data: Fundamental) -> float:
    """
    Calculate a fundamental score (0-100) based on metrics.
    """
    if not data:
        return 50.0 # Neutral if no data

    score = 0.0

    # Profitability (35 pts)
    if data.roe and data.roe > 15:
        score += 15
    if data.net_profit_margin and data.net_profit_margin > 10:
        score += 10
    if data.revenue_growth_yoy and data.revenue_growth_yoy > 10:
        score += 10

    # Financial Health (30 pts)
    if data.debt_to_equity and data.debt_to_equity < 0.5:
        score += 15
    elif data.debt_to_equity and data.debt_to_equity < 1.0:
        score += 5

    if data.interest_coverage and data.interest_coverage > 3:
        score += 15

    # Valuation (35 pts)
    if data.pe_ratio and data.pe_ratio < 25: # Simplified check, ideally compare to sector
        score += 15

    # Check for consistency/quality
    if data.pledged_percentage and data.pledged_percentage == 0:
        score += 10 # Bonus

    # Normalizing max to 100 roughly
    return min(score, 100.0)
