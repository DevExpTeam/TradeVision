from urllib.parse import urlparse
import psycopg2
from src.resource import resource_manager
from src.utils.intrinio.client import UnusualActivity
from src.settings import DATABASE_URL

logger = resource_manager.get_logger()


def create_connection():
    url_dict = urlparse(DATABASE_URL)
    pg_connection_dict = {
        'dbname': url_dict.path[1:],
        'user': url_dict.username,
        'password': url_dict.password,
        'port': url_dict.port,
        'host': url_dict.hostname
    }
    return psycopg2.connect(**pg_connection_dict)


async def do_work(activity: UnusualActivity):
    try:
        parsed = await activity.process()
        if parsed is None:
            return {'Result': 'Neutral'}
        db = create_connection()
        column_string = ', '.join(list(parsed.keys()))
        value_string = ', '.join(['%s'] * len(parsed))
        with db, db.cursor() as cursor:
            cursor.execute(
                f'INSERT INTO unusual_trade ({column_string}) VALUES ({value_string});',
                tuple(parsed.values())
            )
        return parsed
    except Exception as e:
        logger.error(f'Error processing unusual activity: {e}')
        return {'Result': 'Error'}
