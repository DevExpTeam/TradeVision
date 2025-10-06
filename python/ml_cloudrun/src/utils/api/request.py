import urllib3
from urllib3.poolmanager import PoolManager

def get_http_client(maxsize: int = 32, retries: int = 3) -> PoolManager:
    return PoolManager(maxsize=maxsize, retries=urllib3.Retry(retries))
