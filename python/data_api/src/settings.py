import os
from typing import Optional
from dotenv import load_dotenv

load_dotenv(verbose=True)


def parse_redis_url(redis_url: Optional[str]) -> Optional[str]:
    if redis_url is None:
        return None
    if redis_url.startswith("rediss://"):
        return f"{redis_url}?ssl_cert_reqs=none"
    return redis_url


DEBUG = os.getenv("DEBUG", "False").lower() == "true"
POLYGON_API_KEY = os.getenv("POLYGON_API_KEY")
INTRINIO_CLUSTER_IP = os.getenv("INTRINIO_CLUSTER_IP")
INTRINIO_CLUSTER_PORT = int(os.getenv("INTRINIO_CLUSTER_PORT", "7000"))
INTRINIO_CLUSTER_USERNAME = os.getenv("INTRINIO_CLUSTER_USERNAME")
INTRINIO_CLUSTER_PASSWORD = os.getenv("INTRINIO_CLUSTER_PASSWORD")
INTRINIO_API_KEY = os.getenv("INTRINIO_API_KEY")
TRADIER_API_KEY = os.getenv("TRADIER_API_KEY")
REDIS_URL = parse_redis_url(os.getenv("REDIS_URL"))
QUEUE_NAME = os.getenv("QUEUE_NAME")
QUEUES = [QUEUE_NAME]
DATABASE_URL = os.getenv("DATABASE_URL")
