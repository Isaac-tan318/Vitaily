from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.core.config import settings
from app.db.database import Base, engine
from app.routers.analytics import router as analytics_router
from app.routers.auth import router as auth_router
from app.routers.checkins import router as checkins_router
from app.routers.dashboard import router as dashboard_router
from app.services.storage import ensure_storage_ready


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    with engine.begin() as connection:
        connection.execute(
            text('ALTER TABLE auth_identities ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255)')
        )
    ensure_storage_ready()
    yield


app = FastAPI(title=settings.app_name, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origin_list,
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

app.include_router(auth_router)
app.include_router(dashboard_router)
app.include_router(checkins_router)
app.include_router(analytics_router)


@app.get('/health')
def healthcheck():
    return {'status': 'ok'}
