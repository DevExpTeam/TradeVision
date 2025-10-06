from fastapi import APIRouter
from src.resource import resource_manager
from src.utils.options.polygon import PolygonOptions

router = APIRouter()
logger = resource_manager.get_logger()


@router.get("/strikes")
async def get_strikes(ticker: str, expiration_date: str):
    return await PolygonOptions().get_cached_strikes(ticker, expiration_date)


@router.get("/expiration_dates")
async def get_expiration_dates(ticker: str):
    return await PolygonOptions().get_cached_expiration_dates(ticker)


@router.get("/chain")
async def get_realtime_options_chain(ticker: str, expiration_date: str):
    return await PolygonOptions().get_cached_options_chain(
        ticker, expiration_date, is_delayed=False
    )
