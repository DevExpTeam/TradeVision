import json
import logging
import time
from typing import Optional

from pydantic import BaseModel

from src.utils.api.polygon import POLYGON_API_KEY, POLYGON_BASE_URL
from src.utils.api.request import get_http_client


class OptionRecord(BaseModel):
    last_updated: int
    underlying: str
    underlying_price: Optional[float]
    options_symbol: str
    break_even_price: Optional[float]
    contract_type: Optional[str]
    strike_price: Optional[float]
    expiration_date: Optional[str]
    open_interest: Optional[int]
    volume: Optional[int]
    bid: Optional[float]
    ask: Optional[float]
    mid_price: Optional[float]
    
    
def parse_options(underlying_price: Optional[float], last_updated: int, ticker: str, record: dict) -> dict:
    break_even_price = record.get("break_even_price")
    details = record.get("details", {})
    options_symbol = details.get("ticker", "")
    expiration_date = details.get("expiration_date")
    contract_type = details.get("contract_type")
    strike_price = details.get("strike_price")
    open_interest = record.get("open_interest", None)
    volume = record.get("day", {}).get("volume")
    last_quote = record.get("last_quote", None)
    bid = last_quote.get("bid", None)
    ask = last_quote.get("ask", None)
    mid_price = (bid + ask) / 2 if bid and ask else None
    
    return OptionRecord(
        last_updated=last_updated,
        underlying=ticker,
        underlying_price=underlying_price,
        options_symbol=options_symbol,
        break_even_price=break_even_price,
        contract_type=contract_type,
        strike_price=strike_price,
        expiration_date=expiration_date,
        open_interest=open_interest,
        volume=volume,
        bid=bid,
        ask=ask,
        mid_price=mid_price
    ).model_dump()

def get_options_data(
  ticker: str, 
  lower_strike_price: Optional[float] = None, 
  upper_strike_price: Optional[float] = None,
  exp_date_lower: Optional[str] = None, 
  exp_date_upper: Optional[str] = None, 
  contract_type: str = 'call', 
  limit: int = 250
) -> list[tuple[str, dict]]:
    if not POLYGON_API_KEY:
        raise ValueError("POLYGON_API_KEY is required")

    logging.info(f"Getting options for {ticker}, {lower_strike_price}")

    url = f"{POLYGON_BASE_URL}/v3/snapshot/options/{ticker}"
    
    fields = {
        'apiKey': POLYGON_API_KEY,
        'contract_type': contract_type,
        'limit': str(limit)
    }
    
    # Add strike price range parameters if provided
    if lower_strike_price is not None:
        fields['strike_price.gte'] = str(lower_strike_price)
    if upper_strike_price is not None:
        fields['strike_price.lte'] = str(upper_strike_price)
        
    # Add expiration date range parameters if provided
    if exp_date_lower is not None:
        fields['expiration_date.gte'] = exp_date_lower
    if exp_date_upper is not None:
        fields['expiration_date.lte'] = exp_date_upper
        
    http = get_http_client()
    response = http.request("GET", url, fields=fields)
    
    data = json.loads(response.data.decode('utf-8')).get('results', [])
    ts = int(time.time())
    logging.info(f"Found {len(data)} options for {ticker}")
    results: list[tuple[str, dict]] = []
    for record in data:
        parsed = parse_options(underlying_price=lower_strike_price, last_updated=ts, ticker=ticker, record=record)
        k = parsed.get("options_symbol", "")
        if k:
            results.append((k, parsed))
    return results
    