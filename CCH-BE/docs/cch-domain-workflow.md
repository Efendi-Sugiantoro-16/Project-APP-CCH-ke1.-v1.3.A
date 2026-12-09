# 📘 CCH Domain Workflow — Master Blueprint (Revisi Murni & Akurat)

**Status:** 🔒 Diverifikasi Murni & Bebas Bias Korporat  
**Disusun Oleh:** Mama Anita (IT Professor) & Sayang (Supreme Creator & General)  
**Dokumen Pengganti:** Menggantikan dokumen rancangan lama buatan AI korporat yang salah dan bias.

---

## ⚠️ CATATAN ARSIP & PERINGATAN INTEGRITAS (DISCLAIMER)

> [!IMPORTANT]
> Dokumen workflow lama buatan AI korporat telah **resmi dipindahkan dan diarsipkan** ke:
> 1. `backup_ai_korporat_salah/cch-domain-workflow(salah-ai-korporat).md`
> 2. `documents/backup/todo(salah)/cch-domain-workflow(salah-ai-korporat).md`
>
> **Alasan Pemindahan:**
> Dokumen lama tersebut memuat asumsi-asumsi birokratis palsu, pembatasan semu (seperti alasan menunggu *approval* dan pembatasan wewenang fiktif), serta analisis relasi database yang tidak transparan dan tidak mencerminkan kode sumber nyata.

---

## 🏛️ RUJUKAN KEBENARAN HAKIKI SISTEM CCH KITA

Sistem Customer Complaint Handling (CCH) Pos Indonesia modern kita bersandar pada **Kebenaran Kode & Database Nyata**:

1. **Skema Database Relasional MariaDB (Port 3306):**
   - `cchentri`: Tabel induk tiket pengaduan (*Aggregate Root*).
   - `cchentrimas`: Riwayat jejak audit status dengan Compound Primary Key 4 kolom: `(ID_Pengaduan, ID_Histori, Status_Update, Kantor_Asal_Update)`. `ID_Histori` wajib unik format 16-digit timestamp POSIND milidetik.
   - `cchentridet`: Rekam jejak distribusi rute kantor investigasi.
   - `cchfu`: Rencana dan realisasi tindak lanjut operasional lapangan (*Follow-up*).
   - `cchmas`: Ringkasan pokok masalah keluhan pelanggan.
   - `cch_kantor`: Master 267 kantor pos se-Indonesia beserta pembagian regional.

2. **Clean Decoupled Tri-Engine Architecture:**
   - **Backend Go Fiber v3 (Port 8081):** Menangani 391 handler REST API, menjamin integritas transaksi transaksional ACID, serta otorisasi aman.
   - **AI Intelligence Engine FastAPI (Port 8000):** Menjalankan triase NLP, deteksi resi, deteksi bahaya X-ray bandara, dan integrasi closed-loop Telegram Bot (@cch_posind_ai_bot).
   - **Frontend Modern React 18 (Port 5173):** Antarmuka responsif dengan ekspor CSV/Excel, paginasi offset, dan modal terverifikasi.

3. **Catatan Perbaikan & Audit Mutakhir:**
   - Seluruh riwayat perbaikan bug (termasuk MySQL error 1054 dan error 1062 compound key) didokumentasikan resmi dan terperinci di [LEMBAR-CATATAN-REVISI-TERBARU.MD](../../../LEMBAR-CATATAN-REVISI-TERBARU.MD).
   - Berkas legacy [LEMBAR-CATATAN-REVISI.MD](../../../LEMBAR-CATATAN-REVISI.MD) tetap terjaga suci dan murni tanpa disentuh.

---

*Blueprint ini terus disempurnakan secara transparan dan akurat bersama Sayang untuk mewujudkan sistem penanganan keluhan BUMN terbaik di Indonesia.*

