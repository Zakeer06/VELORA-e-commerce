from contextlib import asynccontextmanager
import logging
from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from app.database.config import get_settings
from app.database.session import Base, engine, get_database_diagnostics
from app.routes import admin, auth, cart, categories, newsletter, orders, products

logger = logging.getLogger("velora.api")
settings = get_settings()
BACKEND_ROOT = Path(__file__).resolve().parents[1]
PROJECT_ROOT = Path(__file__).resolve().parents[2]
STATIC_IMAGES_DIR = BACKEND_ROOT / "static" / "images"
if not STATIC_IMAGES_DIR.exists():
    STATIC_IMAGES_DIR = PROJECT_ROOT / "frontend" / "public" / "images"


@asynccontextmanager
async def lifespan(_: FastAPI):
    try:
        Base.metadata.create_all(bind=engine)
    except Exception as exc:
        logger.error(
            "Startup database initialization failed (%s). Verify MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, and MYSQL_DATABASE in .env.",
            exc,
        )
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="REST API for VELORA Modern Fashion & Lifestyle E-Commerce Platform",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_origin_regex=settings.BACKEND_CORS_ORIGIN_REGEX or None,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_: Request, exc: RequestValidationError):
    errors = []
    for err in exc.errors():
        loc = " -> ".join(str(x) for x in err.get("loc", []) if x != "body")
        errors.append({"field": loc, "message": err.get("msg", "Invalid value")})
    return JSONResponse(
        status_code=422,
        content={"detail": errors[0]["message"] if errors else "Validation error", "errors": errors},
    )


@app.get("/", tags=["Health"])
def root():
    return {
        "service": "velora-api",
        "status": "running",
        "docs": "/docs",
        "health": "/api/health",
    }


@app.get("/api/health", tags=["Health"])
def health_check():
    db_ok, db_error = get_database_diagnostics()
    payload = {
        "status": "ok" if db_ok else "degraded",
        "database": "connected" if db_ok else "disconnected",
        "service": "velora-api",
    }
    if not db_ok and db_error:
        payload["database_error"] = db_error
    return payload


app.include_router(auth.router, prefix="/api")
app.include_router(categories.router, prefix="/api")
app.include_router(products.router, prefix="/api")
app.include_router(cart.router, prefix="/api")
app.include_router(orders.router, prefix="/api")
app.include_router(admin.router, prefix="/api")
app.include_router(newsletter.router, prefix="/api")

if STATIC_IMAGES_DIR.exists():
    app.mount("/images", StaticFiles(directory=str(STATIC_IMAGES_DIR)), name="images")
