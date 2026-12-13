from fastapi import APIRouter
from app.services.options import get_option_chain_data

router = APIRouter(prefix="/options", tags=["options"])

@router.get("/{symbol}")
def get_options_data(symbol: str):
    """
    Get Option Chain analysis (PCR, Max OI Strikes) for a symbol.
    """
    return get_option_chain_data(symbol)
