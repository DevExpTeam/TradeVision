from typing import Dict, Optional

from pydantic import BaseModel


class OptionDetails(BaseModel):
    ticker: str
    expiration_date: str
    contract_type: str
    strike: float
    volume: int
    open_interest: int
    bid: float
    ask: float
    delta: Optional[float] = None
    gamma: Optional[float] = None
    theta: Optional[float] = None
    vega: Optional[float] = None
    rho: Optional[float] = None
    phi: Optional[float] = None
    iv: Optional[float] = None
    last_price: Optional[float] = None


class OptionChainResponse(BaseModel):
    puts: Dict[str, OptionDetails]
    calls: Dict[str, OptionDetails]
