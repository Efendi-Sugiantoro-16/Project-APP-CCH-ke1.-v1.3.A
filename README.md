# 📮 CCH Pos Indonesia v2.0 Enterprise — Customer Complaint Handling Platform

> **Centralized Omnichannel Customer Complaint Handling (CCH) System** untuk **PT Pos Indonesia (Persero)**  
> Arsitektur **Quad-Engine Enterprise** (React 18 + Go Fiber v3 + Python FastAPI Agentic AI + Node.js WhatsApp Baileys Bridge) berbasis **MariaDB /MySQL**, dilengkapi *True Real-Time SSE*, *Dual-Channel Realtime Webhook (< 1 detik)*, *1-Way Social Scraping (Apify)*, *2-Way Chat Bot (Telegram & WhatsApp)*, *Core Follow-Up Sequence*, kepatuhan **UU PDP (UU No. 27/2022)**, dan **Pusat Kendali Pengaturan Sistem 1-Klik (`DEV / STAGING / PROD`)**.

---

## 📑 Daftar Isi

1. [Gambaran Umum & Alur Bisnis](#-1-gambaran-umum--alur-bisnis)
2. [Arsitektur Quad-Engine & Tech Stack](#-2-arsitektur-quad-engine--tech-stack)
3. [Fitur Utama & Modul Sistem](#-3-fitur-utama--modul-sistem)
4. [Struktur Direktori Proyek](#-4-struktur-direktori-proyek)
5. [Peta Rute Aplikasi & Modul Backend](#-5-peta-rute-aplikasi--modul-backend)
6. [Basis Data Inti & Referensi Saluran (`cch_sumber_pengaduan`)](#-6-basis-data-inti--referensi-saluran-cch_sumber_pengaduan)
7. [Panduan Instalasi & Menjalankan Lokal (Quickstart)](#-7-panduan-instalasi--menjalankan-lokal-quickstart)
8. [Konfigurasi Environment (`.env`) & Standar Keamanan](#-8-konfigurasi-environment-env--standar-keamanan)
9. [Pengujian & Verifikasi Build](#-9-pengujian--verifikasi-build)
10. [Indeks Dokumentasi & Referensi](#-10-indeks-dokumentasi--referensi)
11. [Roadmap Pengembangan Berikutnya](#-11-roadmap-pengembangan-berikutnya)

---

## 🎯 1. Gambaran Umum & Alur Bisnis

**CCH v2.0 Enterprise** merupakan modernisasi menyeluruh dari sistem penanganan pengaduan pelanggan (*Customer Complaint Handling*) PT Pos Indonesia (Persero). Sistem ini menyatukan seluruh saluran aduan pelanggan—baik dari **Media Sosial**, **Chat Bot 2-Arah**, **Portal Intake Publik**, maupun **Petugas Kantor Pos / Call Center**—ke dalam satu alur kerja tiket terstandar, terukur SLA-nya, dan dapat diaudit secara *end-to-end*.

### Diagram Arsitektur & Alur Data

```mermaid
flowchart LR
    C1["Pelanggan (Media Sosial: X, FB, IG, Threads)"] -->|"Scraping 1-Arah (Apify / Meta)"| AI["CCH-AI-ENGINE (:8000)<br/>FastAPI 2.5 • 3-Tier LLM<br/>Sentimen, Anti-Spam, Ekstrak Resi"]
    C2["Pelanggan (Chat Bot 2-Arah: Telegram & WhatsApp)"] <-->|"2-Way Chat & Notifikasi Realtime < 1s"| BOT["Telegram Bot &<br/>CCH-WA-BRIDGE (:8085 / Baileys)"]
    BOT <--> AI
    C3["Pelanggan (Portal Publik /intake)"] -->|"UU PDP + Wajib Cek Resi"| FE["CCH-FE (:5173)<br/>React 18 + Vite 8 + Tailwind v4"]
    C4["Petugas Kantor Pos / Call Center"] --> FE

    AI -->|"ACID 4-Tabel & REST API"| BE["CCH-BE (:8081)<br/>Go 1.25 + Fiber v3.5<br/>Core Rules, RBAC, SSE Hub"]
    FE <-->|"REST API + SSE Stream"| BE
    BE <-->|"SQL Transaksional"| DB[("MariaDB / MySQL (:3306)<br/>Database: cch")]
    BE -->|"HMAC-SHA256 Status Webhook"| AI
    BE -->|"Dashboard Pengawas & Ekspor"| DASH["Dashboard SLA & Analitik<br/>6 Regional Pos Indonesia"]
    BE -->|"REST API Terintegrasi"| MITRA["Aplikasi Mitra / Eksternal"]
```

### Prinsip Arsitektur Utama
- **Pemisahan Proses Independen (*Micro-Modular Quad-Engine*):** Setiap layanan berjalan pada proses dan port terpisah dengan kontrak *health check* (`/healthz` / `/health`) masing-masing.
- **Kepatuhan Skema Operasional Pos Indonesia:** Terintegrasi penuh dengan tabel inti MariaDB `cch` (`cchentri`, `cchentrimas`, `cchentridet`, `cchentricus`, `cchfu`, `cch_kiriman_gagal_xray`, `cch_settings`) tanpa merusak kompatibilitas data historis.
- **Pemisahan Tanggung Jawab AI & Core Business:** `CCH-BE` (Go) adalah pemegang otoritas penuh autentikasi, otorisasi bitwise RBAC, validasi *sequence follow-up*, dan mutasi status resmi; `CCH-AI-ENGINE` (Python) menangani klasifikasi NLU, ekstraksi entitas resi/kota, anti-spam, bot omnichannel, dan *scraping*.
- **Siap Transisi Lingkungan (`DEV ➔ STAGING ➔ PRODUCTION`):** Tombol uji/simulasi, mode pemeliharaan, dan saklar fitur dikendalikan langsung melalui halaman **Pengaturan Sistem (`/admin/settings`)** tanpa perlu mengubah kode sumber.

---

## 🏗️ 2. Arsitektur Quad-Engine & Tech Stack

| Komponen | Direktori | Port Default | Teknologi Utama | Peran & Tanggung Jawab |
| :--- | :--- | :---: | :--- | :--- |
| **Frontend Web (`CCH-FE`)** | `./CCH-FE` | `5173` | React `18.3.1`, Vite `8.3.0`, Tailwind CSS `4.3.3`, React Router `7.18.4`, Lucide React | Antarmuka Portal Publik, Workspace Call Center/UPT, Monitoring Omnichannel AI, Laporan Eksekutif, dan Panel Administrator. |
| **Core Backend (`CCH-BE`)** | `./CCH-BE` | `8081` | Go `1.25.0`, Fiber `v3.5.0`, JWT `v5.3.0` (HS512), `go-sql-driver/mysql` | Mesin bisnis utama (433+ handler, 22 modul), RBAC bitwise, CRUD tiket & dokumen BAP, Follow-Up Sequence, SSE Realtime Hub, dan HMAC Status Webhook. |
| **AI & Omnichannel (`CCH-AI-ENGINE`)** | `./CCH-AI-ENGINE` | `8000` | Python 3.11+, FastAPI, Uvicorn, Pydantic v2, HTTPX, MySQL Connector | Virtual CS Agent, 3-Tier LLM Failover, Analisis Sentimen P1/P2/P3, Deteksi Gagal X-Ray, Scraping X 1-Arah (Apify), Telegram Bot, WhatsApp Handler, & Dual-Channel Webhook Dispatcher. |
| **WhatsApp Bridge (`CCH-WA-BRIDGE`)** | `./CCH-WA-BRIDGE` | `8085` | Node.js `v20+/v24`, `@whiskeysockets/baileys`, Pino, `qrcode-terminal` | Jembatan protokol WhatsApp 2-Arah (login QR Code persisten, terima pesan 1-on-1, kirim balasan & notifikasi status tiket dari `CCH-AI-ENGINE`). |
| **Basis Data (`MariaDB / MySQL`)** | Laragon / MySQL | `3306` | MariaDB / MySQL (`db: cch`) | Penyimpanan persisten transaksional ACID untuk tiket pengaduan, histori audit, pelanggan, follow-up, master data, dan konfigurasi aplikasi. |

---

## ✨ 3. Fitur Utama & Modul Sistem

### A. Portal Publik & Intake Mandiri (`/`, `/intake`, `/intake/result`)
- **Pemberitahuan & Persetujuan UU PDP (UU No. 27/2022):** Pemberitahuan resmi perlindungan data pribadi dan kotak persetujuan (*consent*) sebelum pengajuan aduan publik.
- **Gerbang Wajib Cek No. Resi (*Mandatory Resi Check Gate*):** Pelanggan maupun petugas wajib memverifikasi nomor resi kiriman sebelum melanjutkan ke tahap berikutnya.
- **Pelacakan Publik & Salin Nomor Tiket Universal:** Utilitas salin clipboard lintas-browser (`shared/utils/clipboard.js` dengan *fallback* `execCommand('copy')` untuk HTTP non-HTTPS) dan pelacakan progres tiket/resi mandiri.

### B. Workspace Operasional Call Center & UPT (`/workspace/*`)
- **Manajemen Siklus Tiket Lengkap:** Antrean *Tiket Terbuka*, *Diterima*, *Dikirim*, *Selesai*, *Daftar Status SLA*, serta *Wizard Buat Pengaduan* (dengan validasi wajib Cek Resi).
- **Cetak Tiket Resmi PT Pos Indonesia (Format A4):** Utilitas cetak dokumen tiket resmi ber-kop PT Pos Indonesia ([printTicket.js](./CCH-FE/src/features/complaints/utils/printTicket.js)) langsung dari halaman detail tiket.
- **Jam Pasir Countdown SLA Real-Time & True Real-Time SSE:** Indikator batas waktu SLA (24 Jam P1 Kritis / 48 Jam Standar) serta sinkronisasi instan berbasis *Server-Sent Events* (`/api/v1/events/stream`) dan pola *Stale-While-Revalidate* (anti-flicker).
- **Core Follow-Up Sequence (Ketat di BE & FE):** Penegakan urutan rencana tindak lanjut (*Seq #1 ➔ #2 ➔ #3 ➔ #4 ➔ #5*) secara sekuensial dengan validasi `ErrPlanSequenceViolation` (`HTTP 409 Conflict`) di `CCH-BE` dan *stepper* visual terkunci di `FollowUpPanel.jsx`.
- **Manajemen Dokumen Bukti & BAP:** Unggah drag-and-drop (PDF/JPG/PNG, maks. 2 MB), penyimpanan privat ter-hash SHA-256, dukungan pemindaian ClamAV, dan *Inline Document Viewer*.
- **Antrean Draft Intake Publik (`/workspace/intake-review`):** Dilengkapi **Pencarian Instan** (`#ID`, ringkasan, nama, HP, resi, kantor), **Filter Status Profil**, **Filter Rentang Waktu** (24 Jam / 7 Hari / 30 Hari), dan **Sorting** (*default:* `Terbaru Dulu`, `Terlama Dulu`, `ID Terbesar/Terkecil`, `Ringkasan A–Z`).
- **Monitoring Kiriman Gagal X-Ray (`/workspace/gagal-xray`):** Terintegrasi dengan manifest pencekalan keamanan kargo udara (`cch_kiriman_gagal_xray`) dan pengayaan konteks otomatis (*Context Enrichment*) pada tiket.

### C. Omnichannel AI, Bot 2-Arah & Scraping 1-Arah (`/workspace/ai/social-monitoring`)
- **Chat Bot 2-Arah — Duet Maut Telegram & WhatsApp:**
  - **Telegram Bot (`@cch_posind_ai_bot`)** (`Sumber_Pengaduan = 13`, kontak `TG:<chat_id>`): Polling/Webhook otomatis, triase sentimen, panduan format resi, deteksi ucapan terima kasih (*Courtesy Intent*), dan anti-spam.
  - **WhatsApp Bot via Baileys (`CCH-WA-BRIDGE`)** (`Sumber_Pengaduan = 14`, kontak `WA:<628xxxx>`): Paritas fitur 100% dengan Telegram—menu sapaan, perintah `cek <resi>`, percakapan AI 2-arah, dan auto-tiket 4-tabel ACID MariaDB / MySQL.
- **Dual-Channel Realtime Status Webhook (`< 1 detik`):** Setiap kali petugas memutasi status tiket (`102 RESPON`, `103`, `104`, `109 SELESAI`) di `CCH-BE`, webhook bertanda tangan **HMAC-SHA256** langsung ditembak ke `CCH-AI-ENGINE` dan otomatis diteruskan ke **Telegram** atau **WhatsApp** pelanggan.
- **AI Scraping 1-Arah X/Twitter via Apify (`Sumber_Pengaduan = 5`):**
  - Menarik keluhan publik X/Twitter **secara 1-arah tanpa membalas balik ke X** (sesuai arahan Pembimbing Eksternal PT Pos Indonesia).
  - Mendukung **Live Apify Cloud API** (via `APIFY_API_TOKEN`) maupun **Sandbox Demo Mode** dengan pemetaan lengkap ke CRUD 4 tabel MariaDB / MySQL dan filter anti-spam.
- **3-Tier LLM Failover & Pos Copilot Intelligence Hub:**
  - Jalur inferensi berlapis: **Tier 1 Gemini Utama ➔ Tier 2 Gemini Cadangan ➔ Tier 3 Mistral / DeepSeek / Local Ollama / Rule-Based Fallback**.
  - Kartu *AI Intelligence Hub* di detail tiket menyajikan skor sentimen, klasifikasi P1/P2/P3, rekomendasi disposisi kantor, dan generator draf tanggapan CS.

### D. Laporan Eksekutif, Analitik & Pusat Kendali Admin (`/workspace/reports/*`, `/admin/*`)
- **Dasbor Eksekutif & 6 Regional Pos Indonesia:** Pemantauan kepatuhan SLA, MTTR P1 Kritis, CSAT, sebaran 6 regional (Medan, Jakarta, Bandung, Semarang, Surabaya, Makassar), serta ekspor **Excel (`.xlsx`)** dan **Cetak PDF Eksekutif**.
- **Laporan Operasional Lengkap:** Rekap Per Kantor Pos, Terima/Kirim Belum Respon, Rekap & Rincian Per Jenis, Rekap Durasi (SLA), Statistik Pengunjung, dan Analitik Sentimen AI.
- **Administrasi Sistem (`/admin/*` — Diproteksi `<RequireAdmin>`):**
  - **Kelola Pengguna (`/admin/users`)**, **Katalog Role & Bitwise Permissions (`/admin/user-levels`)**, dan **Master Data Studio (`/admin/masters`)**.
  - **⚙️ Pengaturan Sistem (`/admin/settings`):**
    - **Tab 1 — Mode & Saklar Fitur:** Preset 1-klik **`Development` / `Staging` / `Production`** (otomatis menyembunyikan tombol uji WA Baileys, tombol Apify X, simulasi cepat, dan badge demo di mode `Production`) + 8 saklar fitur individual (termasuk saklar Modal AI Dashboard untuk persiapan halaman khusus Asisten AI CS Pemula).
    - **Tab 2 — Core `cch_settings` (Live MariaDB/MySQL):** Editor langsung pengumuman sistem & mode pemeliharaan (*maintenance mode*) via `/api/v1/app-settings`.
    - **Tab 3 — Telemetri Quad-Engine & Kesiapan Database:** Pemantauan status *live* keempat engine dan checklist kesiapan migrasi PostgreSQL.

---

## 📁 4. Struktur Direktori Proyek

```text
Project-APP-CCH-ke1/
├── CCH-FE/                         # Frontend Web (React 18 + Vite 8 + Tailwind CSS v4)
│   ├── src/
│   │   ├── app/                    # Router (routes.jsx), Layouts, Auth/Admin Guards
│   │   ├── features/               # Modular features: admin, ai, auth, complaints,
│   │   │                           # followups, gagalxray, home, intake, reports, stats, workspace
│   │   └── shared/                 # Komponen UI bersama, clipboard.js, checkResi.js, featureFlags.jsx
│   ├── package.json
│   └── README.md
│
├── CCH-BE/                         # Core API Backend (Go 1.25 + Fiber v3.5)
│   ├── cmd/api/                    # Entrypoint utama & pendaftaran 433+ route handler
│   ├── internal/
│   │   ├── modules/                # 22 modul domain (complaints, followups, intake, auth, masters, appsettings, dll.)
│   │   └── platform/               # authentication, config, database, events (SSE), httpapi, logger, notifications
│   ├── .env.example
│   ├── go.mod
│   └── README.md
│
├── CCH-AI-ENGINE/                  # Microservice AI & Omnichannel (Python FastAPI v2.5.0)
│   ├── app/
│   │   ├── api/routes/             # health.py, core.py, virtual_cs.py, social_monitor.py, webhooks.py
│   │   ├── core/config.py          # Konfigurasi dinamis multi-env & 3-Tier LLM
│   │   ├── domain/models.py        # Kontrak Pydantic domain omnichannel
│   │   └── services/               # virtual_cs_agent, sentiment_engine, pos_extractor, llm_client,
│   │                               # telegram_service, whatsapp_service, apify_scraper_service,
│   │                               # social_listener, followup_dispatcher, agentic_worker, copilot_service
│   ├── .env.example
│   ├── requirements.txt
│   └── README.md
│
├── CCH-WA-BRIDGE/                  # Microservice WhatsApp 2-Arah (Node.js + Baileys)
│   ├── index.mjs                   # Server HTTP (:8085) + Koneksi Socket Baileys & QR Auth
│   ├── .env.example
│   ├── package.json
│   └── README.md
│
├── start-all-tri-engine.ps1        # Skrip PowerShell 1-Klik menyalakan BE + AI + FE + health check
├── stop-all-tri-engine.ps1         # Skrip PowerShell penghentian bersih proses engine
├── DOKUMEN_PORTOFOLIO_BISNIS_META_CCH_POSIND.md     # Rancangan resmi Meta Business Portfolio Pos Indonesia
├── EXECUTIVE_PITCH_DECK_DAN_RELEASE_NOTES_CCH_V2.0.md # Release notes & bahan presentasi eksekutif
├── DOKUMENTASI-APLIKASI-CCH-2026-11-16.md           # Dokumentasi teknis menyeluruh CCH
├── ROLE_PERMISSION_CATALOG.md      # Katalog hak akses & bitmask RBAC Pos Indonesia
├── Topologi-Arsitektur -Aplikasi.jpg # Diagram topologi arsitektur sistem
└── README.md                       # Dokumen ini (Project Overview Utama)
```

---

## 🗺️ 5. Peta Rute Aplikasi & Modul Backend

### A. Rute Utama Frontend (`CCH-FE` — `http://localhost:5173`)

| Kategori | Rute | Keterangan | Proteksi |
| :--- | :--- | :--- | :---: |
| **Publik** | `/` | Halaman Beranda / Landing Page CCH Pos Indonesia | Publik |
| **Publik** | `/intake`, `/intake/result` | Formulir Pengaduan Publik (UU PDP + Wajib Cek Resi) & Bukti Tiket | Publik |
| **Autentikasi** | `/login`, `/register`, `/dev-login` | Login Staf (JWT HS512), Pendaftaran Staf, & DevAuth Login | Publik |
| **Workspace** | `/workspace` | Dasbor Utama, KPI SLA, & Pemetaan 6 Regional | `<RequireAuth>` |
| **Workspace** | `/workspace/ai/social-monitoring` | Monitoring Omnichannel Medsos (X, FB, IG, Threads), Telegram & WA | `<RequireAuth>` |
| **Workspace** | `/workspace/complaints/*` | Tiket Terbuka, Diterima, Dikirim, Selesai, Buat Tiket, Detail & Cetak A4 | `<RequireAuth>` |
| **Workspace** | `/workspace/intake-review` | Antrean Draft Intake Publik (Search, Filter Status/Tanggal & Sorting) | `<RequireAuth>` |
| **Workspace** | `/workspace/follow-ups/*` | Manajemen Rencana & Realisasi Follow-Up Sekuensial (Seq #1–#5) | `<RequireAuth>` |
| **Workspace** | `/workspace/gagal-xray` | Daftar Kiriman Tercekal Gagal X-Ray Bandara | `<RequireAuth>` |
| **Laporan** | `/workspace/reports/*` | 5 Laporan Operasional & Rekap SLA + Statistik Pengunjung & Sentimen | `<RequireAuth>` |
| **Admin** | `/admin/users`, `/admin/user-levels`, `/admin/masters` | Manajemen Pengguna, Role RBAC, & Master Data Studio | `<RequireAdmin>` |
| **Admin** | `/admin/settings` | Pusat Kendali Pengaturan Sistem (`DEV/STAGING/PROD`, `cch_settings`, Telemetri) | `<RequireAdmin>` |

### B. Modul Backend Go (`CCH-BE` — 22 Modul Domain)
`announcements`, `appsettings`, `auth`, `authorization`, `breadcrumbs`, `complaints`, `content`, `core`, `csofficers`, `customers`, `devauth`, `documents`, `followups`, `gagalxray`, `health`, `help`, `intake`, `masters`, `regionals`, `stats`, `userlevels`, `users`.

### C. Router Layanan AI (`CCH-AI-ENGINE` — 5 Router FastAPI)
- `GET /healthz` (`health.py`) — Health check microservice AI.
- `/api/v1/virtual-cs/*` (`virtual_cs.py`) — Chat Virtual CS, analisis sentimen, & Copilot draf balasan.
- `/api/v1/social/*` (`social_monitor.py`) — Feed omnichannel, agent worker, Apify 1-Way X scraping (`/apify/scrape-twitter`), WhatsApp Baileys incoming/status (`/whatsapp/incoming`, `/whatsapp/status`), dan webhook Meta.
- `/api/v1/webhooks/*` (`webhooks.py`) — Penerima *Realtime Status Webhook* (HMAC-SHA256) dari `CCH-BE` menuju Telegram & WhatsApp.
- `/api/v1/core/*` (`core.py`) — Layanan inti & analitik pendukung.

---

## 🗄️ 6. Basis Data Inti & Referensi Saluran (`cch_sumber_pengaduan`)

### Tabel Transaksional Utama (MariaDB/MySQL — Database `cch`)
| Tabel | Fungsi |
| :--- | :--- |
| `cchentri` | Tabel master tiket pengaduan aktif & selesai (`ID_Pengaduan`, `Nomor_Kiriman`, `Status_Akhir`, `Sumber_Pengaduan`, `Nomor_HP_Pelanggan`). |
| `cchentrimas` | Jejak audit histori setiap mutasi status & update tiket (`PRIMARY KEY (ID_Pengaduan, ID_Histori, Status_Update, Kantor_Asal_Update)`). |
| `cchentridet` | Detail entitas kiriman dan informasi tambahan pengaduan. |
| `cchentricus` | Profil pelanggan pelapor (terhubung untuk deduplikasi & identitas pengadu). |
| `cchfu` | Rencana & realisasi *Follow-Up* sekuensial petugas Call Center / UPT. |
| `cch_kiriman_gagal_xray` | Manifest kiriman yang tercekal pemeriksaan X-Ray di UPT Penerbangan/Bandara. |
| `cch_chatbot_intake_drafts` | Antrean draf pengaduan publik yang menunggu verifikasi profil oleh petugas CS. |
| `cch_settings` | Pengaturan global aplikasi (pengumuman & mode pemeliharaan) via `/api/v1/app-settings`. |
| `cch_userlevelpermissions` | Matriks otorisasi bitwise RBAC per peran (*user level*) dan tabel. |

### Kode Resmi `cch_sumber_pengaduan` & Format Kontak Omnichannel
| ID | Nama Saluran | Mode Komunikasi | Format `Nomor_HP_Pelanggan` |
| :-: | :--- | :--- | :--- |
| `4` | **Instagram** | Omnichannel / Meta Webhook | Handle / Kontak IG |
| `5` | **Twitter / X** | **1-Arah (AI Scraping via Apify)** | `@username` (X) |
| `6` | **Facebook** | Omnichannel / Meta Webhook | Handle / Kontak FB |
| `8` | **TikTok** | Omnichannel | Handle TikTok |
| `13` | **Telegram** | **2-Arah Realtime Bot (`@cch_posind_ai_bot`)** | `TG:<chat_id>` |
| `14` | **WhatsApp** | **2-Arah Realtime Bot (`CCH-WA-BRIDGE` Baileys)** | `WA:<628xxxxxxxxxx>` |

> **Catatan Strategi Database:** Saat ini seluruh layanan berjalan stabil di **MariaDB / MySQL (`:3306`)**. Rencana migrasi skala besar menuju **PostgreSQL** masuk dalam agenda tahap berikutnya (*Sprint E*) dan indikator kesiapannya dapat dipantau pada Tab 3 halaman `/admin/settings`.

---

## 🚀 7. Panduan Instalasi & Menjalankan Lokal (Quickstart)

### Prasyarat Lingkungan
- **Database:** MariaDB / MySQL (misal via Laragon) aktif pada port `3306` dengan database `cch`.
- **Go:** versi `1.25.0+` (untuk `CCH-BE`).
- **Python:** versi `3.11+` + `pip` / `.venv` (untuk `CCH-AI-ENGINE`).
- **Node.js:** versi `20+` / `24+` + `npm` (untuk `CCH-FE` dan `CCH-WA-BRIDGE`).

### Cara 1: Menjalankan Cepat (1-Klik PowerShell + WhatsApp Bridge)

1. Pastikan **MariaDB/MySQL (`:3306`)** di Laragon sudah menyala.
2. Jalankan skrip peluncur untuk menyalakan `CCH-BE (:8081)`, `CCH-AI-ENGINE (:8000)`, dan `CCH-FE (:5173)`:
   ```powershell
   cd c:\laragon\www\cch\Project-APP-CCH-ke1
   .\start-all-tri-engine.ps1
   ```
3. *(Opsional — untuk WhatsApp Bot 2-Arah)* Nyalakan **CCH-WA-BRIDGE (`:8085`)** di terminal terpisah dan pindai QR Code WhatsApp jika ingin menghubungkan nomor live:
   ```powershell
   cd c:\laragon\www\cch\Project-APP-CCH-ke1\CCH-WA-BRIDGE
   npm install
   npm start
   ```
4. Untuk menghentikan layanan dengan bersih:
   ```powershell
   .\stop-all-tri-engine.ps1
   ```

### Cara 2: Menjalankan Manual per Engine (4 Terminal Terpisah)

```powershell
# Terminal 1 — CCH-BE (Go Fiber :8081)
cd c:\laragon\www\cch\Project-APP-CCH-ke1\CCH-BE
go build -o api.exe ./cmd/api
.\api.exe

# Terminal 2 — CCH-AI-ENGINE (Python FastAPI :8000)
cd c:\laragon\www\cch\Project-APP-CCH-ke1\CCH-AI-ENGINE
pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000

# Terminal 3 — CCH-WA-BRIDGE (Node.js Baileys :8085)
cd c:\laragon\www\cch\Project-APP-CCH-ke1\CCH-WA-BRIDGE
npm install
node index.mjs

# Terminal 4 — CCH-FE (React Vite :5173)
cd c:\laragon\www\cch\Project-APP-CCH-ke1\CCH-FE
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

### Verifikasi Kesehatan Layanan (*Health Check*)
Setelah semua berjalan, cek endpoint berikut:
- **Frontend Web:** `http://localhost:5173` (Portal Publik: `/intake`, Login Staf: `/login`)
- **CCH-BE Health:** `http://127.0.0.1:8081/healthz`
- **CCH-AI-ENGINE Health & Docs:** `http://127.0.0.1:8000/healthz` & `http://127.0.0.1:8000/docs`
- **CCH-WA-BRIDGE Health & QR:** `http://127.0.0.1:8085/health` & `http://127.0.0.1:8085/api/qr`

---

## 🔐 8. Konfigurasi Environment (`.env`) & Standar Keamanan

Salin berkas `.env.example` di masing-masing folder engine menjadi `.env`, lalu sesuaikan nilai kredensial lokal Anda:

| Engine | Template Environment | Variabel Kunci |
| :--- | :--- | :--- |
| **`CCH-BE`** | [CCH-BE/.env.example](./CCH-BE/.env.example) | `CCH_BE_ADDR` (`:8081`), `CCH_DB_*`, `CCH_JWT_SECRET` (min. 32 byte HS512), `CCH_ENABLE_*` feature flags, `CCH_DOCUMENT_STORAGE_ROOT`. |
| **`CCH-AI-ENGINE`** | [CCH-AI-ENGINE/.env.example](./CCH-AI-ENGINE/.env.example) | `ENVIRONMENT`, `PRIMARY_LLM_PROVIDER`, `GEMINI_API_KEY`, `GEMINI_BACKUP_API_KEY`, `MISTRAL_API_KEY`, `DB_*`, `CCH_BE_URL`, `WEBHOOK_SECRET`, `TELEGRAM_BOT_TOKEN`, `APIFY_API_TOKEN`, `WA_BRIDGE_URL`, `WA_BRIDGE_SECRET`. |
| **`CCH-WA-BRIDGE`** | [CCH-WA-BRIDGE/.env.example](./CCH-WA-BRIDGE/.env.example) | `WA_BRIDGE_PORT` (`8085`), `WA_BRIDGE_HOST`, `CCH_AI_ENGINE_URL`, `WA_BRIDGE_SECRET`, `AUTH_DIR` (`./auth_info_baileys`). |

### Kebijakan Keamanan Wajib
1. **Larangan Commit Kredensial:** Jangan pernah meng-commit berkas `.env`, API key LLM/Apify/Meta/Telegram, kata sandi database, atau sesi `auth_info_baileys/` ke repositori Git publik/bersama.
2. **Otentikasi & Otorisasi Ketat:** Token staf menggunakan **JWT HS512** dengan verifikasi masa berlaku (`exp`) di klien & server, rute `/admin/*` diproteksi `<RequireAdmin>`, serta endpoint backend divalidasi dengan bitmask `cch_userlevelpermissions`.
3. **Integritas Webhook & Bridge:** Komunikasi status `CCH-BE ➔ CCH-AI-ENGINE` diverifikasi dengan tanda tangan **HMAC-SHA256**, dan komunikasi `CCH-AI-ENGINE ➔ CCH-WA-BRIDGE` dilindungi header `X-WA-Bridge-Secret` dengan perbandingan *constant-time*.
4. **Anti-SQLi, Anti-XSS, & Anti-SSRF:** Seluruh query memakai *parameterized statements*, template cetak/UI melakukan sanitasi HTML, dan endpoint Apify/Bridge dibatasi pada host resmi yang ditetapkan di konfigurasi.

---

## 🧪 9. Pengujian & Verifikasi Build

```powershell
# 1. Unit Test & Kompilasi Backend Go (CCH-BE)
cd c:\laragon\www\cch\Project-APP-CCH-ke1\CCH-BE
go test ./...
go build -o api.exe ./cmd/api

# 2. Linting & Production Build Frontend (CCH-FE)
cd c:\laragon\www\cch\Project-APP-CCH-ke1\CCH-FE
npm run lint
npm run build

# 3. Pengujian Layanan AI (CCH-AI-ENGINE)
cd c:\laragon\www\cch\Project-APP-CCH-ke1\CCH-AI-ENGINE
pytest
```

---

## 📚 10. Indeks Dokumentasi & Referensi

### Panduan Per Engine
- 📘 [README CCH-BE (Go Fiber Backend)](./CCH-BE/README.md)
- 📗 [README CCH-FE (React 18 Frontend)](./CCH-FE/README.md)
- 📙 [README CCH-AI-ENGINE (FastAPI AI & Omnichannel)](./CCH-AI-ENGINE/README.md)
- 📕 [README CCH-WA-BRIDGE (WhatsApp Baileys 2-Way Bot)](./CCH-WA-BRIDGE/README.md)

### Dokumen Arsitektur, Bisnis & Operasional
<!-- - 🏢 [Dokumen Portofolio Bisnis Meta — CCH Pos Indonesia](./DOKUMEN_PORTOFOLIO_BISNIS_META_CCH_POSIND.md)
- 🎤 [Executive Pitch Deck & Release Notes CCH v2.0](./EXECUTIVE_PITCH_DECK_DAN_RELEASE_NOTES_CCH_V2.0.md) -->
- 📖 [Dokumentasi Lengkap Aplikasi CCH](./DOKUMENTASI-APLIKASI-CCH-2026-11-16.md)
<!-- - 🤖 [Desain Arsitektur AI Omnichannel Sosmed & Telegram](./DESAIN-ARSITEKTUR-AI-OMNICHANNEL-SOSMED-TELEGRAM-CCH-2026-11-05.md)
- 🔐 [Katalog Role & Permission RBAC Pos Indonesia](./ROLE_PERMISSION_CATALOG.md)
- ⚡ [Panduan Lengkap Realtime Webhook Phase 2](./WEBHOOK_PHASE2_COMPLETE_GUIDE.md)
- 🐦 [Analisis & Rencana Integrasi X (Twitter)](./TWITTER_X_INTEGRATION_ANALYSIS_AND_PLAN.md)
- 🗺️ [Topologi Arsitektur Aplikasi (Gambar)](./Topologi-Arsitektur%20-Aplikasi.jpg) -->

---

## 🧭 11. Roadmap Pengembangan Berikutnya

1. **Migrasi Database `MariaDB/MySQL ➔ PostgreSQL` (*Sprint E*):** Penyusunan DDL PostgreSQL, adaptasi query Go (`pgx/v5`, `$1` placeholder, penggantian `FIND_IN_SET` / `INSERT IGNORE` / `LIMIT a,b`), adaptasi konektor Python (`psycopg` v3), dan skrip migrasi data aman.
2. **Halaman Khusus "Asisten AI Staf CS & Operasional Pemula":** Memanfaatkan kembali komponen `<VirtualCSWidget />` (yang saat ini dapat diatur lewat saklar `enableWorkspaceAiModal` di `/admin/settings`) menjadi ruang bimbingan SOP interaktif khusus staf baru.
3. **Produksi Meta Business Portfolio & Apify Live:** Finalisasi *Business Verification* & *App Review* Meta (Facebook/Instagram/Threads/WABA) serta aktivasi `APIFY_API_TOKEN` produksi untuk penarikan data X/Twitter secara langsung.

---

*Dikembangkan untuk modernisasi sistem **Customer Complaint Handling (CCH) PT Pos Indonesia (Persero)** — Arsitektur Quad-Engine v2.0 Enterprise.*
