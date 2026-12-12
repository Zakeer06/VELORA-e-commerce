import logging
import ssl
from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base, sessionmaker
from app.database.config import get_settings

logger = logging.getLogger("velora.db")
settings = get_settings()

engine_kwargs = {
    "pool_pre_ping": True,
    "pool_recycle": 3600,
    "echo": False,
}

if settings.database_url.startswith("sqlite"):
    engine_kwargs = {"connect_args": {"check_same_thread": False}}
elif settings.MYSQL_SSL:
    if settings.MYSQL_SSL_CA:
        engine_kwargs["connect_args"] = {"ssl": {"ca": settings.MYSQL_SSL_CA}}
    else:
        ssl_ctx = ssl.create_default_context()
        engine_kwargs["connect_args"] = {"ssl": ssl_ctx}

engine = create_engine(settings.database_url, **engine_kwargs)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def check_database_connection() -> bool:
    ok, _ = get_database_diagnostics()
    return ok


def get_database_diagnostics() -> tuple[bool, str | None]:
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return True, None
    except Exception as exc:
        logger.error("Database connection failed: %s", exc)
        return False, str(exc)
