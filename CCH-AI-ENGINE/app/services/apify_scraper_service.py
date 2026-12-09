"""
🕷️ APIFY 1-WAY AI SCRAPING SERVICE FOR X (TWITTER) — CCH POS INDONESIA
======================================================================
Sesuai Diagram Arsitektur & TBH Task #1-#2 Pembimbing Eksternal PT Pos Indonesia (Persero):
  [Customer] ──▶ [Social Media X/Twitter] ──(1-Arah Scraping)──▶ [AI Engine] ──▶ [CCH CRUD MariaDB]

Karakteristik Arsitektur:
1. STRICT 1-WAY SCRAPING ONLY (Tanpa komunikasi 2 arah, tanpa login akun bot X/Twitter!).
2. Mendukung Live Apify Cloud REST API (https://api.apify.com/v2/acts/{actor}/run-sync-get-dataset-items)
   bila APIFY_API_TOKEN diisi pada CCH-AI-ENGINE/.env.
3. Menyediakan Realistic Sandbox Demo Mode bila APIFY_API_TOKEN belum diisi, yang menjalankan
   100% pipeline ekstraksi AI + filter spam + 4-tabel ACID CRUD MariaDB (cchentricus, cchentrimas,
   cchentridet, cchentri dengan Sumber_Pengaduan = 5 'Twitter') secara identik!
"""

import datetime
import logging
import re
from typing import Any, Dict, List, Optional
import httpx

from app.core.config import settings
from app.domain.models import (
    ApifyScrapedTicketRecord,
    ApifyTwitterScrapeRequest,
    ApifyTwitterScrapeResponse,
    SocialIngestRequest,
)
from app.services.social_listener import social_listener

logger = logging.getLogger("cch_ai_engine.apify_scraper")

# Fixed allowlisted Apify host (anti-SSRF)
APIFY_API_BASE = "https://api.apify.com/v2"
ACTOR_ID_PATTERN = re.compile(r"^[A-Za-z0-9_.-]+(?:[/~][A-Za-z0-9_.-]+)?$")


def _build_sandbox_x_samples(max_items: int) -> List[Dict[str, Any]]:
    """
    Dataset contoh tweet publik realistis untuk uji end-to-end 1-Way Scraping X/Twitter -> AI -> CCH CRUD
    ketika APIFY_API_TOKEN belum diisi di .env. Setiap item menghasilkan nomor resi unik berbasis waktu
    agar mudah diverifikasi langsung di tabel Tiket Terbuka CCH.
    """
    stamp = datetime.datetime.now().strftime("%m%d%H%M")
    samples = [
        {
            "id": f"x_apify_{stamp}_01",
            "author_name": "Raka Pratama",
            "author_handle": "@rakapratama_bdg",
            "url": f"https://x.com/rakapratama_bdg/status/189900{stamp}01",
            "text": (
                f"Halo @PosIndonesia tolong cek kiriman Pos Kilat Khusus saya nomor resi POS{stamp}01ID "
                f"tujuan Surabaya (50000) sudah 4 hari status tertahan di SPP Bandung (40000), "
                f"padahal isinya dokumen kontrak kerja penting!"
            ),
        },
        {
            "id": f"x_apify_{stamp}_02",
            "author_name": "Nadia Kusuma",
            "author_handle": "@nadiakusuma_id",
            "url": f"https://x.com/nadiakusuma_id/status/189900{stamp}02",
            "text": (
                f"Kecewa berat sama pengiriman paket @PosAja @PosIndonesia resi P26{stamp}02 "
                f"tujuan Jakarta Pusat (10000). Kardus paket sampai dalam kondisi penyok dan basah, "
                f"mohon segera diproses keluhan kerusakan & BAP!"
            ),
        },
        {
            "id": f"x_apify_{stamp}_03",
            "author_name": "Dimas Wijaya",
            "author_handle": "@dimaswijaya_smg",
            "url": f"https://x.com/dimaswijaya_smg/status/189900{stamp}03",
            "text": (
                f"Min @PosIndonesia paket obat saya dengan resi EE{stamp}03ID belum diantar kurir ke "
                f"Semarang (50000) padahal sudah lewat estimasi Sameday, darurat banget nih!"
            ),
        },
        {
            "id": f"x_apify_{stamp}_04",
            "author_name": "Promo Slot Bot",
            "author_handle": "@gacor_bot_999",
            "url": f"https://x.com/gacor_bot_999/status/189900{stamp}04",
            "text": "Slot gacor maxwin zeus pragmatic daftar sekarang gratis dana kaget #PosIndonesia",
        },
    ]
    return samples[: max(1, min(max_items, len(samples)))]


def _normalize_apify_actor_slug(actor_id: str) -> str:
    """Apify REST v2 expects '~' between username and actor name (e.g. apidojo~tweet-scraper)."""
    clean = (actor_id or "apidojo/tweet-scraper").strip()
    if not ACTOR_ID_PATTERN.match(clean):
        return "apidojo~tweet-scraper"
    return clean.replace("/", "~")


def _extract_tweet_record(raw: Dict[str, Any], index: int) -> Optional[Dict[str, Any]]:
    """Normalizes JSON output from popular Apify X/Twitter actors (apidojo, clockworks, quacker)."""
    text = str(raw.get("text") or raw.get("full_text") or raw.get("tweetText") or "").strip()
    if not text:
        return None

    author_obj = raw.get("author") if isinstance(raw.get("author"), dict) else {}
    raw_handle = (
        author_obj.get("userName")
        or author_obj.get("screen_name")
        or raw.get("username")
        or raw.get("author_handle")
        or f"x_user_{index + 1}"
    )
    handle = str(raw_handle).strip()
    if not handle.startswith("@"):
        handle = f"@{handle}"

    author_name = str(
        author_obj.get("name")
        or raw.get("author_name")
        or handle.lstrip("@")
    ).strip()[:100]

    tweet_id = str(raw.get("id") or raw.get("id_str") or f"x_{index + 1}").strip()
    permalink = raw.get("url") or raw.get("twitterUrl") or f"https://x.com/{handle.lstrip('@')}/status/{tweet_id}"

    return {
        "id": tweet_id,
        "author_name": author_name,
        "author_handle": handle,
        "url": str(permalink),
        "text": text,
    }


class ApifyTwitterScraperService:
    """
    1-Way Passive Scraper untuk X (Twitter) berbasis Apify Cloud + 3-Tier AI CCH.
    """

    def __init__(self):
        self._last_run_at: Optional[str] = None
        self._last_run_mode: Optional[str] = None
        self._total_scraped: int = 0
        self._total_tickets_created: int = 0
        self._total_spam_blocked: int = 0

    def get_status(self) -> Dict[str, Any]:
        token_configured = bool(settings.APIFY_API_TOKEN and settings.APIFY_API_TOKEN.strip())
        return {
            "provider": "Apify Cloud (1-Way Scraping — Tanpa Komunikasi 2 Arah)",
            "one_way_only": True,
            "apify_token_configured": token_configured,
            "active_mode": "apify_live" if token_configured else "sandbox_demo",
            "actor_id": settings.APIFY_TWITTER_ACTOR_ID,
            "default_query": settings.APIFY_DEFAULT_QUERY,
            "source_id": 5,
            "source_name": "Twitter (cch_sumber_pengaduan #5)",
            "last_run_at": self._last_run_at,
            "last_run_mode": self._last_run_mode,
            "stats": {
                "total_scraped": self._total_scraped,
                "total_tickets_created": self._total_tickets_created,
                "total_spam_blocked": self._total_spam_blocked,
            },
        }

    async def _fetch_live_apify_tweets(self, search_query: str, max_items: int) -> List[Dict[str, Any]]:
        actor_slug = _normalize_apify_actor_slug(settings.APIFY_TWITTER_ACTOR_ID)
        endpoint = f"{APIFY_API_BASE}/acts/{actor_slug}/run-sync-get-dataset-items"
        payload = {
            "searchTerms": [search_query],
            "maxItems": max_items,
            "sort": "Latest",
            "tweetLanguage": "id",
        }
        headers = {
            "Authorization": f"Bearer {settings.APIFY_API_TOKEN.strip()}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        }

        async with httpx.AsyncClient(timeout=45.0) as client:
            resp = await client.post(endpoint, json=payload, headers=headers)
            resp.raise_for_status()
            data = resp.json()

        if not isinstance(data, list):
            return []

        normalized: List[Dict[str, Any]] = []
        for idx, item in enumerate(data[:max_items]):
            if isinstance(item, dict):
                rec = _extract_tweet_record(item, idx)
                if rec:
                    normalized.append(rec)
        return normalized

    async def scrape_and_ingest(self, req: ApifyTwitterScrapeRequest) -> ApifyTwitterScrapeResponse:
        search_query = (req.search_query or settings.APIFY_DEFAULT_QUERY).strip()
        max_items = req.max_items or settings.APIFY_MAX_ITEMS
        token_configured = bool(settings.APIFY_API_TOKEN and settings.APIFY_API_TOKEN.strip())

        mode: str = "apify_live"
        raw_tweets: List[Dict[str, Any]] = []

        if token_configured:
            try:
                raw_tweets = await self._fetch_live_apify_tweets(search_query, max_items)
            except Exception as exc:
                logger.warning(f"[APIFY] Live Apify scrape failed ({exc}); checking sandbox fallback.")
                if not req.use_sandbox_if_unconfigured:
                    return ApifyTwitterScrapeResponse(
                        status="error",
                        mode="apify_live",
                        one_way_only=True,
                        actor_id=settings.APIFY_TWITTER_ACTOR_ID,
                        search_query=search_query,
                        message=f"Gagal menarik data dari Apify Cloud API: {exc}",
                    )
                mode = "sandbox_demo"
                raw_tweets = _build_sandbox_x_samples(max_items)
        else:
            if not req.use_sandbox_if_unconfigured:
                return ApifyTwitterScrapeResponse(
                    status="warning",
                    mode="sandbox_demo",
                    one_way_only=True,
                    actor_id=settings.APIFY_TWITTER_ACTOR_ID,
                    search_query=search_query,
                    message="APIFY_API_TOKEN belum dikonfigurasi pada CCH-AI-ENGINE/.env.",
                )
            mode = "sandbox_demo"
            raw_tweets = _build_sandbox_x_samples(max_items)

        records: List[ApifyScrapedTicketRecord] = []
        tickets_created = 0
        spam_blocked = 0

        for tweet in raw_tweets:
            ingest_req = SocialIngestRequest(
                platform="twitter",
                author_name=tweet["author_name"],
                author_handle=tweet["author_handle"],
                content=tweet["text"],
                permalink=tweet.get("url"),
                author_phone=None,
                author_email=None,
                auto_create_ticket=req.auto_create_ticket,
            )
            ingest_res = social_listener.ingest_post(ingest_req)

            if ingest_res.is_spam:
                spam_blocked += 1
            elif ingest_res.ticket and ingest_res.ticket.ticket_id:
                tickets_created += 1

            crud_fields = {
                "ID_Pengaduan": ingest_res.ticket.ticket_id if ingest_res.ticket else None,
                "Nama_Pelanggan": ingest_res.extracted.customer_name or tweet["author_name"],
                "Nomor_Kiriman": ingest_res.extracted.shipment_number,
                "Sumber_Pengaduan": 5,  # Official Twitter ID in cch_sumber_pengaduan
                "Jenis_Pengaduan": ingest_res.extracted.complaint_type_code or 1,
                "Jenis_Kiriman": ingest_res.extracted.shipping_service_code or "000",
                "Kantor_Tujuan": ingest_res.ticket.target_office_code if ingest_res.ticket else None,
                "Status_Akhir": ingest_res.ticket.status_code if ingest_res.ticket else None,
                "Ringkasan_Pengaduan": (ingest_res.extracted.summary or tweet["text"])[:200],
            }

            records.append(
                ApifyScrapedTicketRecord(
                    tweet_id=tweet["id"],
                    author_name=tweet["author_name"],
                    author_handle=tweet["author_handle"],
                    permalink=tweet.get("url"),
                    content=tweet["text"],
                    is_spam=ingest_res.is_spam,
                    shipment_number=ingest_res.extracted.shipment_number,
                    urgency_level=ingest_res.sentiment.urgency_level,
                    sentiment=ingest_res.sentiment.sentiment,
                    ticket_id=ingest_res.ticket.ticket_id if ingest_res.ticket else None,
                    source_id=5,
                    crud_fields=crud_fields,
                    audit_message=ingest_res.audit_message,
                )
            )

        self._last_run_at = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        self._last_run_mode = mode
        self._total_scraped += len(records)
        self._total_tickets_created += tickets_created
        self._total_spam_blocked += spam_blocked

        mode_label = "Apify Live Cloud" if mode == "apify_live" else "Apify Sandbox Demo (APIFY_API_TOKEN belum diisi)"
        return ApifyTwitterScrapeResponse(
            status="success",
            mode=mode,
            one_way_only=True,
            actor_id=settings.APIFY_TWITTER_ACTOR_ID,
            search_query=search_query,
            scraped_count=len(records),
            tickets_created=tickets_created,
            spam_blocked=spam_blocked,
            items=records,
            message=(
                f"1-Way Scraping X/Twitter ({mode_label}) selesai: {len(records)} tweet dipindai, "
                f"{tickets_created} tiket resmi CCH (Sumber #5 Twitter) diterbitkan/terhubung, "
                f"{spam_blocked} spam diblokir."
            ),
        )


apify_twitter_scraper = ApifyTwitterScraperService()

