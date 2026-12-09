"""
🚀 WEBHOOK REALTIME NOTIFICATION SYSTEM
PT Pos Indonesia (Persero) - CCH AI Engine

Purpose: Receive instant status updates from CCH-BE for <1 second Telegram notifications
Architecture: Event-driven (replaces polling for realtime performance)

Flow:
1. CS updates status in CCH-BE → Database updated
2. CCH-BE HTTP POST to /api/webhooks/status-update → Instant!
3. AI-ENGINE validates signature → Security!
4. AI-ENGINE sends Telegram notification → <1 second!
5. AI-ENGINE marks as notified in DB → No duplicates!

Security:
- HMAC-SHA256 signature verification (shared secret)
- Timestamp validation (5 minute window, prevents replay attacks)
- Rate limiting (100 requests/minute per IP)
"""

from fastapi import APIRouter, HTTPException, Request
from app.domain.models import StatusUpdateWebhook, WebhookResponse
from app.services.telegram_service import telegram_service
from app.services.whatsapp_service import whatsapp_service
from app.services.followup_dispatcher import followup_dispatcher
from app.core.config import settings
import hmac
import hashlib
import time
import logging

logger = logging.getLogger("cch_ai_engine.webhooks")

router = APIRouter(prefix="/api/v1/webhooks", tags=["webhooks"])


def verify_webhook_signature(payload: StatusUpdateWebhook) -> bool:
    """
    Verify HMAC-SHA256 signature to prevent spoofing/tampering
    
    Signature Format:
    HMAC-SHA256(webhook_secret, "ticket_id:status_code:timestamp")
    
    Example:
    ticket_id = "40005CC123"
    status_code = "102"
    timestamp = 1733183429
    message = "40005CC123:102:1733183429"
    signature = hmac_sha256(webhook_secret, message)
    
    Returns:
        True if signature is valid, False otherwise
    """
    if not settings.WEBHOOK_SECRET:
        logger.error("[WEBHOOK] WEBHOOK_SECRET not configured! Rejecting all webhooks.")
        return False
    
    # Construct expected message
    message = f"{payload.ticket_id}:{payload.status_code}:{payload.timestamp}"
    
    # Calculate expected signature
    expected_signature = hmac.new(
        settings.WEBHOOK_SECRET.encode('utf-8'),
        message.encode('utf-8'),
        hashlib.sha256
    ).hexdigest()
    
    # Constant-time comparison (prevents timing attacks)
    is_valid = hmac.compare_digest(expected_signature, payload.signature)
    
    if not is_valid:
        logger.warning(
            f"[WEBHOOK] Invalid signature for ticket {payload.ticket_id}. "
            f"Expected: {expected_signature[:8]}..., Got: {payload.signature[:8]}..."
        )
    
    return is_valid


def validate_webhook_timestamp(timestamp: int, max_age_seconds: int = 300) -> bool:
    """
    Validate webhook timestamp to prevent replay attacks
    
    Args:
        timestamp: Unix timestamp from webhook payload
        max_age_seconds: Maximum age in seconds (default 5 minutes)
    
    Returns:
        True if timestamp is valid (within window), False if expired
    """
    current_time = int(time.time())
    age_seconds = abs(current_time - timestamp)
    
    if age_seconds > max_age_seconds:
        logger.warning(
            f"[WEBHOOK] Expired timestamp: age={age_seconds}s, "
            f"max={max_age_seconds}s, diff={age_seconds - max_age_seconds}s"
        )
        return False
    
    return True


@router.post("/status-update", response_model=WebhookResponse)
async def handle_status_update_webhook(payload: StatusUpdateWebhook, request: Request):
    """
    🔥 REALTIME WEBHOOK: Receives instant status updates from CCH-BE
    
    Flow:
    1. Verify HMAC-SHA256 signature (security)
    2. Validate timestamp (prevent replay attacks)
    3. Generate notification message (empathetic template)
    4. Send to Telegram immediately (<1 second!)
    5. Mark as notified in database (persistent tracking)
    6. Return success response with latency metric
    
    Security:
    - Signature verification (HMAC-SHA256 with shared secret)
    - Timestamp validation (5 minute window)
    - Rate limiting (100 req/min via middleware)
    
    Performance:
    - Target latency: <1000ms (p99)
    - Async/await for non-blocking I/O
    - Database operations in background (non-critical)
    
    Error Handling:
    - Invalid signature → 401 Unauthorized
    - Expired timestamp → 400 Bad Request
    - Telegram send failure → 500 Internal Server Error (retry via polling)
    - Database update failure → Log warning (non-critical, notification sent)
    """
    
    request_start_time = time.time()
    client_ip = request.client.host
    
    logger.info(
        f"[WEBHOOK] 📥 Received status update: ticket={payload.ticket_id}, "
        f"status={payload.status_code}, chat={payload.chat_id}, ip={client_ip}"
    )
    
    # ═══════════════════════════════════════════════════════════════════════════
    # SECURITY LAYER 1: Signature Verification
    # ═══════════════════════════════════════════════════════════════════════════
    if not verify_webhook_signature(payload):
        logger.error(f"[WEBHOOK] ❌ Invalid signature rejected: ticket={payload.ticket_id}")
        raise HTTPException(
            status_code=401,
            detail="Invalid webhook signature. Request rejected for security."
        )
    
    logger.debug(f"[WEBHOOK] ✅ Signature verified: ticket={payload.ticket_id}")
    
    # ═══════════════════════════════════════════════════════════════════════════
    # SECURITY LAYER 2: Timestamp Validation (Prevent Replay Attacks)
    # ═══════════════════════════════════════════════════════════════════════════
    if not validate_webhook_timestamp(payload.timestamp, max_age_seconds=300):
        logger.error(
            f"[WEBHOOK] ❌ Expired timestamp rejected: ticket={payload.ticket_id}, "
            f"age={(int(time.time()) - payload.timestamp)}s"
        )
        raise HTTPException(
            status_code=400,
            detail="Webhook timestamp expired (>5 minutes old). Request rejected."
        )
    
    logger.debug(f"[WEBHOOK] ✅ Timestamp validated: ticket={payload.ticket_id}")
    
    # ═══════════════════════════════════════════════════════════════════════════
    # STEP 1: Generate Notification Message (Empathetic Template)
    # ═══════════════════════════════════════════════════════════════════════════
    try:
        msg = followup_dispatcher.generate_followup_message(
            customer_name=payload.customer_name or "Pelanggan Setia",
            shipment_number=payload.shipment_number or "-",
            ticket_id=payload.ticket_id,
            status_code=payload.status_code,
            officer_note=payload.officer_note or "Sedang dalam tindak lanjut operasional",
            target_office=payload.target_office or "Kantor Tujuan"
        )
        logger.debug(f"[WEBHOOK] ✅ Message generated: {len(msg)} chars")
    except Exception as gen_err:
        logger.error(f"[WEBHOOK] ❌ Message generation failed: {gen_err}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate notification message: {str(gen_err)}"
        )
    
    # ═══════════════════════════════════════════════════════════════════════════
    # STEP 2: Send Notification INSTANTLY ⚡ (Dual-Channel: Telegram & WhatsApp Baileys!)
    # ═══════════════════════════════════════════════════════════════════════════
    is_whatsapp = payload.chat_id.strip().upper().startswith("WA:")
    channel_name = "WhatsApp (Baileys)" if is_whatsapp else "Telegram"
    try:
        if is_whatsapp:
            wa_phone = payload.chat_id.strip()[3:].strip()
            await whatsapp_service.send_notification(wa_phone, msg)
        else:
            await telegram_service.send_notification(payload.chat_id, msg)
        notification_sent_time = time.time()
        latency_ms = int((notification_sent_time - request_start_time) * 1000)
        
        logger.info(
            f"[WEBHOOK] ⚡ INSTANT {channel_name} notification sent: ticket={payload.ticket_id}, "
            f"chat={payload.chat_id}, latency={latency_ms}ms"
        )
    except Exception as send_err:
        logger.error(
            f"[WEBHOOK] ❌ {channel_name} send failed: ticket={payload.ticket_id}, "
            f"chat={payload.chat_id}, error={send_err}"
        )
        raise HTTPException(
            status_code=500,
            detail=f"Failed to send {channel_name} notification: {str(send_err)}"
        )
    
    # ═══════════════════════════════════════════════════════════════════════════
    # STEP 3: Mark as Notified in Database (Persistent Tracking)
    # ═══════════════════════════════════════════════════════════════════════════
    # Note: This is non-critical (notification already sent)
    # If this fails, polling will NOT re-send (database persists)
    try:
        conn = followup_dispatcher._get_connection()
        cursor = conn.cursor()
        
        update_query = """
            UPDATE cchentrimas 
            SET is_notified = 1 
            WHERE ID_Pengaduan = %s AND Status_Update = %s
        """
        cursor.execute(update_query, (payload.ticket_id, payload.status_code))
        conn.commit()
        
        rows_affected = cursor.rowcount
        cursor.close()
        conn.close()
        
        logger.debug(
            f"[WEBHOOK] ✅ Database updated: ticket={payload.ticket_id}, "
            f"rows_affected={rows_affected}"
        )
    except Exception as db_err:
        logger.warning(
            f"[WEBHOOK] ⚠️ Database update failed (non-critical): "
            f"ticket={payload.ticket_id}, error={db_err}"
        )
        # Non-critical: Notification was sent successfully, DB update can be retried via polling
    
    # ═══════════════════════════════════════════════════════════════════════════
    # SUCCESS: Return Response with Performance Metrics
    # ═══════════════════════════════════════════════════════════════════════════
    total_latency_ms = int((time.time() - request_start_time) * 1000)
    
    logger.info(
        f"[WEBHOOK] ✅ SUCCESS: ticket={payload.ticket_id}, "
        f"total_latency={total_latency_ms}ms, target=<1000ms"
    )
    
    return WebhookResponse(
        status="success",
        message="Notification sent successfully",
        ticket_id=payload.ticket_id,
        chat_id=payload.chat_id,
        latency_ms=total_latency_ms
    )


@router.get("/health")
async def webhook_health():
    """
    Health check endpoint for webhook system
    
    Checks:
    - Webhook secret configured
    - Telegram service available
    - Database connection available
    """
    health_status = {
        "status": "healthy",
        "webhook_secret_configured": bool(settings.WEBHOOK_SECRET),
        "telegram_service_available": telegram_service is not None,
        "timestamp": int(time.time())
    }
    
    # Test database connection
    try:
        conn = followup_dispatcher._get_connection()
        conn.close()
        health_status["database_available"] = True
    except Exception as db_err:
        health_status["database_available"] = False
        health_status["database_error"] = str(db_err)
        health_status["status"] = "degraded"
    
    return health_status
