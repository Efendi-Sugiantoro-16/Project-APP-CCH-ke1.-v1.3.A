import json
import re
import logging
from typing import Optional, Dict, Any
from app.domain.models import (
    CopilotClassifyResponse,
    CopilotSuggestionRequest,
    CopilotSuggestionResponse,
    SentimentResult,
    ExtractedComplaint
)
from app.services.sentiment_engine import SentimentEngine
from app.services.pos_extractor import PosExtractor
from app.services.llm_client import llm_client
from app.core.prompts import CS_COPILOT_SUGGESTION_PROMPT, CS_CLASSIFIER_PROMPT

logger = logging.getLogger("cch_ai_engine.copilot")


class CopilotService:
    """
    Layanan CS Virtual AI Copilot untuk Petugas Pos Indonesia (Powered by Live Gemini AI).
    Menyediakan:
    1. Auto-Klasifikasi Cerdas & Ekstraksi Entitas dari Teks Mentah + Analisis Kognitif Gemini.
    2. Generator Rekomendasi Draf Tanggapan Resmi & Catatan Investigasi Spesifik Berbasis Gemini AI.
    """

    @staticmethod
    def _extract_json_dict(raw_text: str) -> Optional[Dict[str, Any]]:
        if not raw_text:
            return None
        try:
            # Cari blok JSON {...}
            match = re.search(r"\{[\s\S]*\}", raw_text)
            if match:
                return json.loads(match.group(0))
        except Exception:
            pass
        return None

    @classmethod
    def classify(cls, text: str) -> CopilotClassifyResponse:
        sentiment: SentimentResult = SentimentEngine.analyze(text)
        extracted: ExtractedComplaint = PosExtractor.extract_all(text)

        urgency_note = (
            "Terdeteksi kata kunci darurat (obat/dokumen/ancaman)"
            if sentiment.is_emergency
            else f"Tingkat urgensi {sentiment.urgency_level} berdasarkan analisis sentimen ({sentiment.sentiment})."
        )
        summary = extracted.summary
        rationale = f"{sentiment.rationale} {urgency_note}".strip()

        # Perkaya ringkasan & alasan triase dengan Live Gemini AI
        prompt_msg = (
            f"Analisis teks keluhan pelanggan Pos Indonesia berikut dan kembalikan HANYA format JSON murni dengan key "
            f"'summary' (ringkasan padat 1 kalimat) dan 'rationale' (alasan penentuan prioritas & tindakan awal 1-2 kalimat):\n\n"
            f"Teks Keluhan: \"{text}\"\n"
            f"Fakta Terdeteksi: Resi={extracted.shipment_number}, Kategori={extracted.complaint_type_name}, Urgensi={sentiment.urgency_level}"
        )
        llm_out = llm_client.generate_response_sync(
            system_prompt=CS_CLASSIFIER_PROMPT,
            messages=[{"role": "user", "content": prompt_msg}],
            temperature=0.3,
            max_tokens=250
        )
        parsed = cls._extract_json_dict(llm_out or "")
        if parsed:
            if parsed.get("summary") and isinstance(parsed["summary"], str):
                summary = parsed["summary"].strip()[:180]
            if parsed.get("rationale") and isinstance(parsed["rationale"], str):
                rationale = parsed["rationale"].strip()
        elif llm_out and len(llm_out.strip()) > 20 and "{" not in llm_out:
            rationale = f"{llm_out.strip()} ({urgency_note})"

        return CopilotClassifyResponse(
            shipment_number=extracted.shipment_number,
            customer_name=extracted.customer_name if extracted.customer_name != "Pelanggan POS" else None,
            customer_phone=extracted.customer_phone if extracted.customer_phone != "-" else None,
            complaint_type_code=extracted.complaint_type_code,
            complaint_type_name=extracted.complaint_type_name,
            shipping_service_code=extracted.shipping_service_code,
            origin_office_hint=extracted.source_office_hint,
            destination_office_hint=extracted.destination_office_hint,
            summary=summary,
            urgency_level=sentiment.urgency_level,
            is_emergency=sentiment.is_emergency,
            sentiment=sentiment,
            rationale=rationale
        )

    @classmethod
    def generate_response_suggestion(cls, req: CopilotSuggestionRequest) -> CopilotSuggestionResponse:
        target_status = str(req.target_status or "102").strip()
        shipment = req.shipment_number or "kiriman terkait"
        cust_name = req.customer_name or "Bapak/Ibu"
        office = req.office_name or "Kantor Pos Cabang"
        summary = req.summary or "keluhan kiriman"

        # 1. Baseline fallback sesuai target status
        if target_status == "102":
            suggested_response = (
                f"Yth. {cust_name}, pengaduan Anda mengenai {summary} (Resi: {shipment}) telah diterima "
                f"dan teregistrasi secara resmi oleh tim penanganan {office}. "
                f"Saat ini investigasi fisik terhadap manifest antaran dan posisi kantong pos sedang berlangsung. "
                f"Kami berkomitmen memberikan pembaruan status dalam waktu maksimal 24 jam kerja."
            )
            internal_notes = (
                f"1. Lakukan pengecekan fisik manifest kantong masuk di bagian pengolahan/antaran {office}.\n"
                f"2. Hubungi kurir/petugas antaran yang bertugas pada wilayah alamat penerima.\n"
                f"3. Pastikan update status ke 103 atau 104 sebelum batas SLA terlampaui."
            )
            urgency_assessment = "P2_TINGGI"
            de_escalation_tip = "Tunjukkan respon cepat untuk menenangkan kecemasan awal pelanggan."
            recommended_action = "Mulai pelacakan manifest di SPP/Kantor Cabang."
        elif target_status == "103":
            suggested_response = (
                f"Yth. {cust_name}, menindaklanjuti investigasi untuk nomor resi {shipment}, "
                f"kami sedang melakukan verifikasi silang terhadap fisik kiriman di titik transit. "
                f"Petugas kami memerlukan konfirmasi lanjutan terkait kesesuaian alamat atau kondisi paket saat diterima."
            )
            internal_notes = (
                f"1. Konfirmasi ke kantor asal mengenai kesesuaian data pengirim dan dokumen pendukung (BAP/Adpis).\n"
                f"2. Periksa apakah kiriman terindikasi tertahan pemeriksaan keamanan X-Ray bandara.\n"
                f"3. Jika ada kendala fisik, siapkan dokumentasi foto untuk lampiran cchentridok."
            )
            urgency_assessment = "P2_TINGGI"
            de_escalation_tip = "Jelaskan proses secara transparan agar pelanggan memahami tahapan investigasi."
            recommended_action = "Koordinasi dengan UPT asal/transit dan konfirmasi ke kurir antaran."
        elif target_status == "104":
            suggested_response = (
                f"Yth. {cust_name}, investigasi atas kiriman dengan nomor resi {shipment} telah selesai dilaksanakan. "
                f"Kiriman telah berhasil ditindaklanjuti dan diserahkan kepada pihak yang berhak / dialihkan melalui rute yang aman. "
                f"PT Pos Indonesia (Persero) memohon maaf yang sebesar-besarnya atas ketidaknyamanan yang sempat terjadi."
            )
            internal_notes = (
                f"1. Verifikasi bukti serah terima (POD - Proof of Delivery) atau berita acara penyelesaian.\n"
                f"2. Konfirmasi penerimaan yang memuaskan dengan pihak pengadu sebelum tiket ditutup permanen."
            )
            urgency_assessment = "P3_NORMAL"
            de_escalation_tip = "Sampaikan permohonan maaf tulus dan apresiasi atas kesabaran pelanggan."
            recommended_action = "Pastikan penerima mengonfirmasi penyelesaian sebelum status diubah ke 109."
        elif target_status == "109":
            suggested_response = (
                f"Yth. {cust_name}, pengaduan terkait {summary} (Resi: {shipment}) telah selesai ditangani secara tuntas. "
                f"Terima kasih atas kepercayaan Anda menggunakan layanan Pos Indonesia. "
                f"Tiket resmi ini kini kami tutup dengan status SELESAI. Senang dapat melayani Anda."
            )
            internal_notes = (
                f"1. Tiket ditutup permanen. Seluruh mutasi riwayat tersimpan pada cchentrimas.\n"
                f"2. Kasus memenuhi SLA penyelesaian Pos Indonesia."
            )
            urgency_assessment = "P3_NORMAL"
            de_escalation_tip = "Tutup percakapan dengan nada hangat dan ramah."
            recommended_action = "Penutupan permanen tiket selesai."
        else:
            suggested_response = (
                f"Pengaduan nomor resi {shipment} telah diperbarui ke status {target_status} oleh {office}. "
                f"Tindak lanjut investigasi lapangan terus dipantau sistem CCH Pos Indonesia."
            )
            internal_notes = f"Update status operasional tiket ke kode {target_status}."
            urgency_assessment = "P3_NORMAL"
            de_escalation_tip = "Gunakan bahasa formal dan lugas."
            recommended_action = "Pantau perkembangan investigasi."

        # 2. Live Gemini AI Synthesis (Menyusun draf kontekstual spesifik terhadap isi masalah)
        copilot_query = (
            f"Buatkan rekomendasi tanggapan CS dan catatan investigasi internal dalam format JSON murni untuk kasus berikut:\n"
            f"- Nama Pelanggan: {cust_name}\n"
            f"- Nomor Resi: {shipment}\n"
            f"- Kantor Penanganan: {office}\n"
            f"- Target Status Mutasi: {target_status}\n"
            f"- Ringkasan Masalah: {summary}\n\n"
            f"Kembalikan HANYA objek JSON dengan key:\n"
            f"\"suggested_response\": (kalimat tanggapan resmi ke pelanggan yang menyebut nama '{cust_name}' dan resi '{shipment}' secara empatik & spesifik membahas '{summary}'),\n"
            f"\"internal_notes\": (3 langkah instruksi investigasi lapangan untuk petugas {office}),\n"
            f"\"de_escalation_tip\": (1 kalimat tips komunikasi),\n"
            f"\"recommended_action\": (1 kalimat aksi prioritas)"
        )
        llm_out = llm_client.generate_response_sync(
            system_prompt=CS_COPILOT_SUGGESTION_PROMPT,
            messages=[{"role": "user", "content": copilot_query}],
            temperature=0.4,
            max_tokens=450
        )
        parsed = cls._extract_json_dict(llm_out or "")
        if parsed:
            if parsed.get("suggested_response") and isinstance(parsed["suggested_response"], str):
                cand_resp = parsed["suggested_response"].strip()
                # Pastikan nama pelanggan tetap disebut
                if cust_name not in cand_resp:
                    cand_resp = f"Yth. {cust_name}, {cand_resp}"
                suggested_response = cand_resp
            if parsed.get("internal_notes") and isinstance(parsed["internal_notes"], str):
                internal_notes = parsed["internal_notes"].strip()
            elif isinstance(parsed.get("internal_notes"), list):
                internal_notes = "\n".join(str(x) for x in parsed["internal_notes"])
            if parsed.get("de_escalation_tip") and isinstance(parsed["de_escalation_tip"], str):
                de_escalation_tip = parsed["de_escalation_tip"].strip()
            if parsed.get("recommended_action") and isinstance(parsed["recommended_action"], str):
                recommended_action = parsed["recommended_action"].strip()

        return CopilotSuggestionResponse(
            suggested_response=suggested_response,
            internal_notes=internal_notes,
            urgency_assessment=urgency_assessment,
            de_escalation_tip=de_escalation_tip,
            recommended_action=recommended_action
        )
