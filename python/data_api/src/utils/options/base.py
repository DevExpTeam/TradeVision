import json
from abc import ABC, abstractmethod
from typing import Dict, List, Literal, Optional

from fastapi.encoders import jsonable_encoder
from src.dataclass.options import OptionChainResponse, OptionDetails
from src.resource import resource_manager
from src.utils.time import filter_dates


class BaseOptionsClass(ABC):
    def __init__(self):
        self.redis = resource_manager.get_redis()
        self.logger = resource_manager.get_logger()

    @abstractmethod
    async def _get_strikes(self, ticker: str, expiration_date: str) -> List[float]:
        raise NotImplementedError()

    @abstractmethod
    async def _get_expiration_dates(self, ticker: str) -> List[str]:
        raise NotImplementedError()

    @abstractmethod
    async def _get_option(self, ticker: str, contract: str) -> Optional[OptionDetails]:
        raise NotImplementedError()

    @abstractmethod
    async def _get_options_chain(self, ticker: str, expiration_date: str):
        raise NotImplementedError()

    async def get_cached_strikes(
        self, ticker: str, expiration_date: str
    ) -> Dict[Literal["strikes"], List[float]]:
        redis_key = f"{ticker}_{expiration_date}_strikes"
        cached_strikes = self.redis.get(redis_key)
        if cached_strikes:
            return {"strikes": json.loads(cached_strikes)}

        strikes = await self._get_strikes(ticker, expiration_date)
        if strikes and len(strikes) > 0:
            self.redis.set(name=redis_key, value=json.dumps(strikes), ex=60 * 60)
            return {"strikes": strikes}
        raise Exception("No strikes found")

    async def get_cached_expiration_dates(
        self, ticker: str
    ) -> Dict[Literal["dates"], List[str]]:
        redis_key = f"{ticker}_expiration_dates"
        cached_expiration_dates = self.redis.get(redis_key)
        if cached_expiration_dates:
            return {"dates": json.loads(cached_expiration_dates)}

        expiration_dates = filter_dates(await self._get_expiration_dates(ticker))
        if expiration_dates and len(expiration_dates) > 0:
            self.redis.set(
                name=redis_key, value=json.dumps(expiration_dates), ex=60 * 60
            )
            return {"dates": expiration_dates}
        raise Exception("No expiration dates found")

    @staticmethod
    def _parse_options_chain_array(
        options_chain_array: List[OptionDetails],
    ) -> Optional[OptionChainResponse]:
        if options_chain_array is None or len(options_chain_array) == 0:
            return None
        puts: Dict[str, OptionDetails] = {}
        calls: Dict[str, OptionDetails] = {}
        for option in options_chain_array:
            strike_string = f"{option.strike:.2f}"
            if option.contractType == "P":
                puts[strike_string] = option
            else:
                calls[strike_string] = option
        return OptionChainResponse(puts=puts, calls=calls)

    async def get_cached_option(
        self, ticker: str, contract: str, return_pyobj: bool = True
    ) -> Optional[OptionDetails]:
        redis_key = f"{contract}_option"
        cached_option = self.redis.get(redis_key)
        if cached_option:
            if return_pyobj:
                return OptionDetails(**json.loads(cached_option))
            return json.loads(cached_option)
        option = await self._get_option(ticker, contract)
        if option:
            encoded_option = jsonable_encoder(option)
            self.redis.set(
                name=redis_key, value=json.dumps(encoded_option), ex=60
            )
            if return_pyobj:
                return option
            return encoded_option
        raise Exception("No option found")

    async def get_cached_options_chain(
        self,
        ticker: str,
        expiration_date: str,
        is_delayed: bool,
        return_pyobj: bool = True,
    ):
        redis_key = (
            f"{ticker}-{expiration_date}_chain"
            if not is_delayed
            else f"{ticker}-{expiration_date}_delayed_chain"
        )
        cached_options_chain = self.redis.get(redis_key)
        if cached_options_chain:
            if return_pyobj:
                return OptionChainResponse(**json.loads(cached_options_chain))
            return json.loads(cached_options_chain)

        options_chain_array = await self._get_options_chain(ticker, expiration_date)
        options_chain = self._parse_options_chain_array(options_chain_array)
        life_time_sec = 15 * 60 if is_delayed else 5
        if options_chain:
            encoded_options_chain = jsonable_encoder(options_chain)
            self.redis.set(
                name=redis_key,
                value=json.dumps(encoded_options_chain),
                ex=life_time_sec,
            )
            if return_pyobj:
                return options_chain
            return encoded_options_chain
        raise Exception("No options chain found")
