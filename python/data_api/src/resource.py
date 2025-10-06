import logging
import logging.config

from redis import Redis
from src.db.redis import get_redis
from src.settings import POLYGON_API_KEY


class ResourceManager:
    def __init__(self):
        self._logger = None
        self._redis = None
        self._polygon_client = None
        self._intrinio_client = None

        self.get_logger()
        self.get_redis()
        self.get_polygon_client()

    def get_polygon_client(self):
        if not self._polygon_client:
            from polygon import RESTClient

            self._polygon_client = RESTClient(api_key=POLYGON_API_KEY)
        return self._polygon_client

    def get_logger(self) -> logging.Logger:
        if not self._logger:
            self._logger = logging.getLogger(__name__)
            # Configure the logger
        return self._logger

    def get_redis(self) -> Redis:
        if not self._redis:
            self._redis = get_redis()
        return self._redis


# Create a global instance of ResourceManager
resource_manager = ResourceManager()
