from typing import Optional
from fastapi import APIRouter, HTTPException, Query, Request
from app.domain.models import (
    SocialIngestRequest,
    SocialIngestResponse,
    SocialFeedResponse,
    SocialPlatformType,
    ApifyTwitterScrapeRequest,
    ApifyTwitterScrapeResponse,
    WhatsAppIncomingRequest,
    WhatsAppIncomingResponse,
)
from app.services.social_listener import social_listener
from app.services.agentic_worker import agentic_worker
from app.services.followup_dispatcher import followup_dispatcher
from app.services.telegram_service import telegram_service
from app.services.apify_scraper_service import apify_twitter_scraper
from app.services.whatsapp_service import whatsapp_service
from app.core.config import settings
import hmac

router = APIRouter(prefix="/api/v1/social", tags=["social-media-intake"])


@router.get("/followups")
async def get_social_followups(limit: int = Query(50, ge=1, le=200)):
    """
    Mengambil riwayat notifikasi follow-up otomatis yang dikirimkan ke pelanggan
    saat petugas di kantor pos mengupdate status tiket (102, 103, 104, 109).
    """
    try:
        return {
            "stats": followup_dispatcher.get_stats(),
            "items": followup_dispatcher.get_history(limit)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal memuat log follow-up medsos: {str(e)}")


@router.post("/followups/trigger")
async def trigger_followup_check():
    """
    Memicu pengecekan instan atas mutasi status tiket CCH di MariaDB
    dan mengirimkan pesan notifikasi tindak lanjut ke pelanggan.
    """
    try:
        new_dispatches = followup_dispatcher.check_and_dispatch_followups()
        return {
            "status": "success",
            "dispatched_count": len(new_dispatches),
            "dispatches": new_dispatches,
            "stats": followup_dispatcher.get_stats()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal memicu dispatch follow-up: {str(e)}")


@router.get("/agent/status")
async def get_agent_status():
    """
    Mengambil status live worker agentic scraping & ingestion CCH.
    Menampilkan status running, konfigurasi environment, statistik tiket dan model AI aktif.
    """
    try:
        return agentic_worker.get_status()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal memuat status agentic worker: {str(e)}")


@router.post("/agent/toggle")
async def toggle_agent(enable: Optional[bool] = Query(None)):
    """
    Menghidupkan atau mematikan background scraping otonom.
    Jika parameter 'enable' dikosongkan, status worker akan di-toggle (flip).
    """
    try:
        new_state = agentic_worker.toggle(enable)
        return {
            "status": "success",
            "is_running": new_state,
            "message": f"Autonomous Agentic Scraping sekarang {'AKTIF' if new_state else 'NONAKTIF'}"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal mengubah status agentic worker: {str(e)}")


@router.post("/agent/poll-now")
async def trigger_agent_poll():
    """
    Memicu 1 siklus scraping & pemrosesan kognitif mandiri seketika (on-demand).
    AI menyisir feed, mengekstrak nomor resi, membuat tiket di MariaDB, dan menyiapkan de-eskalasi.
    """
    try:
        result = agentic_worker.poll_once()
        return {
            "status": "success",
            "detail": result,
            "worker_status": agentic_worker.get_status()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal menjalankan siklus agentic poll: {str(e)}")


@router.post("/ingest", response_model=SocialIngestResponse)
async def ingest_social_post(request: SocialIngestRequest):
    """
    Ingest postingan / komentar dari Facebook, Threads, Instagram, atau Telegram.
    - Memeriksa filter anti-spam.
    - Mengekstrak nomor resi pos & entitas keluhan.
    - Menganalisis tingkat keparahan sentimen & urgensi (P1/P2/P3).
    - Menerbitkan tiket resmi CCH (Status 101 ENTRI) secara otonom ke MariaDB.
    - Mengembalikan balasan de-eskalasi otomatis.
    """
    try:
        response = social_listener.ingest_post(request)
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal memproses ingestion medsos: {str(e)}")


@router.get("/feed", response_model=SocialFeedResponse)
async def get_social_feed(
    platform: Optional[str] = Query(None, description="Filter platform: ALL, facebook, instagram, threads, telegram, whatsapp"),
    urgency: Optional[str] = Query(None, description="Filter urgensi: ALL, P1_KRITIS, P2_TINGGI, P3_NORMAL"),
    has_ticket: Optional[bool] = Query(None, description="Filter status tiket CCH terbit"),
    limit: int = Query(50, ge=1, le=200)
):
    """
    Mengambil live stream feed keluhan media sosial & Telegram terpadu.
    """
    try:
        data = social_listener.get_feed(
            platform=platform,
            urgency=urgency,
            has_ticket=has_ticket,
            limit=limit
        )
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal memuat feed medsos: {str(e)}")


@router.get("/apify/status")
async def get_apify_status():
    """
    Status layanan 1-Way Scraping X/Twitter berbasis Apify (tanpa komunikasi 2 arah).
    """
    return apify_twitter_scraper.get_status()


@router.post("/apify/scrape-twitter", response_model=ApifyTwitterScrapeResponse)
async def scrape_twitter_via_apify(request: ApifyTwitterScrapeRequest = ApifyTwitterScrapeRequest()):
    """
    🕷️ 1-WAY AI SCRAPING X/TWITTER VIA APIFY (TBH Task #1 & #2):
    Menarik keluhan publik X/Twitter secara pasif 1 arah (tanpa login bot & tanpa balasan 2 arah),
    memfilter spam, mengekstrak nomor resi & entitas Pos Indonesia, lalu menerbitkan tiket resmi CCH
    (CRUD 4 tabel MariaDB: cchentricus, cchentrimas, cchentridet, cchentri dengan Sumber_Pengaduan=5).
    """
    try:
        return await apify_twitter_scraper.scrape_and_ingest(request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal menjalankan 1-Way Scraping X/Twitter Apify: {str(e)}")


@router.get("/whatsapp/status")
async def get_whatsapp_status():
    """
    Status koneksi live WhatsApp Bot 2-Arah (CCH-WA-BRIDGE Baileys :8085).
    """
    return await whatsapp_service.get_bridge_status()


@router.post("/whatsapp/incoming", response_model=WhatsAppIncomingResponse)
async def handle_whatsapp_incoming(payload: WhatsAppIncomingRequest, request: Request):
    """
    💬 WHATSAPP 2-WAY BOT ENDPOINT (Pasangan Telegram!):
    Dipanggil oleh CCH-WA-BRIDGE (Baileys) atau Simulator Dashboard saat pesan WA masuk.
    Menjalankan ekstraksi resi, 4-tabel ACID CRUD MariaDB (Sumber #14 WhatsApp, kontak WA:<phone>),
    dan mengembalikan balasan 2-arah untuk dikirim kembali ke WhatsApp pelanggan.
    """
    # Jika header X-WA-Bridge-Secret dikirim, validasi constant-time
    provided_secret = request.headers.get("X-WA-Bridge-Secret")
    if provided_secret is not None and settings.WA_BRIDGE_SECRET:
        if not hmac.compare_digest(provided_secret, settings.WA_BRIDGE_SECRET):
            raise HTTPException(status_code=401, detail="Invalid X-WA-Bridge-Secret header")
    try:
        return await whatsapp_service.handle_incoming_message(payload)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal memproses pesan WhatsApp 2-arah: {str(e)}")


@router.get("/telegram/status")
async def get_telegram_status():
    """
    Mengambil status live bot Telegram resmi CCH Pos Indonesia (@cch_posind_ai_bot).
    """
    validation = await telegram_service.validate_token()
    return {
        "bot_username": telegram_service.bot_username,
        "is_polling": telegram_service.is_running,
        "last_update_id": telegram_service.last_update_id,
        "validation": validation
    }


@router.post("/webhook/{platform}")
async def social_platform_webhook(platform: str, request: Request):
    """
    Universal Webhook Endpoint untuk Meta Graph API (FB, IG, Threads) dan Telegram Bot.
    Menerima sinyal event secara real-time.
    """
    try:
        body = await request.json()
        logger_name = f"webhook.{platform}"
        # Jika payload dari Telegram Bot
        if platform == "telegram":
            msg = body.get("message", {})
            text = msg.get("text", "")
            user = msg.get("from", {})
            author_name = f"{user.get('first_name', '')} {user.get('last_name', '')}".strip() or "Pengguna Telegram"
            author_handle = f"@{user.get('username', 'tg_user')}"
            
            if text:
                ingest_req = SocialIngestRequest(
                    platform="telegram",
                    author_name=author_name,
                    author_handle=author_handle,
                    content=text,
                    permalink="tg://resolve?domain=PosIndonesiaCareBot",
                    auto_create_ticket=True
                )
                res = social_listener.ingest_post(ingest_req)
                return {"status": "ok", "processed": True, "ticket_id": res.ticket.ticket_id if res.ticket else None}

        return {"status": "received", "platform": platform}
    except Exception as e:
        return {"status": "ignored", "error": str(e)}

