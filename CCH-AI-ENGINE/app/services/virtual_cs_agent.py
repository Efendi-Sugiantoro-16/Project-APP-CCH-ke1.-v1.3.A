import uuid
import logging
from typing import Optional, Dict, Any, List
from app.domain.models import (
    VirtualCSChatRequest,
    VirtualCSChatResponse,
    SentimentResult,
    ExtractedComplaint,
    TicketInfo
)
from app.services.sentiment_engine import SentimentEngine
from app.services.pos_extractor import PosExtractor
from app.services.cch_backend_client import backend_client
from app.services.llm_client import llm_client
from app.core.prompts import CS_VIRTUAL_SYSTEM_PROMPT

logger = logging.getLogger("cch_ai_engine.virtual_cs")

# In-memory session context cache
SESSIONS: Dict[str, Dict[str, Any]] = {}


class VirtualCSAgent:
    """
    Virtual Customer Service Officer Pos Indonesia (True Agentic AI).
    Menggabungkan:
    1. Perception: Analisis sentimen bahasa Indonesia & ekstraksi entitas resi/kantor.
    2. Tool Execution: Pengecekan basis data CCH & Gagal X-Ray secara real-time,
       serta penerbitan tiket resmi (Status 101) secara otonom ke MariaDB.
    3. Cognitive LLM Synthesis: Menyusun jawaban dinamis, hidup, dan empatik
       menggunakan Live Google Gemini (Utama -> Cadangan 1) berlandaskan fakta database.
    """

    @classmethod
    async def _synthesize_agentic_reply(
        cls,
        session_history: List[Dict[str, str]],
        user_text: str,
        action_taken: str,
        sentiment: SentimentResult,
        extracted: ExtractedComplaint,
        tool_facts: str
    ) -> str:
        """
        Meminta Live LLM AI merangkai jawaban natural & dinamis berlandaskan fakta eksekusi tool MariaDB.
        Pastikan nomor tiket/resi yang ada di tool_facts tetap dicantumkan secara akurat.
        
        🔥 FIX #1 (Solution #1): Removed hardcoded 'fallback_reply' parameter.
        LLM now has FULL CREATIVE FREEDOM to generate natural, dynamic responses.
        """
        agentic_instruction = (
            f"{CS_VIRTUAL_SYSTEM_PROMPT}\n\n"
            f"=== FAKTA HASIL EKSEKUSI TOOL DATABASE CCH (WAJIB DISAMPAIKAN AKURAT) ===\n"
            f"- Aksi Agentic yang Dieksekusi: {action_taken}\n"
            f"- Emosi/Sentimen Pelanggan: {sentiment.sentiment} (Urgensi: {sentiment.urgency_level})\n"
            f"- Panduan Nada Bicara: {sentiment.recommended_tone}\n"
            f"- Detail Fakta Database:\n{tool_facts}\n\n"
            f"INSTRUKSI PENTING:\n"
            f"1. Ciptakan jawaban yang HIDUP, LUWES, EMPATIK, dan NATURAL seperti CS manusia berpengalaman (JANGAN kaku/robotic!).\n"
            f"2. Variasikan gaya bahasa sesuai konteks: gunakan emoji bila cocok, sesuaikan tone dengan emosi pelanggan.\n"
            f"3. WAJIB menyertakan informasi faktual database (Nomor Resi, Nomor Tiket CCH, Status, Kantor Tujuan, SLA) dengan format yang jelas.\n"
            f"4. Jangan selalu pakai bullet points - variasikan format sesuai situasi (paragraf, list, kombinasi).\n"
            f"5. Respons harus terasa personal dan engaging, bukan template copy-paste.\n"
            f"6. Bahasa Indonesia yang hangat, profesional tapi tidak kaku."
        )
        
        # 🔥 FIX #2 (Solution #2): Increased context window from 6 to 15 messages
        # This allows AI to remember more conversation history for better coherence
        history_msgs = list(session_history[-15:]) + [{"role": "user", "content": user_text}]
        
        llm_reply = await llm_client.generate_response(
            system_prompt=agentic_instruction,
            messages=history_msgs,
            temperature=0.65,  # 🔥 Increased from 0.45 to 0.65 for more creativity
            max_tokens=600     # 🔥 Increased from 500 to 600 for more detailed responses
        )
        
        # Fallback only for critical LLM failures (empty/too short)
        if not llm_reply or len(llm_reply.strip()) < 20:
            return (
                "Mohon maaf, sistem kami sedang mengalami kendala teknis sementara. "
                "Tim kami akan segera menghubungi Anda. Terima kasih atas kesabaran Anda. 🙏"
            )
        
        return llm_reply

    @classmethod
    async def process_chat(cls, req: VirtualCSChatRequest) -> VirtualCSChatResponse:
        session_id = req.session_id or f"sess_{uuid.uuid4().hex[:12]}"

        # Ambil atau inisialisasi state sesi
        if session_id not in SESSIONS:
            SESSIONS[session_id] = {
                "history": [],
                "extracted": ExtractedComplaint(),
                "created_ticket": None
            }
        session_state = SESSIONS[session_id]

        text = req.message.strip()

        # 1. Analisis Sentimen & Urgensi Real-time
        sentiment: SentimentResult = SentimentEngine.analyze(text)

        # 2. Ekstraksi Entitas Pos (Nomor Resi, Kontak, Jenis Aduan)
        extracted: ExtractedComplaint = PosExtractor.extract_all(
            text=text,
            customer_name=req.customer_name,
            customer_phone=req.customer_phone
        )

        # Gabungkan data resi dari sesi sebelumnya jika pesan saat ini tidak menyebutkan resi lagi
        if not extracted.shipment_number and session_state["extracted"].shipment_number:
            extracted.shipment_number = session_state["extracted"].shipment_number

        session_state["extracted"] = extracted

        # 3. Decision Loop & Tool Execution (Agentic Reasoning)
        action_taken = "CONVERSING"
        ticket_info: Optional[TicketInfo] = session_state.get("created_ticket")
        tracking_data: Optional[Dict[str, Any]] = None

        # Cek apakah ada nomor resi untuk di-track di MariaDB
        if extracted.shipment_number:
            tracking_data = backend_client.track_shipment(extracted.shipment_number)

        fallback_reply = ""
        tool_facts = ""

        # Kondisi 1: Kiriman terdeteksi di Gagal X-Ray Bandara
        if tracking_data and tracking_data.get("type") == "gagal_xray":
            action_taken = "TRACKING_CHECKED_XRAY"
            airport = tracking_data.get("airport", "Bandara")
            item = tracking_data.get("detected_item", "Kiriman Khusus")

            if not ticket_info and (sentiment.urgency_level in ["P1_KRITIS", "P2_TINGGI"] or len(text) > 25):
                ticket_info = backend_client.create_autonomous_ticket(extracted, sentiment)
                session_state["created_ticket"] = ticket_info
                action_taken = "TICKET_CREATED_XRAY"

            # 🔥 FIX #1: Removed hardcoded fallback_reply - LLM will generate naturally
            tool_facts = (
                f"Resi {extracted.shipment_number} terdeteksi di tabel Kiriman Gagal X-Ray Bandara {airport} karena berisi '{item}'. "
                f"Paket dialihkan ke jalur darat/laut demi keselamatan penerbangan. "
                + (
                    f"Tiket resmi CCH baru telah diterbitkan otomatis dengan Nomor Tiket: {ticket_info.ticket_id}, "
                    f"Status: 101 - ENTRI, Kantor Tujuan: {ticket_info.target_office_code} - {ticket_info.target_office_name}, "
                    f"Target SLA: {ticket_info.sla_hours} Jam."
                    if ticket_info else "Belum diterbitkan tiket baru."
                )
            )

        # Kondisi 2: Resi ditemukan dan sudah memiliki pengaduan aktif
        elif tracking_data and tracking_data.get("type") == "existing_complaint":
            action_taken = "EXISTING_TICKET_FOUND"
            exist_id = tracking_data.get("ticket_id")
            st_code = tracking_data.get("status_code")
            target_off = tracking_data.get("target_office")
            
            # 🔥 FIX #1: Removed hardcoded fallback_reply - LLM will generate naturally
            tool_facts = (
                f"Resi {extracted.shipment_number} SUDAH memiliki tiket pengaduan AKTIF di database CCH (Anti-Duplikat). "
                f"Nomor Tiket Aktif: {exist_id}, Status Saat Ini: {st_code}, Kantor Penanganan: {target_off}, "
                f"Ringkasan sebelumnya: {tracking_data.get('summary')}. "
                f"Beritahu pelanggan bahwa tiketnya sedang dikawal aktif tanpa perlu membuat tiket ganda. "
                f"Sentimen pelanggan: {sentiment.sentiment} - gunakan nada yang {sentiment.recommended_tone}."
            )

        # Kondisi 3: Pelanggan memberikan resi baru & keluhan lengkap ➔ Terbitkan Tiket Otomatis ke MariaDB!
        elif extracted.shipment_number and extracted.is_complete_for_ticket and not ticket_info:
            action_taken = "TICKET_CREATED_AUTOMATIC"
            ticket_info = backend_client.create_autonomous_ticket(extracted, sentiment)
            session_state["created_ticket"] = ticket_info

            # 🔥 FIX #1: Removed hardcoded fallback_reply - LLM will generate naturally
            tool_facts = (
                f"Agen AI BARU SAJA menerbitkan tiket resmi CCH ke MariaDB untuk resi {extracted.shipment_number}. "
                f"WAJIB cantumkan detail tiket ini kepada pelanggan dengan cara yang natural dan engaging:\n"
                f"- Nomor Tiket Resmi: {ticket_info.ticket_id}\n"
                f"- Kategori Aduan: {extracted.complaint_type_name}\n"
                f"- Status Awal: {ticket_info.status_name}\n"
                f"- Kantor Penanggung Jawab: {ticket_info.target_office_code} - {ticket_info.target_office_name}\n"
                f"- Prioritas & Target SLA: {ticket_info.priority} ({ticket_info.sla_hours} Jam Kerja)\n"
                f"- Sentimen pelanggan: {sentiment.sentiment} (Score: {sentiment.score}) - "
                f"{'Gunakan empati tinggi dan minta maaf dengan tulus' if sentiment.score <= -0.4 else 'Gunakan nada positif dan profesional'}"
            )

        # Kondisi 4: Resi pernah memiliki tiket namun sudah ditutup/selesai (109/199)
        elif tracking_data and tracking_data.get("type") == "closed_complaint":
            action_taken = "CLOSED_TICKET_FOUND"
            exist_id = tracking_data.get("ticket_id")
            st_code = tracking_data.get("status_code")
            target_off = tracking_data.get("target_office")
            
            # 🔥 FIX #1: Removed hardcoded fallback_reply - LLM will generate naturally
            tool_facts = (
                f"Resi {extracted.shipment_number} pernah memiliki tiket {exist_id} di kantor {target_off}, "
                f"namun statusnya sudah SELESAI ({st_code}). "
                f"Tanyakan dengan ramah apakah pelanggan membutuhkan pembukaan tiket tindak lanjut baru untuk resi tersebut. "
                f"Jangan terkesan menolak - tunjukkan kesediaan untuk membantu lebih lanjut."
            )

        # Kondisi 5: Pelanggan marah / P1 Kritis tapi belum menyertakan nomor resi
        elif sentiment.urgency_level == "P1_KRITIS" and not extracted.shipment_number:
            action_taken = "DEESCALATE_ASK_RESI"
            
            # 🔥 FIX #1: Removed hardcoded fallback_reply - LLM will generate naturally
            tool_facts = (
                "SITUASI DARURAT! Pelanggan sedang sangat marah/kecewa (P1_KRITIS), namun BELUM menyertakan Nomor Resi pengiriman. "
                "PRIORITAS UTAMA: Lakukan de-eskalasi dengan empati maksimal - tunjukkan bahwa kamu mendengarkan dan peduli. "
                "Minta maaf dengan tulus dan tenangkan pelanggan. "
                "Kemudian minta Nomor Resi Pos Indonesia dengan lembut (contoh: POS123456789ID atau P2408290039578) "
                "agar tiket darurat bisa langsung diterbitkan. Gunakan bahasa yang sangat manusiawi dan caring."
            )

        # Kondisi 6: Sapaan, pertanyaan layanan, atau konsultasi umum
        else:
            action_taken = "GREETING_INQUIRY"
            
            # 🔥 FIX #1: Removed hardcoded fallback_reply - LLM will generate naturally
            tool_facts = (
                "Pelanggan menyapa atau bertanya informasi umum seputar layanan Pos Indonesia / prosedur pengaduan. "
                "Belum ada nomor resi yang disebutkan. "
                "Jawab pertanyaan pelanggan secara cerdas, ramah, dan solutif dengan gaya yang friendly dan engaging. "
                "Ingatkan (tapi jangan memaksa) bahwa jika ingin melacak paket atau membuat tiket aduan otomatis, "
                "mereka bisa ketikkan Nomor Resi (contoh: P2408290039578 atau POS123456789ID) beserta keluhan yang dialami. "
                "Sesuaikan tone dengan konteks percakapan - bisa santai atau formal tergantung sapaan mereka."
            )

        # 4. Cognitive Synthesis via Live LLM (Full Creative Freedom! 🔥)
        reply = await cls._synthesize_agentic_reply(
            session_history=session_state["history"],
            user_text=text,
            action_taken=action_taken,
            sentiment=sentiment,
            extracted=extracted,
            tool_facts=tool_facts
        )

        # Pastikan jika tiket baru diterbitkan, nomor tiketnya tetap tercantum jelas
        if ticket_info and ticket_info.ticket_id and ticket_info.ticket_id not in reply:
            reply = f"{reply}\n\n🎫 **Nomor Tiket Resmi CCH:** `{ticket_info.ticket_id}` ({ticket_info.status_name} — Tujuan: `{ticket_info.target_office_code} {ticket_info.target_office_name}`)"

        # Simpan ke riwayat sesi
        session_state["history"].append({"role": "user", "content": text})
        session_state["history"].append({"role": "assistant", "content": reply})

        return VirtualCSChatResponse(
            session_id=session_id,
            reply=reply,
            sentiment=sentiment,
            extracted=extracted,
            action_taken=action_taken,
            ticket=ticket_info,
            ready_for_cs_handover=sentiment.urgency_level == "P1_KRITIS"
        )
