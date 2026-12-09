from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.health import router as health_router
from app.api.routes.virtual_cs import router as virtual_cs_router
from app.api.routes.social_monitor import router as social_monitor_router
from app.api.routes.core import router as core_router
from app.api.routes.webhooks import router as webhooks_router  # 🚀 Realtime webhook system
from app.core.config import settings
from app.services.telegram_service import telegram_service
from app.services.followup_dispatcher import followup_dispatcher
from app.services.agentic_worker import agentic_worker
from app.services.twitter_monitor_service import start_twitter_monitoring, stop_twitter_monitoring


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Aktifkan Telegram Poller & Background Worker & Twitter Monitoring
    # 
    # 🔧 BUG FIX: Removed immediate followup dispatch on startup!
    # Reason: Causes spam when server restarts (sends ALL pending notifications at once)
    # Solution: Let background worker handle it on schedule (every 60s)
    # 
    # OLD CODE (removed):
    # try:
    #     followup_dispatcher.check_and_dispatch_followups()  # ← This caused spam!
    # except Exception:
    #     pass
    
    telegram_service.start_poller()
    if settings.AGENTIC_AUTO_POLL_ENABLED:
        agentic_worker.start_background_loop()  # ← This handles followups properly!
    
    # 🐦 Start Twitter real-time monitoring (Phase 1-2)
    await start_twitter_monitoring()
    
    yield
    # Shutdown: Matikan background loop worker, poller, Twitter monitor, dan tutup koneksi HTTP
    await stop_twitter_monitoring()
    await agentic_worker.stop_background_loop()
    await telegram_service.stop_poller()


def create_app() -> FastAPI:
    application = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description="Layanan Agentic AI Virtual Customer Service & Otomasi CCH Baru 24 Jam Nonstop PT Pos Indonesia (Persero).",
        lifespan=lifespan
    )

    # Enable CORS for React frontend (port 5173 / localhost)
    application.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Register Routers
    application.include_router(health_router)
    application.include_router(virtual_cs_router)
    application.include_router(social_monitor_router)
    application.include_router(core_router)
    application.include_router(webhooks_router)  # 🚀 Realtime webhook system

    return application


app = create_app()
