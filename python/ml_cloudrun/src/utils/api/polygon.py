import os
from typing import Optional
from dotenv import load_dotenv

load_dotenv()

POLYGON_API_KEY: Optional[str] = os.environ.get("POLYGON_API_KEY")
POLYGON_BASE_URL = "https://api.polygon.io"
