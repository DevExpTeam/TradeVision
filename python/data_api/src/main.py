from contextlib import asynccontextmanager

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from rq import Queue

from .resource import resource_manager
from .router import options
from .settings import QUEUE_NAME, INTRINIO_API_KEY, DEBUG
from .utils.intrinio import client
from .utils.intrinio.client import UnusualActivitySentiment
from .worker import create_connection, do_work

logger = resource_manager.get_logger()
queue = Queue(QUEUE_NAME, connection=resource_manager.get_redis())
WARN_ON_QUEUE_SIZE_ABOVE = 2_000


def on_unusual_activity_handler(unusual_activity: client.UnusualActivity):
    premium_threshold = 50_000
    if (
        unusual_activity.total_value >= premium_threshold and
        unusual_activity.sentiment in [UnusualActivitySentiment.BULLISH, UnusualActivitySentiment.BEARISH]
    ):
        client.log(str(unusual_activity))
        job = queue.enqueue(do_work, unusual_activity)
        logger.info(f'enqueued job {job.id}')


config: client.Config = client.Config(
    api_key=INTRINIO_API_KEY,
    provider=client.Providers.OPRA,
    num_threads=4,
    log_level=client.LogLevel.DEBUG
)
intrinioRealtimeOptionsClient: client.Client = client.Client(
    config, on_unusual_activity=on_unusual_activity_handler
)


async def health_check():
    if len(queue) > WARN_ON_QUEUE_SIZE_ABOVE:
        logger.error('CRITICAL: Queue is oversaturated! You may need to spin up more workers.')


@asynccontextmanager
async def intrinio(app: FastAPI):
    scheduler = AsyncIOScheduler()
    scheduler.add_job(health_check, "interval", minutes=5)
    scheduler.start()
    logger.info("********* BEGIN START UP *********")
    intrinioRealtimeOptionsClient.start()
    intrinioRealtimeOptionsClient.join_firehose()
    logger.info("******** DONE START UP *********")
    yield
    logger.info("********* BEGIN SHUTTING DOWN *********")
    intrinioRealtimeOptionsClient.stop()
    logger.info("******** STOPPED INTRINIO CLIENT *********")


app = FastAPI(debug=DEBUG, lifespan=intrinio)
db = create_connection()
origins = [
    "http://localhost",
    "https://optionswatch-next-staging.herokuapp.com",
    "https://www.optionswatch.io",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)
app.include_router(options.router, prefix="/options")


@app.get('/queue-size')
async def queue_size():
    """Test endpoint"""
    return {'Queue size': len(queue)}


@app.get('/database')
async def database():
    """Test endpoint"""
    with db.cursor() as cursor:
        cursor.execute("SELECT * FROM unusual_trade;")
        return cursor.fetchmany(100)
