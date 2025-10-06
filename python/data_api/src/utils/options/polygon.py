import time
from typing import List, Optional

from polygon.rest.models import OptionContractSnapshot, TickerSnapshot
from pyfeng import Bsm
from src.dataclass.options import OptionDetails
from src.resource import resource_manager
from src.utils.options.base import BaseOptionsClass
from src.utils.time import get_yte


class PolygonOptions(BaseOptionsClass):
    def __init__(self):
        super().__init__()
        self.client = resource_manager.get_polygon_client()

    async def _get_strikes(self, ticker: str, expiration_date: str) -> List[float]:
        start_time = time.time()
        o_iter = self.client.list_options_contracts(
            underlying_ticker=ticker,
            expiration_date=expiration_date,
            contract_type="call",
            limit=250,
        )
        records = [o.strike_price for o in o_iter]
        end_time = time.time()
        return sorted(set(records))

    async def _get_expiration_dates(self, ticker: str) -> List[str]:
        o_iter = self.client.list_options_contracts(
            underlying_ticker=ticker,
            contract_type="call",
            sort="strike_price",
            limit=250,
            order="asc",
        )
        lst = [o.expiration_date for o in o_iter]
        return sorted(list(set(lst)))

    async def _get_option(self, ticker: str, contract: str) -> Optional[OptionDetails]:
        contract = self.client.get_snapshot_option(ticker, f"O:{contract}")
        if contract is None:
            return None
        return await self.parse_option_snapshot(contract)

    async def _get_options_chain(
        self, ticker: str, expiration_date: str
    ) -> Optional[List[OptionDetails]]:
        o_iter = self.client.list_snapshot_options_chain(
            ticker, params={"expiration_date": expiration_date, "limit": 250}
        )
        results = []
        for o in o_iter:
            parsed = await self.parse_option_snapshot(o)
            if parsed:
                results.append(parsed)
        return results

    async def _get_last_price(self, ticker: str):
        if ticker.startswith("I:"):
            record = self.client.get_snapshot_indices([ticker])[0]
            return record.value
        else:
            record = self.client.get_snapshot_all("stocks", ticker)[0]
            if isinstance(record, TickerSnapshot):
                return record.last_trade.price

    @staticmethod
    def get_iv(
        opt_price: float, strike: float, last_price: float, exp_date: str, is_call: bool
    ):
        ytd = get_yte(exp_date)
        return Bsm(0, intr=0.055).impvol(
            price=opt_price,
            strike=strike,
            spot=last_price,
            texp=ytd,
            cp=1 if is_call else -1,
        )

    async def parse_option_snapshot(self, record: OptionContractSnapshot):
        ticker = record.underlying_asset.ticker
        expiration_date = record.details.expiration_date
        contract_type = "C" if record.details.contract_type == "call" else "P"
        strike_price = record.details.strike_price
        vol = record.day.volume
        oi = record.open_interest
        bid = record.last_quote.bid
        ask = record.last_quote.ask
        iv = record.implied_volatility
        gamma = record.greeks.gamma
        delta = record.greeks.delta
        theta = record.greeks.theta
        vega = record.greeks.vega
        last_price = record.underlying_asset.price
        if last_price is None or last_price == 0:
            last_price = await self._get_last_price(ticker)
        if iv is None or iv == 0:
            iv = self.get_iv(
                opt_price=(bid + ask) / 2,
                strike=strike_price,
                last_price=last_price,
                exp_date=expiration_date,
                is_call=contract_type == "C",
            )
        if contract_type is None or strike_price is None:
            return None
        return OptionDetails(
            ticker=ticker,
            expiration_date=expiration_date,
            strike=strike_price,
            contract_type=contract_type,
            volume=vol if vol else 0,
            open_interest=oi if oi else 0,
            bid=bid if bid else 0.0,
            ask=ask if ask else 0.0,
            iv=iv,
            gamma=gamma,
            delta=delta,
            theta=theta,
            vega=vega,
            last_price=last_price,
        )
