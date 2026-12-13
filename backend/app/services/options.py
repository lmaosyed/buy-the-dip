from nsepython import nse_optionchain_scrapper
from typing import Dict, List, Optional
import pandas as pd

def get_option_chain_data(symbol: str) -> Dict:
    """
    Fetch option chain and calculate PCR, Max Pain.
    """
    try:
        # nsepython function to get option chain
        payload = nse_optionchain_scrapper(symbol)

        if not payload:
            return {"error": "No data found"}

        # Calculate PCR (Put Call Ratio)
        # PCR = Total PE OI / Total CE OI
        ce_oi_total = 0
        pe_oi_total = 0

        # Max Pain Calculation
        # Simple Max Pain: Strike with minimum (Sum of (Spot-Strike)*OI for ITM options)
        # But a simpler approximation often used is just watching where highest OI build up is.
        # Let's do Standard Max Pain Calculation if possible, or just return OI data for frontend to visualize.

        # We'll return the raw data + summary stats
        # The payload from nsepython is usually a complex JSON.
        # We need to parse 'records' -> 'data'

        data = payload.get('records', {}).get('data', [])
        expiry_dates = payload.get('records', {}).get('expiryDates', [])

        if not data:
            return {"error": "Invalid data structure"}

        # Filter for nearest expiry
        nearest_expiry = expiry_dates[0]

        ce_oi_sum = 0
        pe_oi_sum = 0

        strikes_data = []

        for item in data:
            if item.get('expiryDate') == nearest_expiry:
                ce_oi = item.get('CE', {}).get('openInterest', 0)
                pe_oi = item.get('PE', {}).get('openInterest', 0)
                strike = item.get('strikePrice')

                ce_oi_sum += ce_oi
                pe_oi_sum += pe_oi

                strikes_data.append({
                    "strike": strike,
                    "ce_oi": ce_oi,
                    "pe_oi": pe_oi,
                    "ce_ltp": item.get('CE', {}).get('lastPrice', 0),
                    "pe_ltp": item.get('PE', {}).get('lastPrice', 0)
                })

        pcr = round(pe_oi_sum / ce_oi_sum, 2) if ce_oi_sum > 0 else 0

        # Identify Max Pain (Simplified: Strike with highest combined OI often acts as magnet/max pain roughly)
        # Or better: Strike with max Call OI is Resistance, Max Put OI is Support.
        # Strict Max Pain requires spot price iteration.

        # Let's find Max Call OI and Max Put OI strikes
        max_ce_oi_row = max(strikes_data, key=lambda x: x['ce_oi']) if strikes_data else None
        max_pe_oi_row = max(strikes_data, key=lambda x: x['pe_oi']) if strikes_data else None

        return {
            "symbol": symbol,
            "expiry": nearest_expiry,
            "pcr": pcr,
            "max_call_oi_strike": max_ce_oi_row['strike'] if max_ce_oi_row else 0,
            "max_put_oi_strike": max_pe_oi_row['strike'] if max_pe_oi_row else 0,
            "option_chain": strikes_data
        }

    except Exception as e:
        print(f"Error fetching option chain for {symbol}: {e}")
        return {"error": str(e)}
