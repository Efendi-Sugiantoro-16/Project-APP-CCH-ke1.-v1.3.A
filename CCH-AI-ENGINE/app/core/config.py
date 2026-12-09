import os
import re
from pathlib import Path
from typing import Optional
from pydantic import BaseModel
from dotenv import load_dotenv

# Base paths
ai_engine_dir = Path(__file__).resolve().parent.parent.parent
root_dir = ai_engine_dir.parent.parent

# Detect environment: 'development', 'staging', or 'production'
active_env = os.getenv("ENVIRONMENT", "development").lower()

# Priority-based env loading:
# 1. Local CCH-AI-ENGINE/.env (Sumber utama yang diedit langsung oleh pengembang)
# 2. Environment-specific file (e.g. .env.development, .env.staging, .env.production)
# 3. Root workspace .env
candidate_paths = [
    ai_engine_dir / ".env",
    ai_engine_dir / f".env.{active_env}",
    root_dir / ".env",
    root_dir / f".env.{active_env}",
]

for env_path in candidate_paths:
    if env_path.exists():
        load_dotenv(env_path, override=False)


def _extract_commented_cadangan_gemini(env_file: Path) -> tuple[str, str]:
    """
    Membaca blok komentar '#Cadangan 1' di .env bila pengguna menaruh
    # GEMINI_API_KEY=... dan # GEMINI_MODEL=... sebagai cadangan.
    """
    if not env_file.exists():
        return "", ""
    try:
        text = env_file.read_text(encoding="utf-8", errors="ignore")
        key_match = re.search(r"#\s*Cadangan\s*1[\s\S]{0,200}?#\s*GEMINI_API_KEY\s*=\s*([^\s#]+)", text, re.IGNORECASE)
        model_match = re.search(r"#\s*Cadangan\s*1[\s\S]{0,250}?#\s*GEMINI_MODEL\s*=\s*([^\s#]+)", text, re.IGNORECASE)
        return (
            key_match.group(1).strip() if key_match else "",
            model_match.group(1).strip() if model_match else "",
        )
    except Exception:
        return "", ""


_cadangan_key, _cadangan_model = _extract_commented_cadangan_gemini(ai_engine_dir / ".env")


class Settings(BaseModel):
    # App General
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development").lower()
    APP_NAME: str = "CCH AI Engine (CS Virtual Omnichannel Agent)"
    APP_VERSION: str = "2.5.0"
    DEBUG: bool = os.getenv("DEBUG", "true").lower() in ("true", "1", "yes")
    PORT: int = int(os.getenv("PORT", "8000"))

    # Primary LLM Selection (gemini | openai | mistral | deepseek | ollama | rule_based)
    PRIMARY_LLM_PROVIDER: str = os.getenv("PRIMARY_LLM_PROVIDER", "gemini").lower()

    # Dynamic AI Model Names & Keys (NO HARDCODING!)
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", os.getenv("TIER1_OPENAI_API_KEY", ""))
    OPENAI_MODEL: str = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

    # Gemini Utama (Aktif digunakan saat ini)
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", os.getenv("TIER1_GEMINI_API_KEY", ""))
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

    # Gemini Cadangan 1 (Failover otomatis dari variabel atau blok komentar #Cadangan 1)
    GEMINI_BACKUP_API_KEY: str = os.getenv("GEMINI_BACKUP_API_KEY", _cadangan_key)
    GEMINI_BACKUP_MODEL: str = os.getenv("GEMINI_BACKUP_MODEL", _cadangan_model or "gemini-3.6-flash")

    MISTRAL_API_KEY: str = os.getenv("MISTRAL_API_KEY", "")
    MISTRAL_MODEL: str = os.getenv("MISTRAL_MODEL", "mistral-small-latest")

    DEEPSEEK_API_KEY: str = os.getenv("DEEPSEEK_API_KEY", "")
    DEEPSEEK_MODEL: str = os.getenv("DEEPSEEK_MODEL", "deepseek-chat")

    LOCAL_OLLAMA_URL: str = os.getenv("LOCAL_OLLAMA_URL", "http://localhost:11434/v1")
    LOCAL_OLLAMA_MODEL: str = os.getenv("LOCAL_OLLAMA_MODEL", "qwen2.5:7b")

    # Legacy / Router Support
    NINE_ROUTER_API_KEY: str = os.getenv("9ROUTER_API_KEY", "")
    NINE_ROUTER_URL: str = os.getenv("9ROUTER_URL", "http://localhost:20128/v1")

    # MariaDB / MySQL CCH Database Connection
    DB_HOST: str = os.getenv("DB_HOST", "127.0.0.1")
    DB_PORT: int = int(os.getenv("DB_PORT", "3306"))
    DB_USER: str = os.getenv("DB_USER", "root")
    DB_PASSWORD: str = os.getenv("DB_PASSWORD", "")
    DB_NAME: str = os.getenv("DB_NAME", "cch")
    DB_POOL_SIZE: int = int(os.getenv("DB_POOL_SIZE", "5"))

    # CCH Backend API Connection
    CCH_BE_URL: str = os.getenv("CCH_BE_URL", "http://localhost:8081")
    SERVICE_TOKEN: str = os.getenv("AI_SERVICE_TOKEN", "cch-ai-virtual-cs-secret-key-2026")
    
    # 🚀 Webhook System (Realtime Notifications)
    WEBHOOK_SECRET: str = os.getenv("WEBHOOK_SECRET", "cch-webhook-secret-key-2026-ultra-secure-random-string")
    WEBHOOK_ENABLED: bool = os.getenv("WEBHOOK_ENABLED", "true").lower() in ("true", "1", "yes")

    # Autonomous Agentic Scraper & Intake Worker
    AGENTIC_AUTO_POLL_ENABLED: bool = os.getenv("AGENTIC_AUTO_POLL_ENABLED", "true").lower() in ("true", "1", "yes")
    AGENTIC_POLL_INTERVAL_SECONDS: int = int(os.getenv("AGENTIC_POLL_INTERVAL_SECONDS", "60"))
    AGENTIC_AUTO_CREATE_TICKET: bool = os.getenv("AGENTIC_AUTO_CREATE_TICKET", "true").lower() in ("true", "1", "yes")
    AGENTIC_AUTO_REPLY: bool = os.getenv("AGENTIC_AUTO_REPLY", "true").lower() in ("true", "1", "yes")
    AGENTIC_DRY_RUN: bool = os.getenv("AGENTIC_DRY_RUN", "false").lower() in ("true", "1", "yes")
    AGENTIC_MIN_URGENCY_TO_TICKET: str = os.getenv("AGENTIC_MIN_URGENCY_TO_TICKET", "P2_TINGGI")

    # Medsos Webhook & Scraper Credentials
    TELEGRAM_BOT_TOKEN: str = os.getenv("TELEGRAM_BOT_TOKEN", "")
    TELEGRAM_BOT_USERNAME: str = os.getenv("TELEGRAM_BOT_USERNAME", "cch_posind_ai_bot")
    TELEGRAM_POLL_ENABLED: bool = os.getenv("TELEGRAM_POLL_ENABLED", "true").lower() in ("true", "1", "yes")
    TELEGRAM_POLL_INTERVAL: int = int(os.getenv("TELEGRAM_POLL_INTERVAL", "2"))
    TELEGRAM_WEBHOOK_URL: str = os.getenv("TELEGRAM_WEBHOOK_URL", "")

    META_APP_ID: str = os.getenv("META_APP_ID", "")
    META_APP_SECRET: str = os.getenv("META_APP_SECRET", "")
    META_ACCESS_TOKEN: str = os.getenv("META_ACCESS_TOKEN", "")
    META_VERIFY_TOKEN: str = os.getenv("META_VERIFY_TOKEN", "cch_posind_meta_verify_token_2026")

    TWITTER_BEARER_TOKEN: str = os.getenv("TWITTER_BEARER_TOKEN", "")
    TWITTER_API_KEY: str = os.getenv("TWITTER_API_KEY", "")
    TWITTER_API_SECRET: str = os.getenv("TWITTER_API_SECRET", "")
    TWITTER_BOT_TOKEN: str = os.getenv("TWITTER_BOT_TOKEN", "")
    TWITTER_BOT_USER_ID: str = os.getenv("TWITTER_BOT_USER_ID", "")
    TWITTER_MONITORING_ENABLED: bool = os.getenv("TWITTER_MONITORING_ENABLED", "false").lower() in ("true", "1", "yes")
    TWITTER_AUTO_REPLY_ENABLED: bool = os.getenv("TWITTER_AUTO_REPLY_ENABLED", "false").lower() in ("true", "1", "yes")
    TWITTER_USE_FILTERED_STREAM: bool = os.getenv("TWITTER_USE_FILTERED_STREAM", "true").lower() in ("true", "1", "yes")
    TWITTER_FALLBACK_TO_SEARCH: bool = os.getenv("TWITTER_FALLBACK_TO_SEARCH", "true").lower() in ("true", "1", "yes")
    TWITTER_SEARCH_INTERVAL_SECONDS: int = int(os.getenv("TWITTER_SEARCH_INTERVAL_SECONDS", "60"))
    TWITTER_KEYWORDS: str = os.getenv("TWITTER_KEYWORDS", "kiriman hilang,paket telat,resi,komplain")
    TWITTER_MENTIONS: str = os.getenv("TWITTER_MENTIONS", "@PosIndonesia,@PosAja")

    # 🕷️ Apify 1-Way Social Media Scraping (TBH Task #1 & #2 — Tanpa Komunikasi 2 Arah)
    APIFY_API_TOKEN: str = os.getenv("APIFY_API_TOKEN", "")
    APIFY_TWITTER_ACTOR_ID: str = os.getenv("APIFY_TWITTER_ACTOR_ID", "apidojo/tweet-scraper")
    APIFY_DEFAULT_QUERY: str = os.getenv(
        "APIFY_DEFAULT_QUERY",
        "(@PosIndonesia OR #PosIndonesia OR \"Pos Indonesia\") (paket OR resi OR kiriman OR komplain) lang:id"
    )
    APIFY_MAX_ITEMS: int = int(os.getenv("APIFY_MAX_ITEMS", "5"))

    # 💬 WhatsApp 2-Way Bot Bridge via Baileys (Sprint C — Duet Maut dengan Telegram!)
    WA_BRIDGE_URL: str = os.getenv("WA_BRIDGE_URL", "http://127.0.0.1:8085")
    WA_BRIDGE_SECRET: str = os.getenv("WA_BRIDGE_SECRET", os.getenv("WEBHOOK_SECRET", "cch-wa-bridge-secret-2026"))
    WA_BRIDGE_ENABLED: bool = os.getenv("WA_BRIDGE_ENABLED", "true").lower() in ("true", "1", "yes")


settings = Settings()
