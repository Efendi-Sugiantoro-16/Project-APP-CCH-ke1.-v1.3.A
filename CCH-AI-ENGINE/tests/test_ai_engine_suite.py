from fastapi.testclient import TestClient

from app.main import create_app
from app.core.config import settings
from app.services.cch_backend_client import backend_client
from app.services.analytics_service import analytics_service
from app.services.core_service import core_service
from app.services.llm_client import llm_client
from app.services.pos_extractor import PosExtractor, pos_extractor
from app.services.sentiment_engine import SentimentEngine


client = TestClient(create_app())


def test_all_health_endpoints() -> None:
    """Memastikan seluruh endpoint health (/, /health, /healthz, /api/v1/health) mengembalikan HTTP 200 OK."""
    for path in ["/", "/health", "/healthz", "/api/v1/health"]:
        resp = client.get(path)
        assert resp.status_code == 200, f"Endpoint {path} failed with {resp.status_code}"
        assert resp.json() == {"service": "cch-ai-engine", "status": "ok"}


def test_db_config_uses_env_settings() -> None:
    """Memastikan seluruh service database membaca konfigurasi dari settings (.env), bukan hardcoded."""
    for svc in (backend_client, analytics_service, core_service):
        assert svc.db_config["host"] == settings.DB_HOST
        assert svc.db_config["port"] == settings.DB_PORT
        assert svc.db_config["user"] == settings.DB_USER
        assert svc.db_config["database"] == settings.DB_NAME


def test_gemini_active_and_cadangan_1_cascade() -> None:
    """Memastikan Arsitektur 3-Tier AI (Tier 1 Gemini Utama + Cadangan 1 -> Tier 2 Mistral -> Tier 3 OpenAI/Fallback) aktif."""
    assert settings.PRIMARY_LLM_PROVIDER == "gemini"
    assert settings.GEMINI_MODEL == "gemini-3.5-flash-lite"
    assert bool(settings.GEMINI_API_KEY) is True
    assert bool(settings.GEMINI_BACKUP_API_KEY) is True
    assert settings.GEMINI_BACKUP_MODEL == "gemini-3.6-flash"
    assert bool(settings.MISTRAL_API_KEY) is True

    candidates = llm_client._get_gemini_candidates()
    assert len(candidates) >= 4
    assert candidates[0][1] == "gemini-3.5-flash-lite"
    assert candidates[0][2] == "TIER1A_PRIMARY_GEMINI"

    provider_order = llm_client._build_providers_order()
    assert provider_order[:3] == ["gemini", "mistral", "openai"]

    llm_status_resp = client.get("/api/v1/virtual-cs/llm-status")
    assert llm_status_resp.status_code == 200
    assert llm_status_resp.json()["architecture"] == "3-TIER_MUTUAL_FAILOVER"


def test_pos_extractor_and_sentiment_engine() -> None:
    """Memastikan ekstraksi resi, kantor, dan analisis sentimen P1/P2/P3 berjalan akurat."""
    text = "Darurat obat rumah sakit saya resi POS992381273ID dari Bandung ke Surabaya belum sampai, saya sangat kecewa!"
    ext = pos_extractor.extract(text)
    assert ext.shipment_number == "POS992381273ID"
    assert ext.source_office_hint and "40000" in ext.source_office_hint
    assert ext.destination_office_hint and "60000" in ext.destination_office_hint

    sent = SentimentEngine.analyze(text)
    assert sent.urgency_level == "P1_KRITIS"
    assert sent.is_emergency is True


def test_virtual_cs_analyze_and_copilot_endpoints() -> None:
    """Memastikan endpoint /analyze, /copilot/classify, dan /copilot/suggest-response berfungsi 100%."""
    analyze_resp = client.post(
        "/api/v1/virtual-cs/analyze",
        json={"text": "Paket pecah dan rusak resi P2408290039578 tujuan Kediri"}
    )
    assert analyze_resp.status_code == 200
    data = analyze_resp.json()
    assert data["extracted"]["shipment_number"] == "P2408290039578"
    assert data["extracted"]["complaint_type_code"] == 2

    classify_resp = client.post(
        "/api/v1/virtual-cs/copilot/classify",
        json={"text": "Kiriman tertahan gagal x-ray baterai di bandara Soekarno Hatta resi EE123456789ID"}
    )
    assert classify_resp.status_code == 200
    assert classify_resp.json()["complaint_type_code"] == 12

    suggest_resp = client.post(
        "/api/v1/virtual-cs/copilot/suggest-response",
        json={
            "target_status": "102",
            "shipment_number": "POS123456789ID",
            "customer_name": "Budi Santoso",
            "office_name": "KCU Bandung",
            "summary": "Keterlambatan paket"
        }
    )
    assert suggest_resp.status_code == 200
    assert "Budi Santoso" in suggest_resp.json()["suggested_response"]


def test_virtual_cs_chat_contextual_and_deescalation() -> None:
    """Memastikan Virtual CS Agent menjawab pertanyaan umum via NLU/LLM dan de-eskalasi P1 tanpa resi."""
    chat_info = client.post(
        "/api/v1/virtual-cs/chat",
        json={"message": "Halo Posy, kalau paket saya rusak bagaimana prosedur klaimnya?"}
    )
    assert chat_info.status_code == 200
    assert chat_info.json()["action_taken"] == "GREETING_INQUIRY"
    assert len(chat_info.json()["reply"]) > 20

    chat_angry = client.post(
        "/api/v1/virtual-cs/chat",
        json={"message": "Saya mau lapor polisi dan viralkan sekarang juga karena obat darurat saya belum sampai!"}
    )
    assert chat_angry.status_code == 200
    assert chat_angry.json()["action_taken"] == "DEESCALATE_ASK_RESI"
    assert chat_angry.json()["ready_for_cs_handover"] is True


def test_social_monitor_and_spam_filter() -> None:
    """Memastikan endpoint feed medsos, filter spam, dan agent status berjalan normal."""
    feed_resp = client.get("/api/v1/social/feed?limit=5")
    assert feed_resp.status_code == 200
    assert "items" in feed_resp.json()

    spam_resp = client.post(
        "/api/v1/social/ingest",
        json={
            "platform": "facebook",
            "author_name": "Spammer",
            "author_handle": "@spam",
            "content": "Promo slot gacor zeus maxwin hari ini dana kaget!",
            "auto_create_ticket": False
        }
    )
    assert spam_resp.status_code == 200
    assert spam_resp.json()["is_spam"] is True

    status_resp = client.get("/api/v1/social/agent/status")
    assert status_resp.status_code == 200
    assert "is_running" in status_resp.json()


def test_core_notifications_xray_route_link() -> None:
    """Memastikan link notifikasi Gagal X-Ray mengarah ke /workspace/xray-failures (bukan /workspace/gagal-xray)."""
    notif_resp = client.get("/api/v1/core/notifications")
    assert notif_resp.status_code == 200
    items = notif_resp.json().get("items", [])
    xray_items = [i for i in items if i.get("type") == "gagal_xray"]
    for item in xray_items:
        assert item["link"] == "/workspace/xray-failures"

