from redis import Redis
from src.settings import REDIS_URL


def get_redis():
    if REDIS_URL.startswith("rediss://"):
        return Redis.from_url(REDIS_URL, ssl_cert_reqs=None)
    return Redis.from_url(REDIS_URL)
