"""
💬 WHATSAPP 2-WAY BOT SERVICE (BAILEYS BRIDGE INTEGRATION) — CCH POS INDONESIA
==============================================================================
Pasangan 2-Arah sejajar dengan TelegramService (@cch_posind_ai_bot):
  - Inbound 2-Arah: Customer WA -> CCH-WA-BRIDGE (Baileys :8085) -> CCH-AI-ENGINE (:8000)
    -> Ekstraksi Resi & Sentimen -> 4-Tabel ACID CRUD MariaDB (Sumber_Pengaduan = 14 'WhatsApp',
    Nomor_HP_Pelanggan = 'WA:<628xxx>') -> Balasan 2-Arah empatik langsung ke WA pelanggan!
  - Outbound Realtime (<1 detik): Petugas CS update status di Web CCH -> CCH-BE (:8081)
    -> HMAC Webhook -> CCH-AI-ENGINE -> CCH-WA-BRIDGE (:8085/api/send) -> WA Pelanggan!
"""

import asyncio
import datetime
import logging
import re
from typing import Any, Dict, Optional, Set
import httpx

from app.core.config import settings
from app.domain.models import (
    SocialIngestRequest,
    VirtualCSChatRequest,
    WhatsAppIncomingRequest,
    WhatsAppIncomingResponse,
)
from app.services.cch_backend_client import backend_client
from app.services.pos_extractor import pos_extractor
from app.services.social_listener import social_listener
from app.services.virtual_cs_agent import VirtualCSAgent

logger = logging.getLogger("cch_ai_engine.whatsapp_service")

GREETING_WORDS = {
    "halo", "hallo", "hai", "hi", "hello", "pagi", "siang", "sore", "malam",
    "assalamualaikum", "p", "permisi", "menu", "/start", "help", "bantuan", "info",
}

COMPLAINT_HINTS = (
    "belum sampai", "belum tiba", "telat", "terlambat", "hilang", "rusak", "pecah",
    "basah", "penyok", "komplain", "keluhan", "kendala", "tertahan", "nyangkut",
    "salah alamat", "salah antar", "kurir", "paket", "kiriman", "resi", "lapor", "bap",
)


def normalize_wa_phone(raw_phone: str) -> str:
    """Normalizes Indonesian WhatsApp numbers / JIDs (e.g. 6281234@s.whatsapp.net -> 6281234)."""
    clean = str(raw_phone or "").strip()
    if "@" in clean:
        clean = clean.split("@", 1)[0]
    if ":" in clean:
        # Handle WA:628xxx or device suffix 628xxx:12
        if clean.upper().startswith("WA:"):
            clean = clean[3:]
        elif ":" in clean:
            clean = clean.split(":", 1)[0]
    digits = re.sub(r"\D+", "", clean)
    if digits.startswith("0"):
        digits = "62" + digits[1:]
    return digits


class WhatsAppService:
    """
    Layanan WhatsApp 2-Arah terintegrasi dengan CCH-WA-BRIDGE (Node.js Baileys).
    """

    def __init__(self):
        self.bridge_url = settings.WA_BRIDGE_URL.rstrip("/")
        self.bridge_secret = settings.WA_BRIDGE_SECRET
        self.enabled = settings.WA_BRIDGE_ENABLED
        self._processed_ids: Set[str] = set()
        self._stats: Dict[str, Any] = {
            "total_inbound": 0,
            "total_tickets_created": 0,
            "total_outbound_sent": 0,
            "last_inbound_at": None,
            "last_outbound_at": None,
        }

    async def get_bridge_status(self) -> Dict[str, Any]:
        """Memeriksa kesehatan & status koneksi QR/Baileys pada CCH-WA-BRIDGE (:8085)."""
        bridge_info: Dict[str, Any] = {
            "reachable": False,
            "connected": False,
            "connection_state": "offline",
            "qr_available": False,
            "phone_number": None,
        }
        try:
            async with httpx.AsyncClient(timeout=4.0) as client:
                resp = await client.get(f"{self.bridge_url}/health")
                if resp.status_code == 200:
                    data = resp.json()
                    bridge_info = {
                        "reachable": True,
                        "connected": bool(data.get("connected")),
                        "connection_state": data.get("connection_state", "unknown"),
                        "qr_available": bool(data.get("qr_available")),
                        "phone_number": data.get("phone_number"),
                    }
        except Exception as exc:
            bridge_info["error"] = str(exc)

        return {
            "service": "WhatsApp 2-Way AI Bot (Baileys Bridge)",
            "channel": "whatsapp",
            "source_id": 14,
            "source_name": "WhatsApp (cch_sumber_pengaduan #14)",
            "bridge_url": self.bridge_url,
            "enabled": self.enabled,
            "bridge": bridge_info,
            "stats": dict(self._stats),
        }

    async def send_notification(self, phone: str, text: str) -> Dict[str, Any]:
        """Mengirim pesan keluar (outbound / realtime status update) ke nomor WA pelanggan via Baileys."""
        clean_phone = normalize_wa_phone(phone)
        if not clean_phone:
            raise ValueError("Nomor WhatsApp tujuan tidak valid.")

        headers = {
            "Content-Type": "application/json",
            "X-WA-Bridge-Secret": self.bridge_secret,
        }
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(
                f"{self.bridge_url}/api/send",
                json={"phone": clean_phone, "message": text},
                headers=headers,
            )
            if resp.status_code >= 400:
                raise RuntimeError(f"CCH-WA-BRIDGE HTTP {resp.status_code}: {resp.text[:200]}")
            result = resp.json()

        self._stats["total_outbound_sent"] += 1
        self._stats["last_outbound_at"] = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        return result

    async def handle_incoming_message(self, req: WhatsAppIncomingRequest) -> WhatsAppIncomingResponse:
        """
        Memproses pesan masuk 2-arah dari WhatsApp pelanggan:
        1. Deduplikasi message_id & normalisasi nomor WA (format WA:<628xxxx>).
        2. Filter spam.
        3. Cek sapaan/menu atau perintah cek resi.
        4. Bila terdapat nomor resi atau keluhan kiriman -> jalankan 4-tabel CRUD MariaDB
           (Sumber_Pengaduan = 14 'WhatsApp', Nomor_HP_Pelanggan = 'WA:<628xxxx>').
        5. Kembalikan balasan 2-arah yang hangat & mencantumkan No. Tiket resmi CCH!
        """
        clean_phone = normalize_wa_phone(req.phone)
        if not clean_phone:
            return WhatsAppIncomingResponse(
                status="error",
                phone="",
                contact_tag="",
                reply="Maaf, nomor WhatsApp tidak valid.",
                action_taken="INVALID_PHONE",
            )

        if req.message_id:
            if req.message_id in self._processed_ids:
                return WhatsAppIncomingResponse(
                    status="ignored",
                    phone=clean_phone,
                    contact_tag=f"WA:{clean_phone}",
                    reply="",
                    action_taken="DUPLICATE_MESSAGE_IGNORED",
                )
            self._processed_ids.add(req.message_id)
            if len(self._processed_ids) > 1000:
                self._processed_ids.clear()

        self._stats["total_inbound"] += 1
        self._stats["last_inbound_at"] = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        text = (req.message or "").strip()
        sender_name = (req.sender_name or f"Pelanggan WA {clean_phone[-4:]}").strip()[:100]
        contact_tag = f"WA:{clean_phone}"
        lower = text.lower()

        # 1. Anti-Spam
        if social_listener.is_spam(text):
            return WhatsAppIncomingResponse(
                status="ignored",
                phone=clean_phone,
                contact_tag=contact_tag,
                reply="Pesan Anda tidak dapat diproses oleh sistem layanan pelanggan resmi PT Pos Indonesia.",
                action_taken="SPAM_BLOCKED",
                is_spam=True,
            )

        # 2. Sapaan / Menu Bantuan Resmi Pos Indonesia
        if lower in GREETING_WORDS or len(lower) <= 3:
            welcome_reply = (
                f"Halo Kak *{sender_name}*! 👋📮\n"
                f"Selamat datang di *CS Virtual WhatsApp 24 Jam PT Pos Indonesia (Persero)*.\n\n"
                f"Saya dapat membantu Kakak secara langsung untuk:\n"
                f"1️⃣ *Lapor Keluhan Paket* — cukup kirim *Nomor Resi*, *Kota Tujuan*, dan *Kendala* (contoh: _Paket resi POS992381273ID tujuan Surabaya belum sampai 3 hari_).\n"
                f"2️⃣ *Cek Status Tiket/Resi* — ketik: `cek <Nomor Resi>`.\n\n"
                f"Begitu tiket diterbitkan, Kakak otomatis menerima *notifikasi progres real-time* langsung di WhatsApp ini! ✨"
            )
            return WhatsAppIncomingResponse(
                status="success",
                phone=clean_phone,
                contact_tag=contact_tag,
                reply=welcome_reply,
                action_taken="GREETING",
            )

        # Ekstraksi resi & deteksi maksud keluhan
        extracted_resi = pos_extractor.extract_shipment_number(text)

        # 3. Perintah khusus Cek Status Resi ("cek <resi>" atau "status <resi>")
        if (lower.startswith("cek ") or lower.startswith("status ") or lower.startswith("lacak ")) and extracted_resi:
            track = backend_client.track_shipment(extracted_resi)
            if track and track.get("found"):
                if track.get("type") == "gagal_xray":
                    reply = (
                        f"📦 *Hasil Pengecekan Resi `{extracted_resi}`:*\n"
                        f"Kiriman terdeteksi tertahan pemeriksaan X-Ray di *{track.get('airport', 'Bandara')}* "
                        f"(Isi: {track.get('detected_item', '-')}, Tindak lanjut: {track.get('status_action', '-')}).\n\n"
                        f"Jika Kakak ingin membuat laporan pengaduan resmi terkait kiriman ini, balas pesan ini dengan uraian kendalanya ya!"
                    )
                else:
                    reply = (
                        f"🎫 *Hasil Pengecekan Resi `{extracted_resi}`:*\n"
                        f"• *No. Tiket CCH:* `{track.get('ticket_id')}`\n"
                        f"• *Status Terkini:* `{track.get('status_code')}`\n"
                        f"• *Rute Kantor:* {track.get('origin_office')} ➔ {track.get('target_office')}\n"
                        f"• *Ringkasan:* {track.get('summary') or '-'}\n\n"
                        f"Tim Pos Indonesia terus memantau penanganan tiket Kakak. 🙏"
                    )
            else:
                reply = (
                    f"🔍 Resi `{extracted_resi}` belum memiliki tiket pengaduan aktif di sistem CCH.\n"
                    f"Jika paket mengalami kendala, balas pesan ini dengan format:\n"
                    f"_Keluhan resi {extracted_resi} tujuan <Kota>: <uraian masalah>_ agar kami langsung terbitkan tiket resmi!"
                )
            return WhatsAppIncomingResponse(
                status="success",
                phone=clean_phone,
                contact_tag=contact_tag,
                reply=reply,
                action_taken="TRACKING_CHECKED",
                shipment_number=extracted_resi,
            )

        # 4. Deteksi Keluhan / Ada Resi -> Jalankan 4-Tabel ACID CRUD MariaDB (Sumber #14 WhatsApp!)
        has_complaint_intent = bool(extracted_resi) or any(h in lower for h in COMPLAINT_HINTS)
        if has_complaint_intent and req.auto_create_ticket:
            ingest_req = SocialIngestRequest(
                platform="whatsapp",
                author_name=sender_name,
                author_handle=f"+{clean_phone}",
                content=text,
                permalink=f"whatsapp://send?phone={clean_phone}",
                author_phone=contact_tag,  # Stored as "WA:628xxxx" for realtime outbound status webhook!
                author_email=None,
                auto_create_ticket=True,
            )
            ingest_res = social_listener.ingest_post(ingest_req)
            ticket = ingest_res.ticket
            if ticket and ticket.ticket_id:
                self._stats["total_tickets_created"] += 1

            reply_text = ingest_res.de_escalation_reply
            if ticket and ticket.ticket_id and ticket.ticket_id not in reply_text:
                reply_text = (
                    f"Halo Kak *{sender_name}*! 📮\n"
                    f"{reply_text}\n\n"
                    f"🎫 *No. Tiket CCH:* `{ticket.ticket_id}`\n"
                    f"📦 *No. Resi:* `{ingest_res.extracted.shipment_number or '-'}`\n"
                    f"🏢 *Kantor Penanganan:* `{ticket.target_office_code or '-'}`\n"
                    f"⏱️ *Target SLA:* {ticket.sla_hours} Jam ({ticket.priority})\n\n"
                    f"Update status terbaru dari petugas akan otomatis dikirimkan ke WhatsApp ini secara real-time! ✨"
                )

            crud_fields = {
                "ID_Pengaduan": ticket.ticket_id if ticket else None,
                "Nama_Pelanggan": ingest_res.extracted.customer_name or sender_name,
                "Nomor_HP_Pelanggan": contact_tag,
                "Nomor_Kiriman": ingest_res.extracted.shipment_number,
                "Sumber_Pengaduan": 14,  # Official WhatsApp ID in cch_sumber_pengaduan
                "Jenis_Pengaduan": ingest_res.extracted.complaint_type_code or 1,
                "Jenis_Kiriman": ingest_res.extracted.shipping_service_code or "000",
                "Kantor_Tujuan": ticket.target_office_code if ticket else None,
                "Status_Akhir": ticket.status_code if ticket else None,
                "Ringkasan_Pengaduan": (ingest_res.extracted.summary or text)[:200],
            }

            return WhatsAppIncomingResponse(
                status="success",
                phone=clean_phone,
                contact_tag=contact_tag,
                reply=reply_text,
                action_taken="TICKET_CREATED" if ticket else "ANALYZED_NO_TICKET",
                shipment_number=ingest_res.extracted.shipment_number,
                ticket_id=ticket.ticket_id if ticket else None,
                source_id=14,
                crud_fields=crud_fields,
            )

        # 5. Percakapan Umum 2-Arah -> Delegasikan ke 3-Tier VirtualCSAgent LLM!
        try:
            chat_req = VirtualCSChatRequest(
                session_id=f"wa_{clean_phone}",
                message=text,
                customer_name=sender_name,
                customer_phone=contact_tag,
            )
            ai_res = await asyncio.wait_for(VirtualCSAgent.process_chat(chat_req), timeout=8.0)
            reply_text = ai_res.reply
            action = ai_res.action_taken or "CONVERSING"
        except Exception as exc:
            logger.warning(f"[WHATSAPP] VirtualCSAgent fallback for {clean_phone}: {exc}")
            reply_text = (
                f"Terima kasih telah menghubungi *Pos Indonesia*, Kak *{sender_name}*! 🙏\n"
                f"Agar kami bisa membantu pengecekan atau menerbitkan tiket pengaduan resmi, "
                f"mohon kirimkan *Nomor Resi*, *Kota Tujuan*, dan *uraian kendala* kiriman Kakak ya."
            )
            action = "COLLECTING_INFO"

        return WhatsAppIncomingResponse(
            status="success",
            phone=clean_phone,
            contact_tag=contact_tag,
            reply=reply_text,
            action_taken=action,
            shipment_number=extracted_resi,
        )


whatsapp_service = WhatsAppService()

