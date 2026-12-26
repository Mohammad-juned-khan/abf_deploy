# core/database.py

"""
Database Connection Management
"""

import asyncpg
import logging
from typing import Optional

from core.config import settings

logger = logging.getLogger(__name__)

# Global pool
db_pool: Optional[asyncpg.Pool] = None


# =====================================================
# INIT DB POOL
# =====================================================
async def init_db_pool() -> asyncpg.Pool:
    """
    Initialize database connection pool
    Called once during app startup
    """

    global db_pool

    if db_pool:
        return db_pool

    try:
        db_pool = await asyncpg.create_pool(
            host=settings.DB_HOST,
            port=settings.DB_PORT,
            user=settings.DB_USER,
            password=settings.DB_PASSWORD,
            database=settings.DB_NAME,
            min_size=settings.DB_MIN_SIZE,
            max_size=settings.DB_MAX_SIZE,
            command_timeout=60
        )

        logger.info("Database pool created successfully")

        return db_pool

    except Exception as e:
        logger.error(f"Failed to create DB pool: {e}")
        raise


# =====================================================
# GET POOL
# =====================================================
async def get_pool() -> asyncpg.Pool:
    """
    Get database pool safely
    """

    global db_pool

    if db_pool is None:
        await init_db_pool()

    return db_pool


# =====================================================
# GET CONNECTION
# =====================================================
async def get_db_connection():
    """
    Acquire a DB connection from pool
    """

    pool = await get_pool()
    return await pool.acquire()


# =====================================================
# RELEASE CONNECTION
# =====================================================
async def release_db_connection(conn):
    """
    Release connection back to pool
    """

    pool = await get_pool()
    await pool.release(conn)


# =====================================================
# CLOSE POOL
# =====================================================
async def close_db_pool():
    """
    Close DB pool on shutdown
    """

    global db_pool

    if db_pool:
        await db_pool.close()
        logger.info("Database pool closed")
