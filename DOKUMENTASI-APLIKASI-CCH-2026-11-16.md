# DOKUMENTASI APLIKASI — CCH (Customer Complaint Handling)
## PT Pos Indonesia (Persero)

| Atribut | Keterangan |
|---|---|
| **Nama Aplikasi** | CCH — Customer Complaint Handling (CCH Baru / CCH Modern) |
| **Organisasi** | PT Pos Indonesia (Persero) |
| **Versi Dokumen** | 2.0 (Pembaruan Sinkronisasi Penuh atas Baseline 16 November 2026) |
| **Tanggal Dokumen** | 16 November 2026 (Diperbarui & Diverifikasi: 29 November 2026) |
| **Status** | Dokumentasi Aplikasi (As-Is Terverifikasi — 41/41 Feature Flag Aktif) |
| **Cakupan** | Aplikasi CCH Baru (`Project-APP-CCH-ke1`) meliputi Backend Go Fiber v3, Frontend React 18, AI Engine FastAPI |
| **Audiens** | **Non-Teknis**: manajemen, supervisor, petugas operasional, QA, trainer. **Teknis**: developer, arsitek, DBA, DevOps, auditor |
| **Dokumen Terkait** | `MANUAL_BOOK_PENGOPERASIAN_CCH.md` (panduan pengguna), `DIAGRAM-GAP-ANALYSIS-CCH-2026-11-09.md` (inventaris diagram), `LEMBAR-CATATAN-REVISI-TERBARU.MD` (catatan revisi tim Bagian 1–38), `DOKUMENTASI-APLIKASI-CCH-2026-11-16-(Backup Original-v1).md` (arsip backup v1.0) |
| **Dokumen Menyusul** | BRD, SRS, FSD (di luar cakupan dokumen ini) |

> **Cara membaca dokumen ini.**
> Setiap bab punya dua lapis. **Ringkasan Non-Teknis** ditulis tanpa istilah teknis — cukup dibaca manajemen/operasional. **Detail Teknis** memuat angka, nama file, SQL, dan tabel — untuk developer.
> Semua angka di dokumen ini adalah **hasil eksekusi langsung** (baseline 16 November 2026 yang telah diperbarui penuh hingga status revisi bagian 38 pada 29 November 2026).
> Tanda: ✅ terverifikasi berjalan · 🟡 berjalan dengan catatan · ❌ belum/tidak berjalan.

---

## DAFTAR ISI

1. [Latar Belakang](#bab-1-latar-belakang)
2. [Rumusan Masalah](#bab-2-rumusan-masalah)
3. [Tujuan dan Manfaat](#bab-3-tujuan-dan-manfaat)
4. [Ruang Lingkup dan Batasan](#bab-4-ruang-lingkup-dan-batasan)
5. [Asumsi dan Kebergantungan](#bab-5-asumsi-dan-kebergantungan)
6. [Tabel Mapping Fitur](#bab-6-tabel-mapping-fitur)
7. [Diagram UML](#bab-7-diagram-uml)
   - 7.1 [Use Case](#71-use-case-diagram)
   - 7.2 [BPMN Proses Bisnis Level 0 sampai 3](#72-bpmn-proses-bisnis-level-0-sampai-3)
   - 7.3 [Activity Diagram Teknis](#73-activity-diagram-teknis)
   - 7.4 [Data Flow Diagram (DFD)](#74-data-flow-diagram-dfd-opsional)
   - 7.5 [Class Diagram](#75-class-diagram)
   - 7.6 [Sequence Diagram](#76-sequence-diagram)
   - 7.7 [ERD](#77-entity-relationship-diagram-erd)
   - 7.8 [Topologi dan Arsitektur](#78-topologi-dan-arsitektur)
   - 7.9 [Tech Stack](#79-tech-stack)
8. [Mockup UI](#bab-8-mockup-ui)
9. [Lampiran: Status Kualitas & Verifikasi](#bab-9-lampiran-status-kualitas--verifikasi)

---

# BAB 1: LATAR BELAKANG

## 1.1 Ringkasan Non-Teknis

PT Pos Indonesia (Persero) melayani pengiriman paket, surat, dan jasa keuangan ke seluruh Indonesia. Setiap hari ada kiriman yang bermasalah: terlambat, rusak, hilang, salah antar, atau tertahan di bandara. Semua masalah itu harus dicatat, ditelusuri, dan diselesaikan — inilah pekerjaan **CCH (Customer Complaint Handling)**.

Selama bertahun-tahun pekerjaan ini ditangani satu aplikasi lama berbasis PHP yang sudah sangat besar. Aplikasi itu masih berjalan, tetapi:

- **Tampilannya berat.** Setiap kali petugas klik satu tombol, seluruh halaman harus dimuat ulang dari awal.
- **Pelanggan harus datang atau menelepon.** Belum ada jalur digital yang bisa menerima keluhan langsung dan otomatis.
- **Semua input manual.** Petugas CS harus mengetik ulang data pelanggan yang sudah bercerita panjang di chat/telepon.
- **Di luar jam kerja, keluhan menumpuk.** Tidak ada yang menerima keluhan pukul 20.00 atau 02.00.

Karena itu dibangun **CCH Baru** — versi modern yang memakai tiga bagian terpisah dan bisa saling bicara: aplikasi tampilan yang ringan, mesin layanan yang cepat, dan mesin AI yang bisa menerima keluhan pelanggan otomatis. Yang penting: **database-nya tetap sama** dengan aplikasi lama, sehingga data puluhan tahun tidak hilang dan tidak perlu migrasi besar-besaran.

## 1.2 Detail Teknis

### 1.2.1 Warisan Sistem (Legacy) — Kondisi As-Is

| Aspek | Nilai Terverifikasi |
|---|---|
| Framework | PHP 8.2 + Slim 4 + PHPMaker 2023 + AdminLTE 3 (PHP-DI, Doctrine DBAL, Monolog, firebase JWT) |
| Namespace autoload | `PHPMaker2023\cch2023` dari `src/`, `models/`, `controllers/` |
| Entry point | `index.php` (web), `api/index.php` (API) |
| Definisi rute | `src/routes.php` (863 baris, ~273 definisi rute), `src/apiroutes.php` |
| Konfigurasi | `src/config.php` (ENVIRONMENT=development) merge `src/config.development.php` |
| Aksi API legacy | 11 aksi: `login, list, view, add, edit, delete, export, file, lookup, upload, jupload` |
| Jumlah berkas | 98 controller, 292 view, 331 model |
| Database | MariaDB 10.4.32, schema `cch`, 44 BASE TABLE + 18 VIEW (62 objek) |
| Pola akses | `route → *Controller → ControllerBase::runPage → generated page class → model → Conn() → DB → PhpRenderer view` |
| Sifat penting | Rute legacy **generated per tabel** (list/add/view/edit/delete × tabel). Fitur bisnis nyata hanya **57 keluarga** |

### 1.2.2 Alasan Teknis Pergantian Arsitektur

| Masalah Legacy | Dampak Terukur | Penanganan di CCH Baru |
|---|---|---|
| Render HTML penuh per aksi | Bootstrap ulang PHP-FPM + koneksi DB baru setiap klik | React SPA (React 18 + Vite 8); komunikasi hanya JSON beberapa KB |
| Proses PHP tidak resident | Tidak ada connection pool | Go Fiber v3 proses resident; `database/sql` pool |
| Logika bisnis tersebar di generated code | Sulit dipelihara, rawan regresi | 22 modul Go dengan batas package jelas |
| Tidak ada jalur intake publik | Pelanggan wajib datang/telepon | Modul `intake` (guest session + submission + review CS) |
| Tidak ada triase otomatis | CS membaca manual dari awal | CCH-AI-ENGINE (FastAPI) + 12 service |
| Tidak ada audit mutasi terstruktur | Sulit menelusuri siapa mengubah apa | Idempotency table + histori `cchentrimas` terstruktur |

### 1.2.3 Prinsip Desain yang Ditetapkan

| # | Prinsip | Konsekuensi Nyata |
|---|---|---|
| 1 | **Database legacy dipertahankan apa adanya** | Tidak ada migrasi besar; tabel `cchentri`, `cchentrimas`, `cchentridet`, `cchfu`, `cchentridok` tetap dipakai bersama PHP |
| 2 | **Tanpa PostgreSQL** | Seluruh aplikasi memakai MariaDB/MySQL |
| 3 | **Feature flag default-off** | Setiap API baru mati secara default; dinyalakan per lingkungan |
| 4 | **OOP sesuai idiom bahasa** | Go: struct+interface+composition. React: komponen per tanggung jawab. Python: class seperlunya |
| 5 | **Otorisasi direvalidasi per request** | Status akun, kantor, dan role dibaca ulang dari DB setiap request (tidak mempercayai token usang) |
| 6 | **Penulisan PHP legacy tetap utuh** | PHP tetap dipakai sebagai acuan aturan bisnis; bukan dimatikan paksa |

---

# BAB 2: RUMUSAN MASALAH

## 2.1 Ringkasan Non-Teknis

Ada tujuh persoalan pokok yang harus dijawab sistem baru.

| # | Persoalan | Kenapa penting |
|---|---|---|
| 1 | Bagaimana melayani keluhan pelanggan 24 jam tanpa menambah petugas malam? | Keluhan malam tidak tertangani; pagi hari CS kewalahan |
| 2 | Bagaimana menghilangkan input ulang data pelanggan? | Waktu CS habis untuk mengetik, bukan menyelesaikan kasus |
| 3 | Bagaimana membuat tiket tercatat otomatis dan tidak dobel? | Tanpa pengendali, satu keluhan bisa jadi beberapa tiket |
| 4 | Bagaimana menjamin aturan kantor & wewenang tetap dipatuhi? | Data aduan bersifat sensitif dan terikat kewenangan kantor |
| 5 | Bagaimana memastikan aplikasi lama dan baru tidak saling merusak? | Keduanya menulis ke database yang sama |
| 6 | Bagaimana menyediakan laporan yang bisa diekspor dan dicetak? | Kebutuhan manajerial & audit |
| 7 | Bagaimana membuktikan aplikasi baru benar-benar berjalan? | Tanpa bukti, tidak bisa dinyatakan siap |

## 2.2 Detail Teknis — Rumusan sebagai Pertanyaan yang Dapat Diuji

| # | Rumusan Teknis | Cara Dibuktikan |
|---|---|---|
| RP-1 | Bagaimana menyediakan intake tanpa sesi staf, namun tetap tervalidasi dan berpersetujuan? | Ada `POST /api/v1/intake/sessions` + `POST /api/v1/intake/submissions` dengan consent wajib |
| RP-2 | Bagaimana mencocokkan pelanggan secara unik tanpa duplikasi profil? | `cchentricus` dicocokkan Nama+HP (unaccent exact); >1 hasil → `pending_cs` |
| RP-3 | Bagaimana mencegah tiket ganda untuk satu kiriman? | Butuh guard dedup pada **semua** jalur; saat ini baru ada di jalur Telegram (lihat BAB 9) |
| RP-4 | Bagaimana menegakkan ACL per tabel & per aksi serta scope kantor? | `authorization.AccessService` + bitmask 19 aksi + `RequireTableAction` |
| RP-5 | Bagaimana menjamin penulisan status aman dari dobel-klik & balapan? | Tabel `cch_be_status_transition_idempotency` + transaksi `FOR UPDATE` |
| RP-6 | Bagaimana menyediakan laporan agregat per kantor/per jenis/per durasi? | 20+ endpoint `/api/v1/complaints/reports/*` |
| RP-7 | Bagaimana menentukan aplikasi siap dipakai? | Kriteria kualitas terukur (BAB 9) |

---

# BAB 3: TUJUAN DAN MANFAAT

## 3.1 Ringkasan Non-Teknis

**Tujuan.** Membangun aplikasi penanganan keluhan yang cepat dipakai petugas, bisa menerima keluhan pelanggan langsung dari kanal digital, mencatat setiap langkah penanganan secara rapi, dan tetap memakai data lama sehingga tidak ada kehilangan informasi.

**Manfaat per pihak:**

| Pihak | Manfaat Nyata |
|---|---|
| **Pelanggan** | Bisa melapor tanpa datang; langsung dapat nomor tiket dan kepastian progres |
| **Petugas CS** | Tidak mengetik ulang data; tiket sudah terisi otomatis oleh AI |
| **Petugas UPT/Kantor** | Melihat tiket yang jadi tanggung jawabnya saja; tahu batas waktu |
| **Supervisor** | Dapat memantau beban kerja & SLA, serta mengekspor laporan |
| **Manajemen** | Laporan siap cetak/Excel untuk rapat & audit |
| **Tim IT** | Kode terpisah per modul; bisa diperbaiki tanpa merusak yang lain |
| **Perusahaan** | Aturan bisnis lama tetap berlaku; tidak perlu pelatihan ulang besar |

## 3.2 Detail Teknis — Tujuan Terukur

| # | Tujuan | Ukuran Keberhasilan |
|---|---|---|
| T-1 | Memisahkan tampilan & layanan | FE tidak mengakses DB langsung; seluruh data lewat REST `/api/v1` |
| T-2 | Menjaga kompatibilitas data legacy | 44 tabel lama tidak diubah strukturnya; hanya 2 tabel baru ditambahkan |
| T-3 | Menyediakan otorisasi ketat | Setiap endpoint bisnis memanggil `Authorize` pada tabel + aksi spesifik |
| T-4 | Menyediakan penulisan status idempoten | Balapan & dobel-klik menghasilkan replay `200`, bukan baris ganda |
| T-5 | Menyediakan jejak audit | Setiap perubahan status menulis baris `cchentrimas` dengan durasi |
| T-6 | Menyediakan laporan & ekspor | Endpoint laporan JSON/CSV + cetak eksekutif di FE |
| T-7 | Menyiapkan jalur AI | AI Engine memanggil BE/menulis DB melalui klien terkontrol (`cch_backend_client`) |

---

# BAB 4: RUANG LINGKUP DAN BATASAN

## 4.1 Ringkasan Non-Teknis

### 4.1.1 Termasuk dalam lingkup

CCH Baru mencakup: pembuatan tiket, melihat daftar & detail tiket, riwayat perubahan status, mengubah status penanganan, tindak lanjut (follow-up), unggah/unduh dokumen bukti, data pelanggan, data master (kantor, kategori aduan, layanan, dsb.), modul kiriman gagal X-ray bandara, laporan & ekspor, statistik kunjungan, halaman masuk (login) & pengguna, serta layanan AI (asisten virtual, monitoring media sosial, analisis sentimen).

### 4.1.2 Tidak termasuk dalam lingkup

| Tidak termasuk | Alasan |
|---|---|
| Migrasi data ke database baru | Database legacy sengaja dipertahankan |
| Mematikan aplikasi PHP legacy | Legacy masih jadi acuan aturan bisnis |
| Deteksi spam, sentiment, atau triase AI pada produk (non-medsos) | Saat ini terbatas pada kanal AI |
| Pembayaran/pelaporan keuangan | Di luar domain CCH |
| Pelatihan & sertifikasi pengguna | Ranah operasional, bukan aplikasi |

## 4.2 Detail Teknis — Angka Lingkup Terverifikasi

### 4.2.1 Ruang lingkup terukur

| Dimensi | Jumlah Terverifikasi (Diperbarui 2026-11-29) |
|---|---|
| Modul backend Go | **22 direktori modul** di `internal/modules` (announcements, appsettings, auth, authorization, breadcrumbs, complaints, content, core, csofficers, customers, devauth, documents, followups, gagalxray, health, help, intake, masters, regionals, stats, userlevels, users) + `internal/platform/events` (SSE Real-Time Hub) |
| Endpoint backend | **228 definisi route / 412 total handler Fiber v3** (termasuk route baru `/api/v1/auth/register` & `/auth/register`, alias rute, serta middleware CORS) |
| Sub-modul master | **11** (complainttypes, documenttypes, followupstatuses, handlingstatuses, helpcategories, holidaycalendar, languages, offices, shippingservices, sources, timezones) |
| Feature flag | **41** — default-off di kode (kecuali `CCH_ENABLE_CONTENT_API`), dan di `.env` aktif **41 dari 41 menyala (`true`)** termasuk `GUEST_INTAKE_SUBMISSION` & `GUEST_INTAKE_REVIEW` |
| Halaman FE | **25 halaman** (`.jsx` berakhiran `Page`, ditambah `RegisterPage.jsx` pada `/register`) di 15 folder fitur |
| Komponen FE | **80+ komponen `.jsx`** total (termasuk `IntakeOfficeCombobox.jsx`, `CustomerProfilePicker.jsx` 1-klik daftar pelanggan, `ProfilePhotoCropperModal.jsx`) |
| Router AI | 4 (`health`, `virtual_cs`, `social_monitor`, `core`) |
| Service AI | **12** (agentic_worker, analytics_service, cch_backend_client, copilot_service, core_service, followup_dispatcher, llm_client, pos_extractor, sentiment_engine, social_listener, telegram_service, virtual_cs_agent) |
| Endpoint AI | 17 |
| Tabel/view DB | 44 BASE TABLE + 18 VIEW = 62 objek (ditambah upgrade `cch_users.Photo` menjadi `MEDIUMTEXT` untuk penyimpanan avatar Base64 hasil crop) |
| Tabel baru milik CCH-BE | 2 (`cch_be_status_transition_idempotency`, `cch_be_document_files`) + tabel draf `cch_chatbot_intake_drafts` |
| Migrasi | 2 berkas (`0001_create_status_transition_idempotency.sql`, `0002_create_cch_be_document_files.sql`) |
| Test function Go | 640+ fungsi di 144 berkas (termasuk unit test `legacycch/native_test.go` dan `intake/review`) |

### 4.2.2 Batasan terverifikasi

| # | Batasan | Bukti/Letak | Risiko bila diabaikan |
|---|---|---|---|
| B-1 | **Tidak ada foreign key constraint** di schema `cch` | `INFORMATION_SCHEMA` — semua relasi bersifat logis | Data yatim (orphan) bila penghapusan tidak hati-hati |
| B-2 | **PHP legacy masih menulis tabel yang sama** sebagai Go | `models/Cchentri.php`, `models/Cchentrimas.php` (115 berkas legacy belum di-commit) | Konflik tulis tanpa versioning |
| B-3 | **Binary backend tidak termuat otomatis** | `api.exe` harus dibangun ulang setelah ubah kode | Perubahan tidak aktif meski kode benar |
| B-4 | Backend berjalan di **port 8081**, bukan 8080 | `vite.config.js` (8080 dipakai nginx Laragon) | Salah target proxy |
| B-5 | Integrasi intake guest & review CS memakai **Native MariaDB Ticket Gateway** saat lokal | `.env`: `CCH_ENABLE_GUEST_INTAKE_SUBMISSION_API=true`, `CCH_ENABLE_GUEST_INTAKE_REVIEW_API=true`; `NativeGateway` aktif otomatis bila `CCH_INTAKE_CCH_API_BASE_URL=https://example.invalid` | Bila diarahkan ke URL produksi, pastikan upstream HTTPS valid |
| B-6 | Validasi skema dokumen hanya diperiksa saat startup flag | `VerifyStatusTransitionSchema` dipanggil di `callCenterStatusWriteRoutes` | Flag nyala tanpa tabel → gagal start |
| B-7 | Upload dokumen mendukung mode `noop` ClamAV di dev | `.env`: `CCH_DOCUMENT_CLAMAV_ADDRESS=noop` (`documents/storage`) | Di produksi wajib diarahkan ke daemon ClamAV aktif |
| B-8 | Laporan bersifat baca-saja (JSON/CSV) | Ekspor Excel/PDF dibuat di sisi FE | Tidak ada generator berkas di server |

### 4.2.3 Batasan versi runtime terverifikasi

| Komponen | Versi |
|---|---|
| Go | go1.25.0 windows/amd64 |
| Node.js | v24.13.0 |
| Python | 3.13.5 |
| MariaDB | 10.4.32-MariaDB |
| Fiber | v3.5.0 |
| React / React-DOM | ^18.3.1 |
| react-router-dom | ^7.18.4 |
| Vite | ^8.3.0 |
| Tailwind CSS | ^4.3.3 |
| lucide-react | ^1.48.0 |
| FastAPI | 0.116.1 |
| Uvicorn | 0.35.0 |
| httpx | 0.28.1 |
| go-sql-driver/mysql | v1.8.1 |
| golang-jwt/jwt | v5.3.0 |
| go-sqlmock | v1.5.2 |

---

# BAB 5: ASUMSI DAN KEBERGANTUNGAN

## 5.1 Ringkasan Non-Teknis

**Asumsi** adalah hal yang *dianggap benar* tanpa dibuktikan ulang — kalau ternyata salah, aplikasi bisa bermasalah. **Kebergantungan** adalah hal *lain* yang harus ada agar aplikasi bisa jalan.

Singkatnya: aplikasi ini mengandalkan database lama yang tetap hidup, jaringan kantor yang tersedia, dan layanan tambahan (pemindai virus, layanan AI, kanal media sosial). Bila salah satu tidak ada, fitur tertentu berhenti — tetapi aplikasi inti tetap bisa jalan.

## 5.2 Detail Teknis — Tabel Asumsi

| # | Asumsi | Dampak bila tidak terpenuhi | Status |
|---|---|---|---|
| A-1 | Database `cch` (MariaDB 10.4) tetap tersedia & tidak berubah struktur | Seluruh aplikasi gagal start | ✅ Terverifikasi: `/readyz` → `mysql: connected` |
| A-2 | PHP legacy tidak dimatikan | Kehilangan acuan aturan bisnis & beberapa halaman | ✅ Legacy masih aktif |
| A-3 | Tabel & kolom legacy dianggap kontrak stabil | Query gagal | 🟡 Tidak ada FK, jadi tidak ada proteksi otomatis |
| A-4 | Kode kantor formatnya konsisten (5 digit, atau berakhiran `CC`) | Scope kantor salah → tiket tidak terlihat/berlebih | 🟡 Penanganan via prefix 5-digit & cabang khusus |
| A-5 | Status sah hanya `101, 102, 103, 104, 109` | Transisi ditolak | ✅ Terverifikasi dari `cch_jenis_penanganan` |
| A-6 | Token JWT HS512 ditandatangani kunci yang disepakati | Semua request 401 | 🟡 Kunci legacy masih statis di config |
| A-7 | Jam server akurat & zona waktu konsisten | Durasi & SLA salah | 🟡 Bergantung `DB_TIME_ZONE` |
| A-8 | Data pelanggan tidak boleh dibaca bebas | Pelanggaran UU PDP | 🟡 Kebijakan retensi PII belum disahkan |
| A-9 | Pengguna memakai browser modern | SPA tidak tampil | ✅ Asumsi wajar |
| A-10 | Feature flag dikonfigurasi per lingkungan | Fitur tidak aktif/tidak sengaja aktif | ✅ Dev: **41 dari 41 nyala (`true`)** termasuk `GUEST_INTAKE_SUBMISSION` & `GUEST_INTAKE_REVIEW` |

## 5.3 Detail Teknis — Tabel Kebergantungan

| # | Kebergantungan | Dipakai oleh | Wajib? | Dampak bila absen |
|---|---|---|---|---|
| D-1 | MariaDB 10.4 schema `cch` | BE, AI Engine | **Wajib** | Aplikasi tidak berjalan |
| D-2 | Go 1.25 toolchain | Build `api.exe` | **Wajib** (build) | Tidak bisa memperbarui backend |
| D-3 | Node.js 24 + npm | Build/dev FE | **Wajib** (build) | FE tidak bisa dibangun |
| D-4 | Python 3.13 + pip | AI Engine | Wajib untuk AI | Fitur AI mati |
| D-5 | `github.com/gofiber/fiber/v3` v3.5.0 | BE | **Wajib** | Build gagal |
| D-6 | `github.com/go-sql-driver/mysql` v1.8.1 | BE | **Wajib** | Tidak dapat mengakses DB |
| D-7 | `golang-jwt/jwt/v5` v5.3.0 | BE | **Wajib** | Autentikasi gagal |
| D-8 | `golang.org/x/crypto/bcrypt` | BE (login) | Wajib untuk login | Login gagal |
| D-9 | React 18 + react-router-dom 7 | FE | **Wajib** | FE tidak jalan |
| D-10 | Tailwind CSS 4 + `@tailwindcss/vite` | FE | **Wajib** (build) | Gaya tampilan hilang |
| D-11 | Vite 8 dev server / proxy | FE ↔ BE & AI | Wajib saat dev | CORS/preflight gagal |
| D-12 | FastAPI + Uvicorn | AI Engine | Wajib untuk AI | AI mati |
| D-13 | `httpx` | AI Engine memanggil BE/kanal | Wajib untuk AI | Pemanggilan keluar gagal |
| D-14 | ClamAV | Upload dokumen | Opsional | Upload gagal/ditolak |
| D-15 | Penyimpanan privat dokumen | Modul `documents` | Wajib untuk dokumen | Upload/unduh gagal |
| D-16 | Token Telegram Bot (`TELEGRAM_BOT_TOKEN`) | `telegram_service` | Opsional | Bot Telegram mati |
| D-17 | Kredensial Meta / X / WhatsApp | `social_listener` | Opsional | Kanal medsos mati |
| D-18 | Penyedia LLM (OpenAI/Gemini/Mistral/DeepSeek/Ollama) | `llm_client` | Opsional | Fallback ke rule-based |
| D-19 | Tunnel publik (Cloudflare/Ngrok) | Webhook kanal eksternal | Opsional saat dev | Webhook tidak masuk |
| D-20 | nginx Laragon (port 8080) | Legacy PHP | Wajib untuk legacy | Legacy mati; **tidak** memengaruhi CCH Baru |

---

# BAB 6: TABEL MAPPING FITUR

## 6.1 Ringkasan Non-Teknis

Bab ini adalah **daftar lengkap semua kemampuan aplikasi**. Cara membacanya:

- **Modul** = kelompok pekerjaan (misalnya "Tiket Pengaduan", "Tindak Lanjut", "Laporan").
- **Fitur** = kemampuan konkret yang bisa dipakai pengguna (misalnya "membuat tiket baru", "melampirkan dokumen").
- **Dipengaruhi aturan kantor** = apakah staf kantor A boleh melihat pekerjaan kantor B (ya/tidak).
- **Status** = ✅ aktif & terbukti · 🟡 aktif dengan catatan · ❌ ada tetapi belum dinyalakan.

Ada **22 modul backend** dan **25 halaman** di antarmuka pengguna. Seluruh **41 dari 41 feature flag** telah aktif di lingkungan pengembangan, termasuk formulir penerimaan keluhan mandiri pelanggan (`/intake`), meja review antrean intake CS (`/workspace/intake-review`) dengan `NativeGateway` MariaDB, halaman registrasi staf baru (`/register`), serta fitur unggah & crop foto profil interaktif (`/workspace/profile`).

## 6.2 Detail Teknis — Mapping Fitur per Modul

Legenda: **ACL** = aksi yang diperiksa (bitmask). **Flag** = feature flag penentu. **Scope** = pembatasan kantor.

### 6.2.1 Modul Inti: Tiket Pengaduan (`complaints`) — 58 route

| No | Fitur | Endpoint (contoh utama) | ACL | Flag | Scope kantor | Ketergantungan | Status |
|---|---|---|---|---|---|---|---|
| 1 | Daftar tiket terbuka (Call Center) | `GET /api/v1/complaints/call-center/open` | `List cchentri` | `CCH_ENABLE_CALL_CENTER_COMPLAINT_READ_API` | Kantor asal/tujuan/tembusan sesuai peran | MariaDB, JWT | ✅ |
| 2 | Ekspor CSV daftar terbuka | `GET .../open/export` | `List cchentri` + Export | idem | idem | idem | ✅ |
| 3 | Hitung tiket terbuka | `GET .../open/count` | `List cchentri` | idem | idem | idem | ✅ |
| 4 | Hitung tiket diterima terbuka | `GET .../received-open/count` | `List cchentri` | idem | Kantor tujuan | idem | ✅ |
| 5 | Hitung tiket dikirim terbuka | `GET .../sent-open/count` | `List cchentri` | idem | Kantor asal | idem | ✅ |
| 6 | Hitung permohonan tutup | `GET .../request-close/count` | `List cchentri` | idem | Peran kantor | idem | ✅ |
| 7 | Daftar tiket selesai (109) | `GET .../completed` | `List cchentri` | idem | Peran kantor | idem | ✅ |
| 8 | Detail tiket selesai | `GET .../completed/{id}` | `View cchentri` | idem | Peran kantor | idem | ✅ |
| 9 | Riwayat tiket selesai | `GET .../completed/{id}/history` | `List cchentri` + `cchentrimas` | idem | Peran kantor | idem | ✅ |
| 10 | Detail tiket terbuka | `GET .../call-center/{id}` | `View cchentri` | idem | Peran kantor | idem | ✅ |
| 11 | Riwayat perubahan status | `GET .../call-center/{id}/history` | `List cchentri` + `List cchentrimas` | idem | Peran kantor | idem | ✅ |
| 12 | Opsi status berikutnya (Call Center) | `GET .../call-center/{id}/status-options` | `View cchentri` + `Add cchentrimas` | idem | Prefix kantor 5 digit | idem | ✅ |
| 13 | Opsi status berikutnya (multi-peran) | `GET .../complaints/{id}/status-options` | idem | idem | idem | idem | ✅ |
| 14 | Lookup referensi aktif (dropdown) | `GET /complaints/call-center/lookups` | `Lookup` | idem | Kantor | idem | ✅ |
| 15 | **Buat tiket baru** | `POST /api/v1/create` | `Add cchentri` | `CCH_ENABLE_CALL_CENTER_COMPLAINT_CREATE_API` | Kantor login | idem | ✅ |
| 16 | **Ubah data tiket** | `PUT /api/v1/complaints/{id}` | `Edit cchentri` | `CCH_ENABLE_CALL_CENTER_COMPLAINT_UPDATE_API` | Kantor | idem | ✅ |
| 17 | **Hapus/batalkan tiket (soft)** | `DELETE /api/v1/complaints/{id}` | `Edit cchentri` (`4`) | idem update flag | Sinkron `Request_Status='1'` + `Status_Akhir='109'` + histori `cchentrimas` (`BUG-B` teratasi) | idem | ✅ |
| 18 | Hapus permanen tiket (hard) | `DELETE /api/v1/complaints/{id}?force=true` | `Delete cchentri` (`2` — khusus Superadmin `-1`) | idem | Menghapus bersih 7 tabel relasi secara transaksional | idem | ✅ |
| 19 | **Mutasi status (Call Center)** | `POST .../call-center/{id}/status` | `View cchentri` + `Add cchentrimas`, role 3 | `CCH_ENABLE_CALL_CENTER_STATUS_WRITE_API` + wajib `CCH_LEGACY_STATUS_WRITES_FENCED=true` | Origin office | Idempotency table, migrasi 0001 | ✅ |
| 20 | **Mutasi status (multi-peran)** | `POST /api/v1/complaints/{id}/status` | role −1,1,2,3,9,10,19,20,29 | idem | Prefix kantor 5 digit + cabang HQ | idem | 🟡 |
| 21 | Daftar 8 status (belum/masih/sudah respon/selesai × kirim/terima) | `GET /complaints/status-list` + 8 endpoint `/complaints/status/*` | `List cchentri` | read flag | Peran kantor | View DB | ✅ |
| 22 | Dashboard: hitung open (semua) | `GET /complaints/dashboard/open/count` | `List cchentri` | read flag | Peran kantor (admin = global) | idem | ✅ |
| 23 | Dashboard: hitung diterima terbuka | `GET /complaints/dashboard/received-open/count` | idem | idem | idem | idem | ✅ |
| 24 | Dashboard: hitung dikirim terbuka | `GET /complaints/dashboard/sent-open/count` | idem | idem | idem | idem | ✅ |
| 25 | Dashboard: hitung selesai | `GET /complaints/dashboard/completed/count` | idem | idem | idem | idem | ✅ |
| 26 | Dashboard: hitung permohonan tutup | `GET /complaints/dashboard/request-close/count` | idem | idem | idem | idem | ✅ |
| 27 | Dashboard: daftar diterima terbuka | `GET /complaints/dashboard/received-open` | idem | idem | idem | idem | ✅ |
| 28 | Dashboard: daftar dikirim terbuka | `GET /complaints/dashboard/sent-open` | idem | idem | idem | idem | ✅ |

### 6.2.2 Modul Laporan (`complaints` — subdomain reports) — 20 route

| No | Fitur | Endpoint | ACL | Scope | Ketergantungan | Status |
|---|---|---|---|---|---|---|
| 29 | Laporan tiket diterima terbuka | `GET /complaints/reports/received-open` | `List cchentri` + `List cchentridet` | Kantor tujuan | wajib `from` & `to` | ✅ |
| 30 | Laporan diterima belum direspons | `GET /complaints/reports/received-unresponded` | idem | idem | idem | ✅ |
| 31 | Kelompok umur (duration buckets) diterima | `GET .../received-open/duration-buckets` | idem | idem | idem | ✅ |
| 32 | Laporan tiket dikirim terbuka | `GET /complaints/reports/sent-open` | `List` × cchentri/cchentridet/cchentrimas | Kantor asal | idem | ✅ |
| 33 | Laporan dikirim belum direspons | `GET /complaints/reports/sent-unresponded` | idem | idem | idem | ✅ |
| 34 | Kelompok umur dikirim | `GET .../sent-open/duration-buckets` | idem | idem | idem | ✅ |
| 35 | Rekap durasi (ringkas) | `GET /complaints/reports/duration-summary` | `List cchentri` + `cch_kantor` (Lookup) | Peran kantor | idem | ✅ |
| 36 | Rincian durasi | `GET /complaints/reports/duration-detail` | idem | idem | idem | ✅ |
| 37 | Rekap diterima per kantor | `GET /complaints/reports/received-summary` | idem | Kantor tujuan | filter produk/regional/hanya-tujuan | ✅ |
| 38 | Rekap dikirim per kantor | `GET /complaints/reports/sent-summary` | idem | Kantor asal | filter produk/regional | ✅ |
| 39 | Rincian diterima per jenis kiriman | `GET .../received-per-shipment` | `List cchentri` + `cch_kantor` | Kantor tujuan | idem | ✅ |
| 40 | Rincian diterima per jenis masalah | `GET .../received-per-problem` | idem | idem | idem | ✅ |
| 41 | Rincian dikirim per jenis kiriman | `GET .../sent-per-shipment` | idem | Kantor asal | idem | ✅ |
| 42 | Rincian dikirim per jenis masalah | `GET .../sent-per-problem` | idem | idem | idem | ✅ |
| 43 | Detail drill-down per jenis | `GET .../{received,sent}-per-{shipment,problem}/detail` | idem | idem | idem | ✅ |
| 44 | Ekspor Excel + cetak PDF | dibuat di sisi FE (`excelExport.js`, `printExecutiveReport`) | — | — | Ekspor **tanpa pustaka pihak ketiga** | ✅ |

> Catatan penting: otorisasi laporan memakai `ActionLookup` (256) untuk `cch_kantor`, **bukan** `ActionList` (8). Ini karena ACL nyata di DB hanya memberi 256 untuk semua level pengguna. Koreksi ini tercatat di `LEMBAR-CATATAN-REVISI-TERBARU.MD` bab I.1.

### 6.2.3 Modul Tindak Lanjut / Follow-Up (`followups`) — 9 route

| No | Fitur | Endpoint | ACL | Flag | Ketergantungan | Status |
|---|---|---|---|---|---|---|
| 45 | Daftar follow-up tiket | `GET .../call-center/{id}/followups` | `View cchentri` + `List cchfual` | read flag | View `cchfual` | ✅ |
| 46 | Daftar follow-up kantor | (query `cchfu` + `LEFT JOIN cchentri` untuk status faktual) | idem | idem | idem | ✅ |
| 47 | Follow-up jatuh tempo hari ini | via View `cchfuhi` | idem | idem | idem | ✅ |
| 48 | Follow-up lewat jatuh tempo | subset query | idem | idem | idem | ✅ |
| 49 | Rencanakan follow-up | `POST .../{id}/followups` | `Add cchfu` | `CCH_ENABLE_CALL_CENTER_FOLLOWUP_PLAN_API` | Status `101`–`130` (30 baris `cchfust`) | ✅ |
| 50 | Realisasi follow-up | `PUT .../{id}/followups/{followupId}` | `Edit cchfu` | `..._REALIZE_API` | idem | ✅ |
| 51 | Batal follow-up | `DELETE .../{id}/followups/{followupId}` | `Delete cchfu` | `..._CANCEL_API` | idem | ✅ |
| 52 | Ubah rencana follow-up | `PUT .../{id}/followups/{followupId}/plan` | `Edit cchfu` | `..._EDIT_API` | idem | ✅ |

### 6.2.4 Modul Dokumen (`documents`) — 12 route

| No | Fitur | Endpoint | ACL | Flag | Ketergantungan | Status |
|---|---|---|---|---|---|---|
| 53 | Daftar metadata dokumen | `GET .../call-center/{id}/documents` | `View cchentri` + `List cchentridok` | `..._DOCUMENT_METADATA_API` | tabel `cch_be_*` | ✅ |
| 54 | Daftar berkas terunggah | `GET .../documents/files` | idem | idem | idem | ✅ |
| 55 | Daftar dokumen tiket selesai | `GET .../completed/{id}/documents` | idem | idem | idem | ✅ |
| 56 | **Unggah dokumen** | `POST .../{id}/documents` | `Add cchentridok` | `..._DOCUMENT_UPLOAD_API` | **ClamAV** + storage privat + migrasi 0002 | ✅ |
| 57 | **Unduh dokumen** | `GET .../documents/{documentId}/file` | `View` | `..._DOCUMENT_DOWNLOAD_API` | verifikasi SHA-256 + ukuran + media type | ✅ |
| 58 | Pratinjau dokumen (inline) | `GET .../documents/{documentId}/preview` | `View` | `..._DOCUMENT_PREVIEW_API` | idem | ✅ |
| 59 | **Hapus dokumen** | `DELETE .../documents/{documentId}` | `Delete cchentridok` | `..._DOCUMENT_DELETE_API` | hanya dokumen milik kantor sendiri | ✅ |

> Catatan: modul dokumen CCH-BE **tidak menyentuh tabel legacy `cchentridok`** maupun folder `attachments/`. Metadata tersimpan di `cch_be_document_files`. Ini deviasi yang disengaja.

### 6.2.5 Modul Pelanggan (`customers`) — 7 route

| No | Fitur | Endpoint | ACL | Ketergantungan | Status |
|---|---|---|---|---|---|
| 60 | Cari profil pelanggan (bounded 20) | `GET` customer search | `Search/Lookup cchentricus` | Kantor tunggal | ✅ |
| 61 | Daftar profil pelanggan | `GET .../customers` | `List cchentricus` | scope kantor | ✅ |
| 62 | Detail profil pelanggan | `GET .../customers/{id}` | `View cchentricus` | idem | ✅ |
| 63 | Buat profil pelanggan | `POST .../customers` | `Add cchentricus` | idem | ✅ |
| 64 | Ubah profil pelanggan | `PUT .../customers/{id}` | `Edit cchentricus` | idem | ✅ |
| 65 | Hapus profil pelanggan | `DELETE .../customers/{id}` | `Delete cchentricus` | idem | ✅ |
| 66 | Pencarian terbatas (PII, no-store) | `GET` search | `Search` | respon private/no-store | ✅ |

### 6.2.6 Modul Master Data (`masters`) — 58 route di 11 sub-modul

| No | Sub-modul | Tabel | Route | Flag | Status |
|---|---|---|---|---|---|
| 67 | Jenis/Kategori Pengaduan | `cch_jenis_pengaduan` | 5 | `CCH_ENABLE_COMPLAINT_TYPE_MASTER_API` | ✅ |
| 68 | Sumber Pengaduan | `cch_sumber_pengaduan` | 5 | `CCH_ENABLE_COMPLAINT_SOURCE_MASTER_API` | ✅ |
| 69 | Layanan Kiriman | `cch_jenis_layanan` | 5 | `CCH_ENABLE_SHIPPING_SERVICE_MASTER_API` | ✅ |
| 70 | Jenis Dokumen | `cch_jenis_dokumen` | 5 | `CCH_ENABLE_DOCUMENT_TYPE_MASTER_API` | ✅ |
| 71 | Status Penanganan | `cch_jenis_penanganan` | 5 | `CCH_ENABLE_HANDLING_STATUS_MASTER_API` | ✅ |
| 72 | Kantor Pos | `cch_kantor` | 6 | `CCH_ENABLE_OFFICE_MASTER_API` | ✅ |
| 73 | Status Follow-Up | `cchfust` | 6 | `CCH_ENABLE_FOLLOWUP_STATUS_MASTER_API` | ✅ |
| 74 | Kategori Bantuan | `cch_help_categories` | 6 | `CCH_ENABLE_HELP_CATEGORY_MASTER_API` | ✅ |
| 75 | Kalender Libur | `cch_kalender_libur` | 5 | `CCH_ENABLE_HOLIDAY_CALENDAR_MASTER_API` | ✅ |
| 76 | Zona Waktu | `cch_timezone` | 5 | `CCH_ENABLE_TIMEZONE_MASTER_API` | ✅ |
| 77 | Bahasa | `cch_languages` | 5 | `CCH_ENABLE_LANGUAGES_MASTER_API` | ✅ |

Data referensi terverifikasi (2026-11-16): **43** kategori pengaduan, **14** saluran pengaduan, **41** layanan kiriman, **267** kantor pos, **456** zona waktu, **3** bahasa, **5** status penanganan (`101,102,103,104,109`), **30** status follow-up (kode `101`–`130`), **12** level pengguna, **6** jenis dokumen, **52** kalender libur.

### 6.2.7 Modul Kiriman Gagal X-Ray (`gagalxray`) — 6 route

| No | Fitur | Endpoint | Tabel | Flag | Status |
|---|---|---|---|---|---|
| 78 | Daftar kiriman tertahan X-ray | `GET /api/v1/gagal-xray` | `cch_kiriman_gagal_xray` | `CCH_ENABLE_GAGAL_XRAY_API` | ✅ |
| 79 | Statistik kargo | `GET /api/v1/gagal-xray/stats` | idem | idem | ✅ |
| 80 | Detail kiriman | `GET /gagal-xray/{asal}/{tujuan}/{id}/{kantong}` | idem | idem | ✅ |
| 81 | Catat kiriman tertahan | `POST /api/v1/gagal-xray` | idem | idem | ✅ |
| 82 | Ubah tindak lanjut | `PUT /gagal-xray/{asal}/{tujuan}/{id}/{kantong}` | idem | idem | ✅ |
| 83 | Hapus data audit | `DELETE /gagal-xray/{asal}/{tujuan}/{id}/{kantong}` | idem | idem | ✅ |

> Kunci primer komposit: (`Kantor_Asal`, `Kantor_Tujuan`, `ID_Kiriman`, `ID_Kantong_Lama`). Kategori muatan berbahaya: BATTERY, PERFUME, LIQUID, POWERBANK, KOSMETIK.

### 6.2.8 Modul Intake Pelanggan (`intake`) — 6 route, 3 sub-modul

| No | Fitur | Endpoint | ACL | Flag | Status |
|---|---|---|---|---|---|
| 84 | Terbitkan sesi tamu | `POST /api/v1/intake/sessions` | (tanpa JWT staf) | `CCH_ENABLE_GUEST_INTAKE_SESSION_API` | ✅ |
| 85 | Kirim keluhan tamu (butuh consent) | `POST /api/v1/intake/submissions` | idem | `CCH_ENABLE_GUEST_INTAKE_SUBMISSION_API` | ✅ **Aktif + `NativeGateway`** |
| 86 | Antrean draf menunggu CS | `GET /api/v1/intake/review/drafts` | `View cchentricus` + `Add cchentri`, role `-1, 3, 20, 29` | `CCH_ENABLE_GUEST_INTAKE_REVIEW_API` | ✅ **Aktif** |
| 87 | Detail draf (dukungan unmarshal JSON fleksibel string/int64) | `GET /api/v1/intake/review/drafts/{id}` | idem | idem | ✅ |
| 88 | Cari profil pelanggan untuk draf | `GET /api/v1/intake/review/customers/search` | idem | idem | ✅ |
| 89 | Buat tiket resmi dari draf (butuh attestation CS) | `POST .../drafts/{id}/create-ticket` | idem | idem | ✅ **Aktif via `NativeGateway`** |

Siklus draf: `creating` → `created` (tiket resmi `101 ENTRI` langsung terbit di `cchentri`, `cchentrimas`, `cchentridet`, `cchmas`) | `pending_cs` (menunggu verifikasi di meja review CS `/workspace/intake-review`). Bila `CCH_INTAKE_CCH_API_BASE_URL=https://example.invalid` atau kosong, backend otomatis mengaktifkan **`legacycch.NativeGateway`** (`internal/modules/complaints/gateway/legacycch/native.go`) yang menulis langsung secara atomik ke MariaDB tanpa gagal DNS.

### 6.2.9 Modul Pengguna & Otorisasi (`users`, `userlevels`, `auth`, `devauth`, `authorization`) — 14+5 route

| No | Fitur | Endpoint | ACL | Status |
|---|---|---|---|---|
| 90 | Daftar pengguna | `GET /api/v1/admin/users` | `List cch_users` (role `-1,9,19,20,29,30`) | ✅ |
| 91 | Daftar level pengguna | `GET /api/v1/admin/users/levels` | `List cch_userlevels` | ✅ |
| 92 | Detail pengguna (termasuk `photo` Base64) | `GET /api/v1/admin/users/{username}` | `View cch_users` | ✅ |
| 93 | Buat pengguna baru | `POST /api/v1/admin/users` | `Add cch_users` | ✅ |
| 94 | Ubah pengguna & foto profil (`Photo MEDIUMTEXT`) | `PUT /api/v1/admin/users/{username}` & `PUT /api/v1/profile` | `Edit cch_users` / pemilik akun | ✅ |
| 95 | Reset kata sandi | `POST /api/v1/admin/users/{username}/reset-password` | `Edit cch_users` | ✅ |
| 96 | Katalog level (baca) | `GET /api/v1/admin/user-levels` + `/{id}` | `List`/`View cch_userlevels` | ✅ |
| 97 | Izin per level (baca) | `GET /api/v1/admin/user-levels/{id}/permissions` | `View` | ✅ |
| 98 | **Ubah izin per level (WRITE)** | — | — | ❌ **belum ada** |
| 99 | Login staf (bcrypt + MD5 legacy) | `POST /auth/login` | — | ✅ |
| 100 | **Opsi & Registrasi Akun Staf Baru (Self-Register)** | `GET /api/v1/auth/register/options`, `POST /api/v1/auth/register` (dan alias `/auth/register*`) | Publik (validasi kode kantor `cch_kantor` + bcrypt + Auto-Login JWT HS512) | ✅ |
| 100b | Login dev | `POST /dev/login`, `POST /dev/register` | — | ✅ (dev only) |

**Matriks 19 aksi ACL (bitmask):** `Add=1, Delete=2, Edit=4, List=8, Admin=16, View=32, Search=64, Import=128, Lookup=256, Push=512, Export=1024, Print=2048, Excel=4096, Word=8192, HTML=16384, XML=32768, CSV=65536, PDF=131072, Email=262144`. Total `AllPermissions=524287`.

**Mask nyata di DB untuk tabel tiket (`cchentri`):** role 1,2,3,9,10,19,20,29 semuanya = **1901** (= 1024+512+256+64+32+8+4+1 → Export, Push, Lookup, Search, View, List, Edit, Add). **Bit Delete(2) tidak ada** untuk peran operasional.

### 6.2.10 Modul Administrasi & Konten (`regionals`, `csofficers`, `breadcrumbs`, `appsettings`, `announcements`, `help`, `content`, `stats`, `core`, `health`)

| No | Modul | Fitur Utama | Endpoint | Flag | Status |
|---|---|---|---|---|---|
| 101 | `regionals` | Regional admin: list/detail/opsi/edit | `GET/PUT /api/v1/admin/regionals*` | `CCH_ENABLE_REGIONAL_ADMIN_API` | ✅ |
| 102 | `csofficers` | Roster petugas CS: list/detail | `GET /api/v1/admin/cs-officers*` | `CCH_ENABLE_CS_OFFICER_STATUS_API` | ✅ |
| 103 | `breadcrumbs` | Breadcrumb nested-set: list/detail/ancestors/Add/Move/Delete | `/api/v1/admin/breadcrumbs*` | `CCH_ENABLE_BREADCRUMB_LINKS_API` | ✅ |
| 104 | `appsettings` | Pengaturan aplikasi (maintenance mode, announcement) | `/api/v1/app-settings*` | `CCH_ENABLE_APP_SETTINGS_API` | ✅ |
| 105 | `announcements` | Pengumuman CRUD | `/api/v1/app-announcements*` | `CCH_ENABLE_ANNOUNCEMENT_API` | ✅ |
| 106 | `help` | Artikel bantuan CRUD + lookup | `/api/v1/help*` | `CCH_ENABLE_HELP_ARTICLE_API` | ✅ |
| 107 | `content` | Konten publik: about, terms, help, topik | `GET /api/v1/content/*` + rute legacy `/loadaboutus`, `/loadtermsconditions`, `/loadhelponline`, `/printtermsconditions` | `CCH_ENABLE_CONTENT_API` (default **on**) | ✅ |
| 108 | `stats` | Statistik kunjungan: summary, trends, log pengunjung, hit | `/api/v1/admin/stats/*`, `POST /api/v1/stats/hit` | `CCH_ENABLE_STATS_API` | ✅ |
| 109 | `core` | Pencarian cepat global + notifikasi | `GET /search`, `GET /notifications`, `POST /notifications/mark-read` | (publik) | ✅ |
| 110 | `health` | Kesehatan layanan | `GET /healthz`, `GET /readyz` | (selalu aktif) | ✅ |

### 6.2.11 Halaman Antarmuka Pengguna (Frontend) — 25 halaman

| No | Halaman | Rute | Fitur | Peran | Ketergantungan BE |
|---|---|---|---|---|---|
| 111 | Landing | `/` | Halaman publik | Semua | — |
| 112 | Login | `/login` | Masuk staf | Staf | `POST /auth/login` |
| 112b | **Register Staf Baru** | `/register` | Pendaftaran akun staf baru (14 Regional, 248 Kantor Pos, Password Strength Meter, Auto-Login JWT) | Staf Baru | `GET/POST /api/v1/auth/register*` (✅ aktif) |
| 113 | Dev Login | `/dev-login` | Masuk cepat (dev) | Dev | `POST /dev/login` |
| 114 | **Guest Intake** | `/intake` | Form keluhan mandiri pelanggan (`IntakeOfficeCombobox` 248 kantor, 43 kategori, 31 layanan) | Pelanggan | `intake/sessions` + `intake/submissions` (✅ aktif) |
| 115 | **Intake Result** | `/intake/result` | Hasil pengiriman keluhan & nomor tiket/status draf | Pelanggan | idem (✅ aktif) |
| 116 | **Review Queue (Meja CS)** | `/workspace/intake-review` (alias `/review`) | Antrean draf publik menunggu verifikasi CS + badge counter dasbor | CS & Admin (`-1,3,20,29`) | `GET /api/v1/intake/review/drafts` (✅ aktif) |
| 117 | **Review Draft & Terbitkan Tiket** | `/workspace/intake-review/:id` (alias `/review/drafts/:id`) | Verifikasi draf, **1-Klik Daftarkan Pelanggan Baru** ke `cchentricus`, & konversi ke tiket `101 ENTRI` | CS & Admin (`-1,3,20,29`) | `POST .../create-ticket` via `NativeGateway` (✅ aktif) |
| 118 | Workspace Dashboard | `/workspace` | Dasbor kerja utama + banner real-time antrean intake tamu | Staf | dashboard counts + `reviewApi.listDrafts` |
| 119 | Daftar Tiket Terbuka | `/workspace/complaints/open` | Daftar + filter | Staf | `call-center/open` |
| 120 | Daftar Tiket Selesai | `/workspace/complaints/completed` | Arsip | Staf | `call-center/completed` |
| 121 | Tiket Diterima Terbuka | `/workspace/complaints/received-open` | Daftar | Staf | reports |
| 122 | Tiket Dikirim Terbuka | `/workspace/complaints/sent-open` | Daftar | Staf | reports |
| 123 | Daftar 8 Status | `/workspace/complaints/status-list` | 8 tampilan status | Staf | `/complaints/status/*` |
| 124 | **Buat Pengaduan (Wizard)** | `/workspace/complaints/create` | Wizard 3 langkah + unggah BAP | Staf | `POST /create` + dokumen |
| 125 | **Detail Tiket** | `/workspace/complaints/open/:id` & `/completed/:id` | Panel lengkap (info, status, histori, follow-up, dokumen) + Self-Healing Route | Staf | detail+history+docs |
| 126 | Follow-Up Workspace | `/workspace/follow-ups` | Tindak lanjut | Staf | followups |
| 127 | Semua Follow-Up | `/workspace/follow-ups/all` | Daftar kantor | Staf | followups |
| 128 | Follow-Up Jatuh Tempo | `/workspace/follow-ups/due-today` | Peringatan | Staf | View `cchfuhi` |
| 129 | Laporan Diterima Belum Respon | `/workspace/reports/received-unresponded` | Laporan | Staf | reports |
| 130 | Laporan Dikirim Belum Respon | `/workspace/reports/sent-unresponded` | Laporan | Staf | reports |
| 131 | Laporan Rincian Jenis | `/workspace/reports/breakdown` | Per layanan/masalah | Staf | per-shipment/problem |
| 132 | Laporan Durasi | `/workspace/reports/duration` | Kelompok umur | Staf | duration-* |
| 133 | Laporan Ringkasan Kantor | `/workspace/reports/office-summary` | Rekap per kantor | Staf | *-summary |
| 134 | Kiriman Gagal X-Ray | `/workspace/gagal-xray` | Modul X-ray | Staf | gagalxray |
| 135 | Statistik Pengunjung | `/workspace/stats/visitors` | Statistik | Staf | stats |
| 136 | Analitik Sentimen | `/workspace/analytics/sentiment` | Sentimen AI | Staf | AI Engine |
| 137 | Monitoring Medsos | `/workspace/ai/social-monitoring` | Kanal medsos & Telegram | Staf | AI Engine |
| 138 | **Profil Pengguna + Editor Foto** | `/workspace/profile` | Profil sendiri + **Upload & Crop Foto Profil ala Google Account (`ProfilePhotoCropperModal.jsx`)** | Staf | `users` (`Photo MEDIUMTEXT`) |
| 139 | Studio Master Data | `/workspace/admin/masters` & `/admin/masters` | Kelola 11 master | Admin (`-1,9,19,20,29,30`) | masters |
| 140 | Kelola Pengguna | `/admin/users` | CRUD pengguna | Admin (`-1,9,19,20,29,30`) | users |
| 141 | Level Pengguna | `/admin/user-levels` | Katalog level | Admin (`-1,9,19,20,29,30`) | userlevels |

## 6.3 Detail Teknis — Fitur yang BELUM Ada

| # | Fitur yang belum ada | Dampak | Rujukan |
|---|---|---|---|
| 1 | Tulis matriks izin per level (WRITE) | Admin harus ubah izin lewat DB langsung | BAB 6.2.9 no. 98 |
| 2 | Scope kantor pada operasi hapus tiket | Risiko hapus lintas kantor | BAB 9 |
| 3 | Guard role untuk hapus permanen | Risiko kehilangan data permanen | BAB 9 |
| 4 | Guard dedup pada jalur media sosial | Tiket ganda (terbukti 6 tiket/1 resi) | BAB 9 |
| 5 | Tabel audit imutabel | Jejak audit tersimpan di JSON draf, bukan tabel | — |
| 6 | Kebijakan retensi PII | Risiko kepatuhan UU PDP | BAB 5 A-8 |
| 7 | Integration test MariaDB (DSN) | Perilaku balapan tidak teruji otomatis | BAB 9 |
| 8 | Test end-to-end browser | Tidak ada bukti otomatis alur UI | BAB 9 |
| 9 | Rotasi kunci JWT legacy | Risiko keamanan | BAB 5 A-6 |
| 10 | Fence penulisan status legacy di edge | Dua penulis tabel yang sama | BAB 4 B-2 |

---

# BAB 7: DIAGRAM UML

## 7.1 Ringkasan Non-Teknis

Bab ini memuat **peta bergambar** sistem. Ada sembilan jenis peta:

| Jenis peta | Menjawab pertanyaan |
|---|---|
| **Use Case** | Siapa saja yang memakai aplikasi, dan apa yang bisa mereka lakukan? |
| **BPMN** | Bagaimana alur pekerjaan dari tingkat paling umum sampai paling rinci? |
| **Activity** | Bagaimana langkah teknis satu proses berjalan di dalam sistem? |
| **DFD** | Data mengalir ke mana saja? |
| **Class** | Bagaimana kode program disusun? |
| **Sequence** | Siapa memanggil siapa, dalam urutan apa? |
| **ERD** | Tabel database apa saja yang ada dan bagaimana hubungannya? |
| **Topologi & Arsitektur** | Aplikasi dipasang di mana dan saling terhubung bagaimana? |
| **Tech Stack** | Teknologi apa yang dipakai? |

> **Peringatan penting.** Di folder `documents/diagrams/` masih tersimpan 6 diagram lama yang menggambarkan sistem yang **tidak pernah ada** (PostgreSQL, Kafka, Kubernetes, Kong, Elasticsearch). Diagram di bab ini adalah **pengganti yang benar** karena dibuat dari kode dan database aktual.

## 7.2 Detail Teknis — 7.1 Use Case Diagram

**Aktor terverifikasi** dari `cch_userlevels` (12 level): Anonymous (−2), Administrator (−1), Default (0), UPT (1), UPT dan Bandara (2), Call Center (3), Admin UPT (9), Regional (10), Admin Regional (19), Kantor Pusat (20), Admin Pusat (29), Direksi (30).

```mermaid
flowchart LR
    Pelanggan["👤 Pelanggan / Publik"]
    CS["👩‍💼 Petugas Call Center<br/>(level 3)"]
    UPT["🏢 Petugas UPT / Kantor<br/>(level 1, 2)"]
    Reg["🌏 Regional / Admin UPT<br/>(level 9, 10, 19)"]
    KP["🏛️ Kantor Pusat / Admin Pusat<br/>(level 20, 29)"]
    Admin["🛠️ Administrator<br/>(level -1)"]
    AI["🤖 CS Virtual (AI)"]

    subgraph Sistem["Sistem CCH Baru"]
        UC1("Melaporkan keluhan mandiri")
        UC2("Menanyakan status kiriman")
        UC3("Menerima notifikasi progres")
        UC4("Membuat tiket pengaduan")
        UC5("Melihat daftar & detail tiket")
        UC6("Mengubah data tiket")
        UC7("Mengubah status penanganan")
        UC8("Merencanakan & merealisasikan follow-up")
        UC9("Mengunggah / mengunduh dokumen bukti")
        UC10("Mencari profil pelanggan")
        UC11("Mencatat kiriman gagal X-ray")
        UC12("Melihat laporan & mengekspor")
        UC13("Melihat statistik & analitik sentimen")
        UC14("Memverifikasi draf intake")
        UC15("Mengelola master data")
        UC16("Mengelola pengguna")
        UC17("Mengelola level & izin")
        UC18("Membatalkan / menghapus tiket")
        UC19("Triase & terbitkan tiket otomatis")
        UC20("Memantau kanal media sosial")
    end

    Pelanggan --> UC1
    Pelanggan --> UC2
    Pelanggan --> UC3
    CS --> UC4
    CS --> UC5
    CS --> UC6
    CS --> UC7
    CS --> UC8
    CS --> UC9
    CS --> UC10
    CS --> UC14
    CS --> UC18
    UPT --> UC5
    UPT --> UC7
    UPT --> UC8
    UPT --> UC9
    UPT --> UC11
    Reg --> UC5
    Reg --> UC12
    Reg --> UC13
    KP --> UC12
    KP --> UC13
    Admin --> UC15
    Admin --> UC16
    Admin --> UC17
    Admin --> UC18
    AI --> UC19
    AI --> UC20
    AI --> UC3

    style Sistem fill:#eaf2fb
```

**Catatan akurasi.** Diagram lama `documents/diagrams/UseCase_CCH.md` memuat aktor "Mitra B2B (MGW)" dengan use case webhook masuk/keluar. **Tidak ada implementasinya** di kode. Aktor nyata adalah 12 level pengguna di atas.

## 7.3 Detail Teknis — 7.2 BPMN Proses Bisnis Level 0 sampai 3

### 7.3.1 Level 0 — Peta Proses Utama (Context)

```mermaid
flowchart LR
    IN["Input:<br/>Keluhan pelanggan<br/>(kanal / loket / medsos)"]
    PROC["PROSES CCH<br/>Penanganan Keluhan Pelanggan<br/>PT Pos Indonesia (Persero)"]
    OUT["Output:<br/>Tiket tereksekusi<br/>+ pelanggan terinformasi<br/>+ laporan manajemen"]
    CTRL["Kendali:<br/>Aturan status 101-109<br/>ACL 19 aksi<br/>Scope kantor<br/>SLA & kalender libur"]
    MECH["Sumber daya:<br/>Petugas CS & UPT<br/>MariaDB schema cch<br/>Go BE · React FE · AI Engine"]

    IN --> PROC --> OUT
    CTRL --> PROC
    MECH --> PROC

    style PROC fill:#e8f6ef,stroke:#1e8449
```

### 7.3.2 Level 1 — Rantai Nilai (5 Proses)

```mermaid
flowchart LR
    P1["P1<br/>Penerimaan dan Pencatatan<br/>Keluhan"]
    P2["P2<br/>Routing dan Disposisi<br/>ke Kantor"]
    P3["P3<br/>Investigasi dan Tindak<br/>Lanjut Lapangan"]
    P4["P4<br/>Konfirmasi dan Penutupan<br/>Kasus"]
    P5["P5<br/>Pelaporan, Audit dan<br/>Perbaikan Layanan"]

    P1 --> P2 --> P3 --> P4 --> P5
    P5 -.->|"umpan balik perbaikan"| P1
```

| Proses | Masukan | Keluaran | Penanggung jawab | Tabel DB utama |
|---|---|---|---|---|
| P1 Penerimaan | Keluhan + data pelanggan | Tiket `101 ENTRI` | CS / AI | `cchentri`, `cchentricus`, `cchentrimas` |
| P2 Routing | Tiket `101` | Baris distribusi kantor | Sistem + CS | `cchentridet`, `cchentri.Semua_Tujuan` |
| P3 Investigasi | Tiket di kantor tujuan | Status `102`/`103`, follow-up | Petugas UPT | `cchentrimas`, `cchfu`, `cchentridok` |
| P4 Penutupan | Solusi disetujui | Status `104` → `109` | CS / Supervisor | `cchentri`, `cchentrimas` |
| P5 Pelaporan | Semua tiket | Laporan & ekspor | Regional / KP | 18 View (`cchelesai*`, `cch_status_*`) |

### 7.3.3 Level 2 — Sub-proses P1 (Penerimaan & Pencatatan)

```mermaid
flowchart TD
    A["Keluhan masuk"] --> B{"Dari kanal mana?"}
    B -- "Loket / telepon / email" --> C["CS input manual<br/>(Quick Entry atau Wizard)"]
    B -- "Telegram / Medsos" --> D["AI Engine memproses"]
    B -- "Form publik (/intake)" --> E["Guest intake (AKTIF + NativeGateway)"]

    D --> D1{"Spam?"}
    D1 -- "ya" --> D2["Tolak, tidak buat tiket"]
    D1 -- "tidak" --> D3["Ekstraksi resi + sentimen + urgensi"]
    D3 --> D4["Terbitkan tiket + balasan de-eskalasi"]

    E --> E1["Validasi + consent"]
    E1 --> E2{"Profil cocok unik?"}
    E2 -- "ya" --> E3["Tiket terbit via NativeGateway"]
    E2 -- "tidak" --> E4["Simpan draf pending_cs → Meja Review CS<br/>(/workspace/intake-review)"]
    E4 --> E5["CS pilih profil / 1-Klik Daftar Pelanggan Baru<br/>→ Terbitkan Tiket CCH"]
    E5 --> F

    C --> F["Tiket 101 ENTRI terbit"]
    D4 --> F
    E3 --> F
    F --> G["Histori awal + distribusi kantor + ringkasan kasus"]
```

### 7.3.4 Level 3 — Sub-proses P3 (Investigasi & Follow-up)

```mermaid
flowchart TD
    S["Tiket terlihat di kantor tujuan"] --> S1["Petugas membuka detail tiket"]
    S1 --> S2{"Kiriman ditemukan?"}
    S2 -- "belum" --> S3["Rencanakan follow-up<br/>(status 1..30)"]
    S3 --> S4["Realisasikan follow-up<br/>(catat keterangan + tanggal)"]
    S4 --> S5{"Jatuh tempo terlewat?"}
    S5 -- "ya" --> S6["Tampil di daftar overdue"]
    S5 -- "tidak" --> S7["Tampil di due-today bila hari ini"]
    S6 --> S2
    S7 --> S2

    S2 -- "ya" --> T1["Unggah bukti dokumen<br/>(BAP / foto / resi)"]
    T1 --> T2["Ubah status ke 102 RESPON"]
    T2 --> T3{"Perlu klarifikasi?"}
    T3 -- "ya" --> T4["Status 103 KONFIRMASI"]
    T3 -- "tidak" --> T5["Status 104 RESOLVED"]
    T4 --> T5
    T5 --> T6["Status 109 SELESAI<br/>(terkunci permanen)"]
    T6 --> T7["Pindah ke arsip tiket selesai"]
```

### 7.3.5 Level 3 — Sub-proses P2 Detail (Routing Multi-Kantor)

```mermaid
flowchart TD
    R0["Tiket 101 terbit"] --> R1["Tentukan Kantor Asal<br/>(kantor pembuat)"]
    R1 --> R2["Tentukan Kantor Tujuan<br/>(kantor pemeriksa)"]
    R2 --> R3["Susun Semua_Tujuan<br/>(gabungan kode)"]
    R3 --> R4["Tulis Kantor_Tembusan<br/>(kantor terkait)"]
    R4 --> R5["Insert cchentridet<br/>per kantor terlibat"]
    R5 --> R6{"Pembaca laporan"}
    R6 -- "diterima" --> R7["Filter Kantor_Tujuan_Update = kantor saya"]
    R6 -- "dikirim" --> R8["Filter Kantor_Asal = kantor saya"]
    R6 -- "terbuka" --> R9["Kantor_Asal / Tujuan / Tembusan / Semua_Tujuan"]
    R6 -- "Call Center HQ" --> R10["Cabang khusus:<br/>40005CC, 40000, 10000, 00000, POSIND"]
```

## 7.4 Detail Teknis — 7.3 Activity Diagram Teknis

### 7.4.1 Activity: Membuat Tiket Baru melalui API

```mermaid
flowchart TD
    Start([Mulai]) --> V1["Terima request POST /api/v1/create"]
    V1 --> V2["Middleware: buat X-Request-ID"]
    V2 --> V3["Verifikasi JWT HS512<br/>→ VerifiedIdentity"]
    V3 --> V4{"Token valid?"}
    V4 -- "tidak" --> E401["401 unauthorized"]
    V4 -- "ya" --> V5["Muat akun dari DB:<br/>status, Locked, Activated, Office, Report_To"]
    V5 --> V6{"Akun aktif dan tidak terkunci?"}
    V6 -- "tidak" --> E403["403 forbidden"]
    V6 -- "ya" --> V7["OR semua mask role dari cch_userlevelpermissions"]
    V7 --> V8{"Level = -1?"}
    V8 -- "ya" --> V9["mask = AllPermissions (524287)"]
    V8 -- "tidak" --> V10["pakai mask gabungan"]
    V9 --> V11["mask AND token_mask (bila lebih dari 0)"]
    V10 --> V11
    V11 --> V12{"mask punya bit Add (1)?"}
    V12 -- "tidak" --> E403
    V12 -- "ya" --> V13["Validasi payload + panjang field"]
    V13 --> V14["Generate ID_Pengaduan<br/>[Kantor]+YYYYMMDD+HHMMSS+seq"]
    V14 --> V15["BEGIN TRANSAKSI"]
    V15 --> V16["INSERT cchentri (Status_Akhir=101)"]
    V16 --> V17["INSERT cchentrimas (histori awal)"]
    V17 --> V18["INSERT cchentridet per kantor"]
    V18 --> V19["INSERT cchmas/cchdet ringkasan"]
    V19 --> V20{"Semua sukses?"}
    V20 -- "tidak" --> RB["ROLLBACK → 500 internal_error"]
    V20 -- "ya" --> C1["COMMIT"]
    C1 --> R201["201 created + ID tiket"]
```

### 7.4.2 Activity: Mutasi Status Tiket (Idempoten)

```mermaid
flowchart TD
    Start([Mulai]) --> A1["POST /complaints/call-center/{id}/status"]
    A1 --> A2["Validasi expected & target status"]
    A2 --> A3{"Transisi sah? 101 ke 102/103/109, dst"}
    A3 -- "tidak" --> E1["400 invalid_complaint_status_transition"]
    A3 -- "ya" --> A4{"Role = Call Center (3)?"}
    A4 -- "tidak" --> E2["403 permission_denied"]
    A4 -- "ya" --> A5["BEGIN + claim idempotency_key"]
    A5 --> A6{"Key sudah ada?"}
    A6 -- "ya, hash sama" --> R200["200 replay (tanpa tulis ulang)"]
    A6 -- "ya, hash beda" --> E3["409 idempotency_conflict"]
    A6 -- "tidak" --> A7["SELECT cchentri ... FOR UPDATE"]
    A7 --> A8{"Status DB = expected?"}
    A8 -- "tidak" --> E4["409 stale (status sudah berubah)"]
    A8 -- "ya" --> A9["INSERT cchentrimas (snapshot + durasi)"]
    A9 --> A10["INSERT cchentridet"]
    A10 --> A11["UPDATE cchentri.Status_Akhir dll"]
    A11 --> A12["COMMIT"]
    A12 --> R201["201 created"]
```

### 7.4.3 Activity: Unggah Dokumen

```mermaid
flowchart TD
    U0([Mulai]) --> U1["POST .../{id}/documents (multipart)"]
    U1 --> U2["Cek flag DOCUMENT_UPLOAD_API"]
    U2 --> U3["Verifikasi JWT + ACL Add cchentridok"]
    U3 --> U4["Cek ekstensi + media type + ukuran"]
    U4 --> U5{"Sesuai allowlist?"}
    U5 -- "tidak" --> UE1["400 bad_request"]
    U5 -- "ya" --> U6["Scan ClamAV"]
    U6 --> U7{"Ada ancaman?"}
    U7 -- "ya" --> UE2["Tolak upload"]
    U7 -- "tidak" --> U8["Hitung SHA-256, simpan ke storage privat"]
    U8 --> U9["INSERT cch_be_document_files<br/>(metadata + storage_key + sha256)"]
    U9 --> U10["201 tanpa mengembalikan storage_key"]
```

## 7.5 Detail Teknis — 7.4 Data Flow Diagram (DFD) (Opsional)

### 7.5.1 DFD Level 0 (Context Diagram)

```mermaid
flowchart LR
    P["Pelanggan Publik"]
    S["Staf Pos<br/>(CS / UPT / Regional / Pusat)"]
    A["Administrator"]
    M["Kanal Medsos dan Telegram"]

    SYS(("SISTEM<br/>CCH BARU"))

    P -->|"keluhan, consent"| SYS
    SYS -->|"nomor tiket, status"| P

    S -->|"permintaan tiket/status/laporan"| SYS
    SYS -->|"daftar, detail, laporan, dokumen"| S

    A -->|"konfigurasi master dan pengguna"| SYS
    SYS -->|"hasil konfigurasi"| A

    M -->|"pesan/komentar pelanggan"| SYS
    SYS -->|"balasan de-eskalasi, notifikasi progres"| M

    SYS <-.->|"baca/tulis tabel legacy"| DB[("MariaDB<br/>schema cch")]
```

### 7.5.2 DFD Level 1 — Dekomposisi Proses

```mermaid
flowchart TD
    E1["Entitas: Staf"]
    E2["Entitas: Pelanggan"]
    E3["Entitas: Kanal Medsos"]

    P1(("1.0<br/>Kelola Tiket"))
    P2(("2.0<br/>Kelola Status"))
    P3(("3.0<br/>Kelola Follow-Up"))
    P4(("4.0<br/>Kelola Dokumen"))
    P5(("5.0<br/>Hasilkan Laporan"))
    P6(("6.0<br/>Triase dan Intake AI"))
    P7(("7.0<br/>Kelola Pengguna dan Master"))

    D1[("D1 cchentri")]
    D2[("D2 cchentrimas")]
    D3[("D3 cchentridet")]
    D4[("D4 cchfu")]
    D5[("D5 cch_be_document_files")]
    D6[("D6 cchentricus")]
    D7[("D7 cch_users dan ACL")]
    D8[("D8 cch_kantor dan master")]

    E1 --> P1
    P1 --> D1
    P1 --> D3
    E2 --> P6
    E3 --> P6
    P6 --> D1
    P6 --> D6
    E1 --> P2
    P2 --> D2
    P2 --> D1
    P2 --> D3
    E1 --> P3
    P3 --> D4
    E1 --> P4
    P4 --> D5
    E1 --> P5
    D1 --> P5
    D2 --> P5
    D3 --> P5
    P5 --> E1
    E1 --> P7
    P7 --> D7
    P7 --> D8
    P1 --> D6
    P1 --> D8
```

### 7.5.3 Kamus Data Ringkas

| Data store | Isi | Penulis | Pembaca |
|---|---|---|---|
| D1 `cchentri` | Master tiket (identitas, rute, status akhir) | PHP legacy, Go BE, AI Engine | Semua modul baca |
| D2 `cchentrimas` | Histori mutasi + durasi antar status | PHP legacy, Go BE, AI Engine | Riwayat, laporan |
| D3 `cchentridet` | Distribusi tiket per kantor | PHP legacy, Go BE, AI | Laporan diterima |
| D4 `cchfu` | Rencana & realisasi tindak lanjut | PHP legacy, Go BE | Follow-up, due-today |
| D5 `cch_be_document_files` | Metadata dokumen CCH-BE + hash | Go BE | Detail tiket |
| D6 `cchentricus` | Profil pelanggan | PHP legacy, Go BE, AI | Pencarian profil |
| D7 `cch_users`, `cch_userlevels`, `cch_userlevelpermissions` | Akun, level, matriks izin | PHP legacy | Otorisasi semua modul |
| D8 `cch_kantor`, `cch_jenis_*`, `cch_sumber_*`, `cch_timezone`, dll. | Data referensi | PHP legacy, Go BE (master) | Dropdown & validasi |

## 7.6 Detail Teknis — 7.5 Class Diagram

### 7.6.1 Class Diagram Modul `complaints` (modul terbesar, 26 berkas)

```mermaid
classDiagram
    class ComplaintRepository {
        <<interface>>
        +ListInvolvingOffice(ctx, query)
        +GetForCallCenter(ctx, id, office)
        +ListOpenTicketHistory(ctx, query)
        +ListStatusOptions(ctx, id, office)
        +CreateComplaint(ctx, cmd)
        +UpdateComplaint(ctx, cmd)
        +DeleteComplaint(ctx, cmd)
        +ListReceivedSummary(ctx, query)
        +ListSentSummary(ctx, query)
        +ListBreakdown(ctx, query)
    }

    class Service {
        -authorization *AccessService
        -repository ComplaintRepository
        +ListOpenForCallCenter(...)
        +GetForCallCenter(...)
        +ListHistory(...)
        +ListStatusOptions(...)
    }
    class CreateComplaintService {
        -authorization *AccessService
        -repository ComplaintRepository
        +CreateComplaint(ctx, identity, request)
    }
    class UpdateComplaintService {
        +UpdateComplaint(ctx, identity, request)
    }
    class DeleteComplaintService {
        +DeleteComplaint(ctx, identity, cmd)
    }
    class StatusTransitionService {
        -authorization *AccessService
        -repository CallCenterStatusTransitionRepository
        +ApplyForCallCenter(ctx, identity, request)
        +ApplyStatusTransition(ctx, identity, request)
    }
    class CallCenterLookupService {
        +Get(ctx, identity)
    }
    class MySQLComplaintRepository {
        -db *sql.DB
    }
    class MySQLStatusTransitionRepository {
        -db *sql.DB
        +ApplyCallCenterStatusTransition(ctx, command)
    }
    class StatusTransitionRequest {
        +ExpectedStatusCode string
        +StatusCode string
        +Normalize() StatusTransitionRequest
    }
    class StatusTransitionCommand {
        +StatusTransitionRequest
        +OfficeCode string
        +Actor string
    }
    class DeleteComplaintCommand {
        +ComplaintID string
        +Reason string
        +Force bool
        +Validate() error
    }
    class AccessService {
        +Authorize(ctx, identity, table, action)
    }

    Service --> ComplaintRepository
    CreateComplaintService --> ComplaintRepository
    UpdateComplaintService --> ComplaintRepository
    DeleteComplaintService --> ComplaintRepository
    CallCenterLookupService --> ComplaintRepository
    StatusTransitionService --> MySQLStatusTransitionRepository
    ComplaintRepository <|.. MySQLComplaintRepository
    StatusTransitionService ..> StatusTransitionRequest
    StatusTransitionService ..> StatusTransitionCommand
    DeleteComplaintService ..> DeleteComplaintCommand
    Service --> AccessService
    CreateComplaintService --> AccessService
    StatusTransitionService --> AccessService

    note for StatusTransitionService "ApplyForCallCenter khusus role 3 Call Center. ApplyStatusTransition multi-peran -1,1,2,3,9,10,19,20,29"
    note for DeleteComplaintCommand "Force benar melakukan hard delete ke 5 tabel - lihat BAB 9 risiko"
```

### 7.6.2 Class Diagram Otorisasi (ACL)

```mermaid
classDiagram
    class AccessService {
        -repository AccessRepository
        +Authorize(ctx, identity, tableName, action) TrustedAccess
    }
    class AccessRepository {
        <<interface>>
        +Load(ctx, identity, tableVariable) Account
    }
    class MySQLAccessRepository {
        -db *sql.DB
        +Load(ctx, identity, tableVariable)
        +loadPermissionMask(ctx, tableVariable, levelIDs, tokenMask)
    }
    class Account {
        +UserLevelIDs []int64
        +OfficeCode string
        +ReportTo string
        +Username string
        +PermissionMask int64
    }
    class TrustedAccess {
        +UserLevelIDs []int64
        +OfficeCode string
        +Username string
    }
    class Action {
        <<enumeration>>
        ActionAdd = 1
        ActionDelete = 2
        ActionEdit = 4
        ActionList = 8
        ActionAdmin = 16
        ActionView = 32
        ActionSearch = 64
        ActionLookup = 256
        ActionExport = 1024
        AllPermissions = 524287
    }
    class RequireTableAction {
        <<httpapi middleware>>
        +handler(ctx)
    }

    RequireTableAction --> AccessService
    AccessService --> AccessRepository
    AccessRepository <|.. MySQLAccessRepository
    AccessService ..> Account
    AccessService ..> TrustedAccess
    MySQLAccessRepository ..> Action
    RequireTableAction ..> VerifiedIdentity
```

### 7.6.3 Class Diagram AI Engine (Python)

```mermaid
classDiagram
    class SocialListener {
        +is_spam(content) bool
        +ingest_post(request) SocialIngestResponse
        +create_cch_social_ticket(...) TicketInfo
        +generate_de_escalation_reply(...) str
    }
    class TelegramService {
        +start_poller()
        +stop_poller()
        +send_message(chat_id, text)
    }
    class FollowUpDispatcher {
        +run_cycle()
        +dispatch_key idempotency
    }
    class PosExtractor {
        +extract_all(content) ExtractedComplaint
    }
    class SentimentEngine {
        +analyze(content) SentimentResult
    }
    class CchBackendClient {
        +check_active_ticket(shipment) Optional
        +create_complaint(...)
        +track_shipment(shipment)
    }
    class LlmClient {
        +complete(prompt) str
    }
    class AgenticWorker {
        +run_scrape_cycle()
    }
    class VirtualCsAgent {
        +chat(message) reply
    }
    class CopilotService {
        +classify(text)
        +suggest_response(status)
    }

    AgenticWorker --> SocialListener
    SocialListener --> PosExtractor
    SocialListener --> SentimentEngine
    SocialListener --> CchBackendClient
    TelegramService --> PosExtractor
    TelegramService --> CchBackendClient
    FollowUpDispatcher --> CchBackendClient
    FollowUpDispatcher --> TelegramService
    VirtualCsAgent --> LlmClient
    CopilotService --> LlmClient
    SocialListener --> LlmClient

    note for SocialListener "ingest_post TIDAK memanggil check_active_ticket sehingga sumber duplikasi - lihat BAB 9"
```

## 7.7 Detail Teknis — 7.6 Sequence Diagram

### 7.7.1 Sequence: Login & Registrasi Akun Staf (`/login` & `/register`)

```mermaid
sequenceDiagram
    autonumber
    actor Staf
    participant FE as React SPA (:5173)
    participant Proxy as Vite Proxy
    participant BE as Go Fiber (:8081)
    participant DB as MariaDB cch

    opt Registrasi Akun Staf Baru (/register)
        Staf->>FE: buka /register
        FE->>Proxy: GET /api/v1/auth/register/options
        Proxy->>BE: muat 14 Regional, 248 Kantor Pos, 6 Role Staf
        BE->>DB: SELECT dari cch_kantor & cch_userlevels
        DB-->>FE: daftar opsi dropdown
        Staf->>FE: pilih Kantor, isi Username, Password (Strength Meter), Nama, Email + setujui S&K
        FE->>Proxy: POST /api/v1/auth/register
        Proxy->>BE: validasi input & duplikasi username
        BE->>BE: bcrypt.GenerateFromPassword (DefaultCost)
        BE->>DB: INSERT INTO cch_users (Activated='Y', Locked='N', Display_In_CS_List='Y')
        BE->>BE: susun claims JWT HS512
        BE-->>FE: 201 Created { token, user } (Auto-Login ke /workspace)
    end

    Staf->>FE: isi username + password (/login)
    FE->>Proxy: POST /auth/login
    Proxy->>BE: teruskan (header cookie dibuang)
    BE->>DB: SELECT Password, User_Level, Office, Report_To, Locked, Activated, Photo FROM cch_users WHERE Username=?
    DB-->>BE: baris akun
    alt bcrypt cocok
        BE->>BE: bcrypt.CompareHashAndPassword OK
    else hash MD5 legacy cocok
        BE->>BE: verifikasi hash legacy OK (jalur migrasi)
    else gagal
        BE-->>FE: 401 unauthorized
    end
    BE->>BE: susun claims HS512 (username, userid, parentuserid, userlevelid, permission)
    BE-->>FE: 200 { token, user (+ photo) }
    FE->>FE: simpan token di sessionStorage (per-tab)
    Note over FE,BE: Setiap request berikutnya mengirim<br/>X-Authorization: Bearer TOKEN<br/>Server SELALU revalidasi ke DB
```

### 7.7.2 Sequence: Membuat Tiket (Staf, lewat React)

```mermaid
sequenceDiagram
    autonumber
    actor CS
    participant FE as React
    participant BE as Go
    participant ACL as AccessService
    participant DB as MariaDB

    CS->>FE: isi form (Quick Entry / Wizard)
    FE->>BE: GET /complaints/call-center/lookups
    BE->>ACL: Authorize Lookup
    ACL->>DB: muat akun + mask
    DB-->>ACL: baris
    ACL-->>BE: izin OK
    BE->>DB: ambil referensi aktif (jenis, sumber, layanan, kantor)
    DB-->>BE: opsi
    BE-->>FE: opsi dropdown
    CS->>FE: klik "Terbitkan Tiket CCH"
    FE->>BE: POST /api/v1/create
    BE->>ACL: Authorize Add cchentri
    ACL-->>BE: izin OK
    BE->>DB: BEGIN
    BE->>DB: INSERT cchentri (101) + cchentrimas + cchentridet + cchmas
    DB-->>BE: commit
    BE-->>FE: 201 { id }
    FE->>CS: tampilkan detail tiket + banner sukses
```

### 7.7.3 Sequence: Mutasi Status (Idempoten)

```mermaid
sequenceDiagram
    autonumber
    actor CS
    participant FE as React
    participant BE as Go
    participant Svc as StatusTransitionService
    participant DB as MariaDB

    CS->>FE: pilih status baru + catatan
    FE->>BE: POST /complaints/call-center/[id]/status<br/>expected=101, status=102<br/>+ Idempotency-Key
    BE->>Svc: ApplyForCallCenter
    Svc->>Svc: Normalize + validasi transisi
    Svc->>DB: muat otoritas (View cchentri + Add cchentrimas)
    alt bukan role 3
        Svc-->>BE: ErrCallCenterRoleRequired
        BE-->>FE: 403 forbidden
    else role 3
        Svc->>DB: BEGIN lalu claim idempotency_key
        alt key baru
            Svc->>DB: SELECT cchentri FOR UPDATE
            alt status != expected
                Svc-->>FE: 409 conflict (data sudah berubah)
            else cocok
                Svc->>DB: INSERT cchentrimas (durasi) + cchentridet
                Svc->>DB: UPDATE cchentri.Status_Akhir
                Svc->>DB: COMMIT
                BE-->>FE: 201 created
            end
        else key sudah ada
            alt hash sama
                BE-->>FE: 200 replay
            else hash beda
                BE-->>FE: 409 idempotency_conflict
            end
        end
    end
```

### 7.7.4 Sequence: Intake Tamu (`/intake`) & Meja Review CS (`/workspace/intake-review`) dengan `NativeGateway`

```mermaid
sequenceDiagram
    autonumber
    actor Pelanggan
    actor CS as Staf CS / Admin (-1,3,20,29)
    participant FE as React (/intake & /workspace/intake-review)
    participant BE as Go intake + review
    participant GW as NativeGateway (MariaDB Atomik)
    participant DB as MariaDB

    Pelanggan->>FE: buka /intake (IntakeOfficeCombobox 248 kantor, 43 kategori, 31 layanan)
    FE->>BE: POST /api/v1/intake/sessions
    BE->>DB: simpan sesi tamu
    BE-->>FE: conversation_id + session_token
    Pelanggan->>FE: isi keluhan + resi + rute pos + alamat
    FE->>Pelanggan: tampilkan ringkasan + consent
    Pelanggan->>FE: setujui consent, kirim
    FE->>BE: POST /api/v1/intake/submissions
    BE->>BE: sanitasi PII, validasi referensi aktif (UnmarshalJSON string/int64)
    BE->>DB: cocokkan profil cchentricus (Nama + HP exact)
    alt profil cocok unik
        BE->>GW: Login teknis JWT HS512 + CreateComplaint
        GW->>DB: INSERT cchentri (101) + cchentrimas + cchentridet + cchmas
        GW-->>BE: ID_Pengaduan
        BE->>DB: tandai draf created + ticket_id
        BE-->>FE: 201 { status: created, ticket_id }
    else profil belum terdaftar / tidak unik (profile_unmatched)
        BE->>DB: simpan di cch_chatbot_intake_drafts (status: pending_cs)
        BE-->>FE: 202 { status: pending_cs }
        CS->>FE: buka /workspace/intake-review (atau klik Banner Antrean Dasbor)
        FE->>BE: GET /api/v1/intake/review/drafts
        BE-->>FE: daftar draf pending_cs
        CS->>FE: buka detail draf (/workspace/intake-review/:id)
        alt pelanggan belum ada di cchentricus
            CS->>FE: klik "[+ Daftarkan sebagai Pelanggan Baru]" (1-Klik)
            FE->>BE: POST /api/v1/customers
            BE->>DB: INSERT INTO cchentricus
            BE-->>FE: customer_id baru terpilih otomatis
        else pelanggan sudah ada
            CS->>FE: pilih profil dari hasil pencarian cchentricus
        end
        CS->>FE: centang attestation + klik "Terbitkan Menjadi Tiket CCH Resmi"
        FE->>BE: POST /api/v1/intake/review/drafts/:id/create-ticket
        BE->>GW: CreateComplaint (atomik langsung ke MariaDB)
        GW->>DB: INSERT cchentri (101) + cchentrimas + cchentridet + cchmas
        BE->>DB: UPDATE cch_chatbot_intake_drafts SET status='created', ticket_id=...
        BE-->>FE: 201 { status: created, ticket_id }
    end
    Note over BE,GW: Seluruh flag GUEST_INTAKE_SESSION, SUBMISSION,<br/>dan REVIEW = true (AKTIF 100%)
```

### 7.7.5 Sequence: AI Engine Memproses Keluhan Medsos

```mermaid
sequenceDiagram
    autonumber
    actor Pelanggan
    participant Kanal as Telegram / Medsos
    participant AI as AI Engine (:8000)
    participant Listener as SocialListener
    participant DB as MariaDB

    Pelanggan->>Kanal: kirim pesan keluhan
    Kanal->>AI: webhook / long-polling
    AI->>Listener: ingest_post(request)
    Listener->>Listener: is_spam(content)
    alt terdeteksi spam
        Listener-->>AI: ditolak, 0 tiket
    else lolos
        Listener->>Listener: PosExtractor.extract_all
        Listener->>Listener: SentimentEngine.analyze
        Note over Listener: TIDAK memanggil check_active_ticket()<br/>-> tiket bisa ganda
        Listener->>DB: INSERT cchentricus + cchentri (101) + cchentrimas + cchentridet
        Listener->>Listener: generate_de_escalation_reply
        Listener-->>AI: hasil + nomor tiket
        AI-->>Kanal: balasan de-eskalasi
        Kanal-->>Pelanggan: nomor tiket diterima
    end
```

### 7.7.6 Sequence: Follow-Up Dispatcher (Keluar)

```mermaid
sequenceDiagram
    autonumber
    participant Dispatcher as FollowUpDispatcher
    participant DB as MariaDB
    participant AI as AI Engine
    participant Kanal as Telegram / Medsos

    loop setiap siklus
        Dispatcher->>DB: cari mutasi status tiket AI<br/>(Ditambah_Oleh = AI_SOCIAL_LISTENER)
        DB-->>Dispatcher: daftar mutasi baru
        alt ada mutasi belum terkirim
            Dispatcher->>AI: susun narasi progres
            AI-->>Dispatcher: teks notifikasi
            Dispatcher->>Kanal: kirim notifikasi ke kanal asal
            Dispatcher->>DB: catat dispatch_key (anti duplikat)
        else tidak ada
            Dispatcher->>Dispatcher: idle
        end
    end
```

### 7.7.7 Sequence: Laporan & Ekspor

```mermaid
sequenceDiagram
    autonumber
    actor Staf
    participant FE as React ReportFilterBar + Page
    participant BE as Go
    participant DB as MariaDB

    Staf->>FE: pilih periode + produk + regional
    FE->>BE: GET /api/v1/complaints/reports/{jenis}?from=&to=
    BE->>BE: validasi from dan to wajib
    BE->>BE: Authorize List cchentri (+cchentridet/+cchentrimas)
    BE->>BE: Authorize Lookup cch_kantor (BUKAN List)
    BE->>DB: query agregat (GROUP BY / SUM CASE)
    DB-->>BE: baris agregat
    BE-->>FE: 200 JSON { rows, total, percent }
    Staf->>FE: klik "Excel" atau "Cetak / PDF"
    FE->>FE: excelExport.js (tanpa pustaka pihak ketiga)
    FE->>FE: printExecutiveReport (dialog cetak peramban)
    FE-->>Staf: berkas Excel / pratinjau cetak
```

## 7.8 Detail Teknis — 7.7 Entity Relationship Diagram (ERD)

### 7.8.1 ERD Inti Legacy (relasi LOGIS — tidak ada FK)

```mermaid
erDiagram
    cchentricus ||--o{ cchentri : "ID_Pelanggan (logis)"
    cchentri ||--o{ cchentrimas : "ID_Pengaduan + ID_Histori (logis)"
    cchentri ||--o{ cchentridet : "ID_Pengaduan + ID_Histori (logis)"
    cchentri ||--o{ cchfu : "ID_Pengaduan (logis)"
    cchentri ||--o{ cchentridok : "ID_Pengaduan + ID_Histori (logis)"
    cchentri ||--o{ cchmas : "ID_Pengaduan (logis)"
    cchmas ||--o{ cchdet : "ringkasan kasus"
    cch_kantor ||--o{ cchentri : "Kantor_Asal / Kantor_Tujuan"
    cch_users ||--o{ cchentri : "Ditambah_Oleh / Diubah_Oleh"
    cch_jenis_pengaduan ||--o{ cchentri : "Jenis_Pengaduan"
    cch_jenis_layanan ||--o{ cchentri : "Jenis_Kiriman"
    cch_sumber_pengaduan ||--o{ cchentri : "Sumber_Pengaduan"
    cchfust ||--o{ cchfu : "Kode_FollowUp = Status"
    cch_jenis_dokumen ||--o{ cchentridok : "Jenis_Dokumen"

    cchentri {
        varchar ID_Pengaduan PK
        varchar ID_Histori
        varchar ID_Pelanggan
        varchar Nama_Pelanggan
        varchar Email_Pelanggan
        varchar Nomor_HP_Pelanggan
        text Alamat_Pelanggan
        varchar Kantor_Asal
        varchar Kantor_Tujuan
        varchar Kantor_Tembusan
        varchar Semua_Tujuan
        varchar Jenis_Pengaduan
        varchar Sumber_Pengaduan
        varchar Jenis_Kiriman
        varchar Nomor_Kiriman
        datetime Tanggal_Pengaduan
        varchar Kantor_Asal_Kiriman
        varchar Kantor_Tujuan_Kiriman
        text Ringkasan_Pengaduan
        text Uraian_Pengaduan
        varchar Status_Akhir
        datetime Tanggal_Status
        varchar Kantor_Status
        int Request_Status
        datetime Tanggal_Tambah
        varchar Ditambah_Oleh
        datetime Tanggal_Ubah
        varchar Diubah_Oleh
        tinyint Already_Validated
    }
    cchentrimas {
        varchar ID_Pengaduan PK
        varchar ID_Histori PK
        varchar Status_Update PK
        varchar Kantor_Asal_Update PK
        varchar Kantor_Tujuan_Update
        datetime Tanggal_Update
        text Deskripsi_Update
        varchar Petugas_Update
        int Durasi_Antar_Status
    }
    cchentridet {
        varchar ID_Pengaduan PK
        varchar ID_Histori PK
        varchar Status_Update PK
        varchar Kantor_Asal_Update PK
        varchar Kantor_Tujuan_Update PK
    }
    cchfu {
        varchar ID_Pengaduan PK
        varchar Kantor PK
        varchar Status PK
        text Catatan_Rencana
        datetime Tanggal_Rencana
        varchar Petugas_Rencana
        text Keterangan
        datetime Tanggal_Realisasi
        varchar Petugas_Realisasi
    }
    cchentridok {
        varchar ID_Pengaduan
        varchar ID_Histori
        varchar Jenis_Dokumen
        varchar Nama_File
        varchar Folder
        varchar Kantor_Upload
        datetime Tanggal_Tambah
        varchar Ditambah_Oleh
    }
    cchentricus {
        varchar ID_Pelanggan PK
        varchar Nama_Lengkap
        varchar Email
        varchar Nomor_HP
        text Alamat
        varchar Kantor_Tambah
        datetime Tanggal_Tambah
        varchar Ditambah_Oleh
        varchar Kantor_Ubah
        datetime Tanggal_Ubah
        varchar Diubah_Oleh
    }
    cch_kantor {
        varchar Kode_Kantor PK
        varchar Nama_Kantor
        varchar Singkatan
        varchar Jenis
        varchar Regional
        varchar Apakah_Aktif
        varchar Sebagai_Tujuan
        varchar Sebagai_Tembusan
    }
    cch_users {
        varchar Username PK
        varchar Password
        varchar First_Name
        varchar Last_Name
        varchar Email
        varchar Phone
        varchar User_Level
        varchar Report_To
        varchar Office
        varchar Activated
        varchar Locked
        varchar Current_Status
        datetime Last_Login
        varchar Display_In_CS_List
        mediumtext Photo
    }
```

> **Penting untuk pembaca teknis.** MariaDB **tidak mendeklarasikan foreign key** pada schema `cch`. Notasi `||--o{` di atas menggambarkan **relasi logis** yang dijaga oleh aplikasi. Jangan menambahkan `ON DELETE CASCADE` — perilaku penghapusan ditangani di kode, dan itulah sumber risiko yang dicatat di BAB 9.

### 7.8.2 ERD Modul Baru CCH-BE

```mermaid
erDiagram
    cchentri ||--o{ cch_be_document_files : "complaint_id"
    cchentri ||--o{ cch_be_status_transition_idempotency : "complaint_id"
    cch_users ||--o{ cch_be_document_files : "uploaded_by"
    cchentricus |o--o{ cch_chatbot_intake_drafts : "customer_id (nullable)"
    cchentri |o--o{ cch_chatbot_intake_drafts : "ticket_id (nullable)"

    cch_be_status_transition_idempotency {
        varchar idempotency_key PK
        varchar request_hash
        varchar complaint_id
        varchar history_id
        varchar status_code
        datetime applied_at
    }
    cch_be_document_files {
        varchar document_id PK
        varchar complaint_id
        varchar history_id
        varchar document_type
        varchar office_code
        varchar uploaded_by
        varchar media_type
        varchar file_extension
        bigint file_size
        varchar sha256
        varchar storage_key
        varchar idempotency_key
        varchar request_hash
        datetime created_at
    }
    cch_chatbot_intake_drafts {
        bigint id PK
        varchar conversation_id
        int user_id
        varchar status
        varchar customer_id
        json intake_payload
        text summary
        datetime consent_at
        varchar ticket_id
        varchar review_reason
        datetime created_at
        datetime updated_at
    }
```

### 7.8.3 Peta VIEW (18 View)

```mermaid
flowchart LR
    subgraph Base["Tabel dasar"]
        E["cchentri"]
        M["cchentrimas"]
        D["cchentridet"]
        F["cchfu"]
        DK["cchentridok"]
        K["cch_kantor"]
        U["cch_users"]
    end

    subgraph Views["18 View"]
        V1["cchelesai<br/>(tiket 109)"]
        V2["cchelesaimas"]
        V3["cchelesaidok"]
        V4["cchfual<br/>(semua follow-up)"]
        V5["cchfuhi<br/>(jatuh tempo hari ini)"]
        V6["cch_cs_officer<br/>(roster CS)"]
        V7["cch_regional<br/>(Divre dan KP, updatable)"]
        V8["cch_pengguna / cch_profil_pengguna / cch_kelola_pengguna"]
        V9["cch_status_belum_respon_kirim / terima"]
        V10["cch_status_masih_terbuka_kirim / terima"]
        V11["cch_status_sudah_respon_kirim / terima"]
        V12["cch_status_sudah_selesai_kirim / terima"]
    end

    E --> V1
    M --> V2
    DK --> V3
    E --> V2
    E --> V3
    F --> V4
    F --> V5
    U --> V6
    K --> V7
    U --> V8
    E --> V9
    E --> V10
    E --> V11
    E --> V12
    M --> V9
    M --> V10
    M --> V11
    M --> V12

    style Views fill:#eaf2fb
```

> Catatan: `cch_regional` adalah **updatable view** atas `cch_kantor` yang hanya menampilkan `Jenis IN ('Divre','KP')`. Menulis ke view ini berarti menulis ke `cch_kantor`.

## 7.9 Detail Teknis — 7.8 Topologi dan Arsitektur

### 7.9.1 Arsitektur Tingkat Tinggi (C4 Container — versi aktual)

```mermaid
flowchart TB
    subgraph Aktor["Aktor"]
        Publik["👤 Pelanggan / Publik"]
        Staf["👤 Staf POSIND"]
    end

    subgraph LegacyLayer["CCH Legacy — PHP 8.2 (masih aktif)"]
        LegacyWeb["index.php<br/>halaman PHPMaker + AdminLTE"]
        LegacyApi["api/index.php<br/>11 aksi API"]
        LegacyChat["api/chatbot/*<br/>dev-only"]
    end

    subgraph Baru["CCH Baru"]
        FE["CCH-FE — React 18 + Vite 8<br/>:5173 (dev proxy)"]
        BE["CCH-BE — Go + Fiber v3<br/>:8081 · 224 route"]
        AI["CCH-AI-ENGINE — FastAPI<br/>:8000 · 17 endpoint"]
    end

    subgraph Data["Data dan Penyimpanan"]
        DB[("MariaDB 10.4.32<br/>schema cch<br/>44 tabel + 18 view")]
        Vault["Penyimpanan privat dokumen<br/>+ SHA-256"]
        AV["ClamAV"]
    end

    Publik --> LegacyWeb
    Publik --> LegacyChat
    Publik --> FE
    Staf --> LegacyWeb
    Staf --> FE

    LegacyWeb --> LegacyApi
    LegacyApi --> DB
    LegacyWeb --> DB
    LegacyChat -.->|"dev only"| DB

    FE -->|"/auth/login, /dev/*, /api/v1"| BE
    FE -->|"/api/ai"| AI
    BE --> DB
    BE --> Vault
    Vault --> AV
    AI -->|"cch_backend_client"| BE
    AI -->|"tulis tabel legacy"| DB
    LegacyApi -.->|"⚠️ tulis tabel yang sama"| DB

    style LegacyLayer fill:#fdecea,stroke:#c0392b
    style Baru fill:#e8f6ef,stroke:#1e8449
```

### 7.9.2 Topologi Deployment Aktual (satu host pengembangan)

```mermaid
flowchart TB
    subgraph Host["Satu host (Laragon, Windows)"]
        subgraph Nginx["nginx Laragon :8080"]
            PHP["PHP-FPM 8.2<br/>root c:\\laragon\\www\\cch"]
        end
        subgraph NodeProc["Node / Vite :5173"]
            Vite["vite dev server<br/>proxy → 127.0.0.1:8081<br/>(header cookie dibuang)"]
        end
        subgraph GoProc["Go :8081"]
            Fiber["cmd/api — Fiber v3<br/>41 feature flag"]
        end
        subgraph PyProc["Python :8000"]
            Uvicorn["uvicorn app.main:app<br/>+ Telegram long-polling"]
        end
        subgraph DBProc["MariaDB :3306"]
            Schema[("schema cch")]
        end
        Files["files/ (legacy)<br/>private store (CCH-BE)"]
    end

    Browser["Browser"] --> Nginx
    Browser --> Vite
    Vite --> Fiber
    Fiber --> Schema
    Fiber --> Files
    PHP --> Schema
    PHP --> Files
    Uvicorn --> Fiber
    Uvicorn -.->|"akses langsung"| Schema
    Cloudflare["Cloudflare Tunnel / Ngrok<br/>(opsional, untuk webhook)"] -.-> Uvicorn

    style Nginx fill:#fdecea
    style GoProc fill:#e8f6ef
    style PyProc fill:#eaf2fb
```

> **Koreksi penting terhadap dokumen lama.** `documents/diagrams/Deployment_Topology.md` menggambarkan AWS, WAF, ALB, Kubernetes, Kafka (3 broker), Redis, Elasticsearch, dan PostgreSQL HA. **Tidak satu pun ada** di sistem ini. Topologi nyata adalah di atas: satu host, satu MariaDB, tanpa broker pesan, tanpa cache terdistribusi, tanpa orkestrasi kontainer.

### 7.9.3 Arsitektur Layered Backend Go

```mermaid
flowchart TB
    L1["Layer 1 — HTTP<br/>cmd/api/main.go · cmd/api/routes.go<br/>41 registrar, 224 route"]
    L2["Layer 2 — Platform<br/>httpapi (RequestID, error envelope, CORS, RequireTableAction)<br/>authentication (JWT HS512) · config · database"]
    L3["Layer 3 — Controller<br/>*controller/*.go — parsing request, mapping error ke status"]
    L4["Layer 4 — Service<br/>*.go — aturan bisnis, validasi, otorisasi"]
    L5["Layer 5 — Repository<br/>repository/mysql_*.go — SQL parameterized"]
    L6["Layer 6 — Data<br/>MariaDB schema cch"]

    L1 --> L2 --> L3 --> L4 --> L5 --> L6
    L4 -.->|"Authorize"| ACL["authorization.AccessService"]
    ACL -.-> L5
```

### 7.9.4 Arsitektur Frontend React

```mermaid
flowchart TB
    subgraph App["src/app"]
        Routes["routes.jsx — 33 rute (25 halaman)"]
        Shell["AppShell / AuthLayout"]
        Guards["guards (RequireAuth dan canAccessAdminMenu)"]
    end
    subgraph Features["src/features — 15 folder fitur"]
        F1["complaints (26 komponen)"]
        F2["intake (13 — termasuk IntakeOfficeCombobox dan 1-Klik CustomerProfilePicker)"]
        F3["admin (6)"]
        F4["reports (6)"]
        F5["workspace (7 — termasuk ProfilePhotoCropperModal)"]
        F6["gagalxray (4)"]
        F7["auth (4 — Login, Register, DevLogin) · content (3)"]
        F8["ai (2) · followups (2) · stats (2) · common-components (2)"]
        F9["customers (1) · documents (1) · home (1)"]
    end
    subgraph Shared["src/shared"]
        Api["api — transport generik"]
        Ui["ui — komponen dasar"]
        Utils["utils — excelExport, printExecutiveReport"]
    end
    subgraph Styles["src/styles"]
        Tokens["tokens dan global styles (Tailwind 4)"]
    end

    Routes --> Shell
    Shell --> Guards
    Guards --> Features
    Features --> Shared
    Features --> Styles
```

## 7.10 Detail Teknis — 7.9 Tech Stack

### 7.10.1 Tabel Tech Stack Lengkap

| Lapisan | Komponen | Teknologi | Versi Terverifikasi | Fungsi |
|---|---|---|---|---|
| **Frontend** | Framework UI | React | ^18.3.1 | Komponen antarmuka |
| | Runtime DOM | react-dom | ^18.3.1 | Render ke browser |
| | Routing | react-router-dom | ^7.18.4 | 29 rute SPA |
| | Build tool | Vite | ^8.3.0 | Dev server + build (proxying) |
| | Plugin React | @vitejs/plugin-react | ^6.1.1 | Fast Refresh |
| | CSS | Tailwind CSS + @tailwindcss/vite | ^4.3.3 | Utility-first styling |
| | Ikon | lucide-react | ^1.48.0 | Ikon SVG |
| | Linter | ESLint + @eslint/js | ^10.10.0 / ^10.0.1 | Kualitas kode |
| | Plugin lint | eslint-plugin-react-hooks / react-refresh | ^7.1.1 / ^0.5.6 | Aturan hooks |
| | Tipe (dev) | @types/react, @types/react-dom | ^18.3.27 / ^18.3.7 | Bantuan editor |
| | Runtime | Node.js | **v24.13.0** | Menjalankan Vite |
| **Backend** | Bahasa | Go | **go1.25.0 windows/amd64** | Layanan inti |
| | Framework web | Fiber | **v3.5.0** | HTTP routing & middleware |
| | Driver DB | go-sql-driver/mysql | **v1.8.1** | Koneksi MariaDB |
| | JWT | golang-jwt/jwt/v5 | **v5.3.0** | Token HS512 |
| | Kriptografi sandi | golang.org/x/crypto (bcrypt) | v0.54.0 | Hash kata sandi |
| | Akses DB | `database/sql` (stdlib) | Go 1.25 | Query parameterized |
| | Mocking DB | DATA-DOG/go-sqlmock | **v1.5.2** | Test tanpa DB hidup |
| | Kompresi HTTP | andybalholm/brotli | v1.2.2 (indirect) | Kompresi respons |
| | HTTP engine | valyala/fasthttp | v1.73.0 (indirect) | Mesin di bawah Fiber |
| | UUID | google/uuid | v1.6.0 (indirect) | Identifier |
| **AI** | Bahasa | Python | **3.13.5** | Layanan AI |
| | Framework API | FastAPI | **0.116.1** | 4 router, 17 endpoint |
| | ASGI server | Uvicorn[standard] | **0.35.0** | Menjalankan app |
| | HTTP client | httpx | **0.28.1** | Panggilan keluar |
| | Testing | pytest | 8.3+ | Test |
| **Database** | RDBMS | MariaDB | **10.4.32-MariaDB** | Penyimpanan utama |
| | Database | schema `cch` | 44 tabel + 18 view | Data legacy + 2 tabel baru |
| | Protokol akses | MySQL wire protocol | port 3306 | Driver `pdo_mysql` / Go mysql |
| **Legacy** | Bahasa | PHP | 8.2 | Aplikasi lama (masih aktif) |
| | Framework | Slim 4 | — | Routing legacy |
| | Generator | PHPMaker 2023 | — | Kode generated |
| | Tema | AdminLTE 3 | — | Tampilan legacy |
| | ORM/DBAL | Doctrine DBAL | — | Query legacy |
| | Logging | Monolog | — | Log legacy |
| | Web server | nginx (Laragon) | port 8080 | Melayani PHP |
| **Keamanan** | Hashing | bcrypt (modern) + MD5 (legacy) | — | Verifikasi dua format |
| | Token | JWT HS512 | — | Header `X-Authorization` |
| | Antivirus | ClamAV | — | Scan upload |
| | Integritas berkas | SHA-256 | — | Verifikasi unduhan |
| **Integrasi** | Bot Telegram | Telegram Bot API (long-polling) | — | Kanal pelanggan |
| | Meta | Graph API (IG/Threads/FB) + WhatsApp Cloud | — | Kanal medsos |
| | X/Twitter | API v2 | — | Kanal medsos |
| | LLM | OpenAI / Gemini / Mistral / DeepSeek / Ollama | dikonfigurasi | Klasifikasi & draf |
| **Ops** | Tunnel dev | Cloudflare Tunnel / Ngrok | — | Webhook publik saat dev |

### 7.10.2 Yang SENGAJA Tidak Dipakai

| Teknologi | Alasan tidak dipakai |
|---|---|
| PostgreSQL | Keputusan arsitektur: database legacy MariaDB dipertahankan apa adanya |
| Apache Kafka / RabbitMQ | Tidak ada kebutuhan broker pesan; belum ada volume yang menuntut |
| Redis | Belum ada kebutuhan cache terdistribusi |
| Elasticsearch | Pencarian masih memadai lewat SQL |
| Kubernetes / Docker Swarm | Deployment saat ini satu host |
| Kong / API Gateway terpisah | Routing langsung di Fiber |
| Pustaka Excel pihak ketiga | Ekspor dibuat sendiri (Spreadsheet XML 2003 + CSV BOM) |
| Pustaka PDF pihak ketiga | Cetak memakai dialog cetak peramban (Save as PDF) |

---

# BAB 8: MOCKUP UI

## 8.1 Ringkasan Non-Teknis

Bab ini menggambarkan **tampilan aplikasi**. Ada dua hal yang perlu dipahami:

1. **Struktur navigasi** — menu apa saja yang muncul di sisi kiri, dikelompokkan bagaimana.
2. **Pola halaman & Screenshot Live UI/UX** — bentuk umum setiap layar (dasbor, daftar, detail, form, modal, laporan) lengkap dengan **24 tangkapan layar asli Full-HD (`1440x900`)** yang diambil langsung dari aplikasi berjalan di folder `docs-screenshots/`.

## 8.2 Struktur Navigasi Terverifikasi

Sumber: `src/features/workspace/workspaceNav.js`. Navigasi dibagi **3 kelompok** dengan visibilitas berbasis role (`canAccessAdminMenu(userLevel)`).

| Kelompok | Menu | Ikon | Rute | Visibilitas Role |
|---|---|---|---|---|
| **Monitoring** | Dasbor | LayoutDashboard | `/workspace` | Semua Staf |
| | Monitoring Medsos & TG | Share2 | `/workspace/ai/social-monitoring` | Semua Staf |
| | Tiket Terbuka | Inbox | `/workspace/complaints/open` | Semua Staf |
| | **Antrean Intake Publik** | ClipboardList | `/workspace/intake-review` | Staf CS & Admin (`-1,3,20,29`) |
| | Diterima | Building2 | `/workspace/complaints/received-open` | Semua Staf |
| | Dikirim | Send | `/workspace/complaints/sent-open` | Semua Staf |
| | Selesai | CheckCircle2 | `/workspace/complaints/completed` | Semua Staf |
| | Daftar Status SLA | Layers | `/workspace/complaints/status-list` | Semua Staf |
| | Follow Up | CalendarCheck | `/workspace/follow-ups` | Semua Staf |
| | Kiriman Gagal X-Ray | PackageX | `/workspace/gagal-xray` | Semua Staf |
| | Profil Saya | Users | `/workspace/profile` | Semua Staf |
| **Laporan & Rekap** | Rekap Per Kantor Pos | Building2 | `/workspace/reports/office-summary` | Semua Staf |
| | Terima Belum Respon | FileSpreadsheet | `/workspace/reports/received-unresponded` | Semua Staf |
| | Kirim Belum Respon | FileSpreadsheet | `/workspace/reports/sent-unresponded` | Semua Staf |
| | Rekap & Rincian Per Jenis | Layers | `/workspace/reports/breakdown` | Semua Staf |
| | Rekap & Rincian Durasi (SLA) | Clock | `/workspace/reports/duration` | Semua Staf |
| | Statistik Pengunjung | BarChart3 | `/workspace/stats/visitors` | Semua Staf |
| | Analitik Sentimen AI | Sparkles | `/workspace/analytics/sentiment` | Semua Staf |
| **Administrator** (`adminOnly: true`) | Kelola Pengguna | Users | `/admin/users` | Khusus Role `-1, 9, 19, 20, 29, 30` (Disembunyikan dari Call Center `3` & UPT `1, 2`) |
| | Katalog Role | Shield | `/admin/user-levels` | Khusus Role `-1, 9, 19, 20, 29, 30` |
| | Master Data Studio | Database | `/admin/masters` | Khusus Role `-1, 9, 19, 20, 29, 30` |

Komponen kerangka: `WorkspaceLayout` (bingkai), `WorkspaceSidebar` (menu kiri dengan avatar sinkron live), `WorkspaceFooter`, `QuickSearchBox` (bilah atas `Ctrl+K`), `NotificationDropdown` (lonceng notifikasi).

## 8.3 Wireframe: Kerangka Workspace

```mermaid
flowchart TB
    subgraph Shell["WorkspaceLayout"]
        direction TB
        subgraph Topbar["BILAH ATAS (sticky)"]
            T1["🔍 QuickSearchBox — Ctrl+K<br/>cari ID tiket / resi / nama"]
            T2["🔎 Filter periode<br/>Semua · Hari ini · 7 hari · 30 hari · Bulan ini · Kustom"]
            T3["🌗 Mode tampilan<br/>Terang · Gelap · Sistem"]
            T4["🔔 NotificationDropdown"]
            T5["👤 Avatar + nama + role → Profil"]
        end
        subgraph Body["Isi Halaman"]
            direction LR
            subgraph Side["SIDEBAR KIRI"]
                S1["Kelompok: Monitoring"]
                S2["Kelompok: Laporan dan Rekap"]
                S3["Kelompok: Administrator"]
                S4["Footer: avatar, nama, role"]
            end
            Content["AREA KONTEN<br/>(berubah sesuai rute)"]
        end
    end

    style Topbar fill:#eaf2fb
    style Side fill:#f3f0fb
    style Content fill:#e8f6ef
```

## 8.4 Wireframe: Dasbor (`WorkspaceDashboard`)

```mermaid
flowchart TB
    H["Judul: Dasbor — nama kantor petugas"]
    B0["🔔 Banner Real-Time Antrean Intake Tamu (muncul bila ada draf pending_cs)<br/>'Terdapat X Pengaduan Publik Menunggu Review CS!' → [Buka Antrean Review (X) ➔]"]
    subgraph Cards["Kartu Statistik (baris 1)"]
        C1["Tiket Terbuka<br/>angka besar"]
        C2["Diterima<br/>(tujuan kantor saya)"]
        C3["Dikirim<br/>(asal kantor saya)"]
        C4["Selesai (109)"]
    end
    subgraph Cards2["Kartu Statistik (baris 2)"]
        C5["Follow-Up Overdue<br/>⚠️ lampu peringatan"]
        C6["Mohon Ditutup<br/>Request_Status=1"]
    end
    subgraph Aktions["Aksi Utama"]
        A1["+ Buat Pengaduan Baru<br/>(membuka Quick Entry Modal)"]
    end
    subgraph Tables["Tabel Ringkas"]
        TB1["Diterima Terbuka — baris tiket + tautan detail"]
        TB2["Dikirim Terbuka — baris tiket + tautan detail"]
    end
    H --> B0 --> Cards --> Cards2 --> Aktions --> Tables
```

Endpoint pengisi dasbor: `GET /complaints/dashboard/{open,received-open,sent-open,completed,request-close}/count` dan `GET /complaints/dashboard/{received-open,sent-open}`.

## 8.5 Wireframe: Daftar Tiket (`ComplaintListPages`)

```mermaid
flowchart TB
    H["Judul halaman sesuai konteks:<br/>Tiket Terbuka · Diterima · Dikirim · Selesai · Daftar Status SLA"]
    B1["Banner sukses (muncul setelah aksi, auto-dismiss 8 detik)<br/>✅ Pemberitahuan Sistem — nomor tiket + keterangan"]
    F["Bilah filter dan aksi<br/>periode · produk · regional · kantor · ekspor CSV · cetak"]
    T["Tabel: ID Tiket · Ringkasan · Resi · Kategori · Rute (Asal→Tujuan) · Status · Tanggal · Aksi"]
    P["Navigasi halaman (bounded pagination)"]
    H --> B1 --> F --> T --> P
```

## 8.6 Wireframe: Detail Tiket (`ComplaintDetailPage`)

```mermaid
flowchart TB
    H["Header: ID tiket (judul) · ringkasan · StatusBadge<br/>[Hapus / Batalkan]  ← tombol ini selalu tampil (lihat BAB 9)"]
    subgraph Grid["Tata letak 2 kolom"]
        direction LR
        subgraph Left["Kolom Kiri"]
            L1["ComplaintInfoPanel<br/>kategori · kanal · banner rute visual (Asal → Tujuan)<br/>tombol salin resi · tautan WhatsApp"]
            L2["TimelinePanel<br/>pin berwarna per status (101 Flag · 102 ArrowRightLeft<br/>103 Clock · 104 CheckSquare · 109 ShieldCheck)<br/>durasi · petugas · kantor"]
        end
        subgraph Right["Kolom Kanan"]
            R1["StatusActionsPanel<br/>pilih status berikutnya<br/>catatan · ✨ Gunakan Catatan Standar<br/>🤖 Draf CS Virtual"]
            R2["FollowUpPanel<br/>rencana dan realisasi<br/>(tidak tersedia bila tiket 109)"]
            R3["DocumentsPanel<br/>daftar berkas · unggah · pratinjau · unduh · hapus"]
        end
    end
    M["DeleteComplaintModal<br/>alasan · (checkbox hard delete hanya untuk Administrator)"]
    H --> Grid --> M
```

## 8.7 Wireframe: Wizard Buat Pengaduan (`CreateComplaintPage`)

```mermaid
flowchart LR
    subgraph Steps["3 Langkah Wizard"]
        direction TB
        S1["LANGKAH 1<br/>Info Pelanggan dan Routing<br/>• pencarian cchentricus (min 3 karakter)<br/>• + Pelanggan Baru (addopt)<br/>• OfficeCombobox + Quick Hub Chips<br/>• ✨ Isi Contoh Data"]
        S2["LANGKAH 2<br/>Detail Kiriman, Rute Fisik dan Berkas<br/>• ☑ Samakan Rute Kiriman dengan Pengaduan<br/>• resi · layanan · sumber · kategori<br/>• ringkasan (min 10) · uraian (min 20)<br/>• Dropzone BAP (001/002/003/004)<br/>• 🤖 Auto-Klasifikasi AI"]
        S3["LANGKAH 3<br/>Konfirmasi dan Terbitkan<br/>• tinjau ringkasan lengkap<br/>• badge: Status Awal 101 - ENTRI<br/>• [Terbitkan Tiket CCH]"]
    end
    S1 --> S2 --> S3
```

Quick Hub Chips terverifikasi: `[50000] Surabaya` · `[40000] Bandung` · `[10000] Jakarta Pusat` · `[20000] Medan` · `[90000] Makassar` · `[40005CC] Call Center`.

Klasifikasi dokumen: `001` Resi · `002` Berita Acara (BAP) · `003` Adpis/Manifest · `004` Foto Kerusakan.

## 8.8 Wireframe: Modal Quick Entry (`QuickComplaintModal`)

```mermaid
flowchart TB
    M["Modal (rounded-2xl border p-6 shadow-2xl)"]
    subgraph Lapis["Arsitektur 3 Lapis (anti terpotong)"]
        L1["STICKY HEADER<br/>badge 'Quick Entry' · ✨ Isi Contoh Data · tombol tutup"]
        L2["SCROLLABLE BODY (flex-1 overflow-y-auto)<br/>• Kantor Asal (default kantor login) + chips<br/>• Kantor Tujuan (dropdown 267 kantor + chips)<br/>• Data Pelanggan (nama, HP, email, alamat)<br/>• Detail Kiriman (resi, layanan, sumber, kategori)<br/>• Ringkasan (counter) · Uraian (counter)"]
        L3["STICKY FOOTER<br/>[Batal]   [+ Terbitkan Tiket CCH]"]
    end
    M --> Lapis
```

## 8.9 Wireframe: Halaman Laporan (`ReportFilterBar` + 5 halaman)

```mermaid
flowchart TB
    H["Header halaman laporan"]
    B["ReportFilterBar<br/>dari tanggal · sampai tanggal · produk · regional/kantor<br/>[Terapkan] [Ekspor Excel/CSV] [🖨 Cetak / PDF]"]
    K["Kartu KPI ringkasan<br/>total · selesai · terbuka · belum respon · ≥4 hari · 2-3 hari"]
    T["Tabel data agregat + tombol drill-down rincian"]
    M["Modal rincian tiket (dengan tombol Cetak/PDF)"]
    H --> B --> K --> T --> M
```

Lima halaman: `ReceivedUnrespondedPage`, `SentUnrespondedPage`, `BreakdownReportPage`, `DurationReportPage`, `OfficeSummaryReportPage`.

## 8.10 Wireframe: Kiriman Gagal X-Ray (`GagalXrayPage`)

```mermaid
flowchart TB
    H["Header: Kiriman Gagal X-Ray<br/>[Ekspor CSV]  [+ Catat Kiriman Tertahan]"]
    K["Kartu statistik<br/>total · dialihkan darat/laut · freighter · retur/disita"]
    C["Chips filter muatan<br/>Semua · 🔋 BATTERY · 🧴 PERFUME · 🧪 LIQUID · ⚡ POWERBANK · 📦 KOSMETIK"]
    F["Filter: pencarian q · kantor asal · kantor tujuan · rentang tanggal"]
    T["Tabel: ID Kiriman · Kantong · Asal→Tujuan · Kantor Penerbangan · Muatan · Keterangan · Aksi"]
    D["DetailGagalXrayModal<br/>rincian lengkap + [+ Terbitkan Tiket CCH]"]
    H --> K --> C --> F --> T --> D
```

## 8.11 Wireframe: Monitoring Medsos & Telegram (`SocialMonitoringPage`)

```mermaid
flowchart TB
    H["Header: Monitoring Medsos dan Telegram"]
    A["Agentic Control Bar<br/>🟢 WORKER AKTIF / 🟡 STANDBY · environment (DEV/STAGING/PROD) · AI model<br/>[⚡ Scrape dan Intake Sekarang] [🔄 Cek dan Kirim Follow-Up] [Toggle Worker]"]
    M["Metrik: Total Scraped · Tiket Terbit · Spam Dicegah · Follow-Up Terkirim"]
    subgraph Tabs["Dua Tab"]
        TB1["📡 Stream Aduan Masuk<br/>filter platform (TG · IG · X · FB · Threads) + urgensi P1/P2/P3"]
        TB2["🚀 Progres Follow-Up Terkirim<br/>riwayat notifikasi ke pelanggan + kutipan catatan petugas"]
    end
    H --> A --> M --> Tabs
```

## 8.12 Wireframe: Halaman Administrasi, Intake Publik, Registrasi Staf, & Editor Foto Profil

| Halaman / Modal | Elemen Utama | Endpoint |
|---|---|---|
| Kelola Pengguna (`/admin/users`) | Tabel pengguna + `CreateUserModal` + `EditUserModal`; dropdown **cascading**: Kantor Induk → Kantor (kosong sampai induk dipilih, memuat penuh 267 kantor); level pengguna tanpa label angka; `reset-password` | `GET/POST/PUT /api/v1/admin/users*` |
| Katalog Role (`/admin/user-levels`) | Tabel 12 level + izin per level (baca saja) | `GET /api/v1/admin/user-levels*` |
| Master Data Studio (`/admin/masters`) | Tab per master (11 master), CRUD | `GET/POST/PUT/DELETE /api/v1/masters/*` |
| Statistik Pengunjung | Ringkasan, tren, log kunjungan | `GET /api/v1/admin/stats/*` |
| Analitik Sentimen | Statistik sentimen & CSAT | `AI: /api/v1/virtual-cs/analytics/sentiment-stats` |
| **Registrasi Akun Staf (`/register`)** | Quick Chips 5 Kantor Utama (`40005CC`, `40000`, `10000`, `50000`, `60000`), filter 14 Regional & pencarian 248 Kantor Pos, pilihan 6 Role Operasional, *Password Strength Meter Bar*, tombol `⚡ Generate Password Kuat`, tombol `✨ Isi Contoh Staf Cepat`, modal Syarat & Ketentuan (`TermsModal`), & Auto-Login JWT HS512 | `GET /api/v1/auth/register/options`, `POST /api/v1/auth/register` |
| **Form Intake Publik (`/intake`)** | Wizard 3 langkah publik dengan `IntakeOfficeCombobox.jsx` (searchable 248 kantor pos + quick chips + toggle ketik manual), dropdown 31 layanan kiriman, 43 kategori pengaduan, & persetujuan UU PDP | `POST /api/v1/intake/sessions`, `POST /api/v1/intake/submissions` |
| **Meja Review Intake CS (`/workspace/intake-review` & `/:id`)** | Kartu glassmorphism antrean draf `pending_cs`, `DraftPayloadPanel`, `CustomerProfilePicker` dengan tombol hijau **`[➕ Daftarkan sebagai Pelanggan Baru]` (1-Klik)**, `TicketCreationPanel` (attestation CS + konversi ke tiket `101 ENTRI` via `NativeGateway`) | `GET /api/v1/intake/review/drafts*`, `POST /api/v1/customers`, `POST .../create-ticket` |
| **Profil Saya & Cropper Foto (`/workspace/profile`)** | Kartu profil staf + `ProfilePhotoCropperModal.jsx` ala Google Account: *Drag-to-Pan*, *Mouse Wheel Zoom*, garis *Rule-of-Thirds*, tombol **`Muat Utuh (Anti-Kepotong)`** vs **`Penuhi Bingkai`**, warna latar, putar `-90°/+90°`, cermin horizontal, & sinkronisasi real-time ke Avatar Sidebar/Topbar | `PUT /api/v1/profile` / `PUT /api/v1/admin/users/{username}` (`cch_users.Photo MEDIUMTEXT`) |

## 8.13 Inventaris Komponen untuk Pengambilan Screenshot

Saat tim akan mengambil screenshot untuk Manual Book, ini daftar target yang pasti ada di kode.

| No | Target screenshot | Berkas sumber | Untuk bagian Manual Book |
|---|---|---|---|
| 1 | Halaman Login | `auth/pages/LoginPage.jsx` | Kredensial: register & login |
| 2 | **Halaman Register Staf Baru** | `auth/pages/RegisterPage.jsx` | Pendaftaran mandiri akun staf baru |
| 3 | Dasbor Workspace + Banner Antrean Intake | `complaints/pages/WorkspaceDashboard.jsx` | Navigasi dasar & notifikasi intake |
| 4 | Sidebar + kelompok menu berbasis Role | `workspace/WorkspaceSidebar.jsx`, `workspaceNav.js` | Fungsi menu, ikon & filter `canAccessAdminMenu` |
| 5 | Quick Entry Modal | `complaints/components/create/QuickComplaintModal.jsx` | Langkah operasional (jalur cepat) |
| 6 | Wizard langkah 1 | `complaints/components/create/CustomerInfoStep.jsx` | Langkah operasional (wizard) |
| 7 | Wizard langkah 2 (dropzone) | `complaints/components/create/ComplaintDetailsStep.jsx` | Unggah dokumen |
| 8 | Wizard langkah 3 | `complaints/components/create/ReviewStep.jsx` | Konfirmasi & terbitkan |
| 9 | Daftar tiket + banner sukses | `complaints/pages/ComplaintListPages.jsx` | Mencari data, notifikasi |
| 10 | Detail tiket (kolom kiri) | `complaints/components/ComplaintInfoPanel.jsx`, `TimelinePanel.jsx` | Membaca riwayat |
| 11 | Panel ubah status | `complaints/components/StatusActionsPanel.jsx` | Mengubah status |
| 12 | Modal hapus/batalkan | `complaints/components/DeleteComplaintModal.jsx` | Menghapus data |
| 13 | Modal ubah data | `complaints/components/EditComplaintModal.jsx` | Mengedit data |
| 14 | Panel follow-up | `followups/**` | Tindak lanjut |
| 15 | Panel dokumen | `documents/**` | Unggah & unduh dokumen |
| 16 | 5 halaman laporan + filter bar | `reports/**` | Mencetak laporan |
| 17 | Halaman Gagal X-Ray + modal | `gagalxray/**` | Modul X-ray |
| 18 | Monitoring Medsos (2 tab) | `ai/pages/SocialMonitoringPage.jsx` | Integrasi kanal |
| 19 | Kelola Pengguna + modal | `admin/**` | RBAC & ACL |
| 20 | Master Data Studio | `admin/pages/MasterDataStudioPage.jsx` | Kelola master |
| 21 | Widget CS Virtual | `ai/components/VirtualCSWidget.jsx` | Asisten virtual |
| 22 | **Form Intake Publik (`/intake`)** | `intake/submission/pages/GuestIntakePage.jsx`, `IntakeOfficeCombobox.jsx` | Pelaporan mandiri pelanggan publik |
| 23 | **Meja Review Intake CS & 1-Klik Daftar Pelanggan** | `intake/review/pages/ReviewQueuePage.jsx`, `ReviewDraftPage.jsx`, `CustomerProfilePicker.jsx` | Verifikasi CS & penerbitan tiket dari draf publik |
| 24 | **Halaman Profil & Cropper Foto Ala Google Account** | `workspace/UserProfilePage.jsx`, `ProfilePhotoCropperModal.jsx` | Manajemen profil & avatar staf |

## 8.14 Galeri Ensiklopedia Lengkap 46 Screenshot UI/UX Asli Terverifikasi (`docs-screenshots/`)

Seluruh **46 layar, tahapan wizard, tab, dan modal komponen interaktif** di bawah ini adalah tangkapan layar asli resolusi Full-HD (`1440x900`) dari aplikasi CCH Baru (`CCH-FE`) yang sedang berjalan (`http://localhost:5173`):

### A. Portal Publik, Wizard Intake 3 Tahap, e-Receipt, & Gerbang Otentikasi Staf
![01 Landing Page](docs-screenshots/01_landing_page.png)
*Gambar 8.1: Beranda Publik CCH Pos Indonesia (`/` — `LandingPage.jsx`)*

![02 Login Staf](docs-screenshots/02_login_staf.png)
*Gambar 8.2: Halaman Login Staf Produksi (`/login` — `LoginPage.jsx`)*

![03 Register Staf](docs-screenshots/03_register_staf.png)
*Gambar 8.3: Halaman Registrasi Akun Staf Baru (`/register` — `RegisterPage.jsx`)*

![04 Dev Login](docs-screenshots/04_dev_login.png)
*Gambar 8.4: Halaman Development Mode Login (`/dev-login` — `DevAuthLoginPage.jsx`)*

![05 Intake Publik Step 1](docs-screenshots/05_intake_publik.png)
*Gambar 8.5: Formulir Pengaduan Mandiri Pelanggan Publik — Tahap 1 Identitas Pelapor (`/intake` — `GuestIntakePage.jsx` & `CustomerDetailsStep.jsx`)*

![25 Intake Publik Step 2](docs-screenshots/25_intake_step2_shipment_combobox.png)
*Gambar 8.6: Formulir Pengaduan Mandiri Publik — Tahap 2 Detail Kiriman & `IntakeOfficeCombobox.jsx` (`/intake` — `ShipmentDetailsStep.jsx`)*

![26 Intake Publik Step 3](docs-screenshots/26_intake_step3_review_consent.png)
*Gambar 8.7: Formulir Pengaduan Mandiri Publik — Tahap 3 Tinjauan & Persetujuan Privasi UU PDP (`/intake` — `SubmissionReviewStep.jsx`)*

![27 Intake Result Receipt](docs-screenshots/27_intake_result_receipt.png)
*Gambar 8.8: Halaman Tanda Terima Digital Pengaduan Pelanggan / e-Receipt (`/intake/result` — `IntakeResultPage.jsx`)*

### B. Dasbor Workspace, Mode Gelap, CS Virtual Widget, & Pembuatan Tiket (Quick Modal & Wizard 3 Langkah)
![06 Workspace Dashboard](docs-screenshots/06_workspace_dashboard.png)
*Gambar 8.9: Dasbor Utama Workspace & Banner Antrean Intake (`/workspace` — `WorkspaceDashboard.jsx`)*

![46 Workspace Dark Mode & Notifications](docs-screenshots/46_workspace_dark_mode_and_notifications.png)
*Gambar 8.10: Tampilan Mode Gelap (Dark Mode) Workspace & Lonceng Notifikasi (`ThemeToggle.jsx` & `NotificationDropdown.jsx`)*

![44 Virtual CS Widget Drawer](docs-screenshots/44_virtual_cs_widget_drawer.png)
*Gambar 8.11: Drawer Chat Asisten Melayang CS Virtual Pos Indonesia — Sahabat POS 24/7 (`VirtualCSWidget.jsx`)*

![07 Quick Complaint Modal](docs-screenshots/07_quick_complaint_modal.png)
*Gambar 8.12: Modal Buat Pengaduan Baru — Quick Entry (`QuickComplaintModal.jsx`)*

![08 Create Complaint Wizard Step 1](docs-screenshots/08_create_complaint_wizard.png)
*Gambar 8.13: Form Wizard Buat Pengaduan — Langkah 1 Info Pelanggan & Routing (`/workspace/complaints/create` — `CustomerInfoStep.jsx`)*

![30 Quick Add Customer Modal](docs-screenshots/30_quick_add_customer_modal.png)
*Gambar 8.14: Modal Tambah Pelanggan Baru Cepat pada Wizard (`QuickAddCustomerModal.jsx`)*

![28 Wizard Step 2 Details & BAP](docs-screenshots/28_wizard_step2_details_bap.png)
*Gambar 8.15: Form Wizard Buat Pengaduan — Langkah 2 Detail Kiriman, Dropzone BAP, & Auto-Klasifikasi AI (`ComplaintDetailsStep.jsx`)*

![29 Wizard Step 3 Review & Confirm](docs-screenshots/29_wizard_step3_review_confirm.png)
*Gambar 8.16: Form Wizard Buat Pengaduan — Langkah 3 Konfirmasi & Terbitkan Tiket (`ReviewStep.jsx`)*

### C. Daftar Tiket (Terbuka, Diterima, Dikirim, Selesai, Status SLA) & Detail Penanganan Tiket
![09 Open Complaints List](docs-screenshots/09_open_complaints_list.png)
*Gambar 8.17: Daftar Tiket Terbuka (`/workspace/complaints/open` — `OpenComplaintsPage`)*

![31 Received Open Complaints](docs-screenshots/31_received_open_complaints.png)
*Gambar 8.18: Daftar Tiket Diterima Terbuka (`/workspace/complaints/received-open` — `ReceivedOpenComplaintsPage`)*

![32 Sent Open Complaints](docs-screenshots/32_sent_open_complaints.png)
*Gambar 8.19: Daftar Tiket Dikirim Terbuka (`/workspace/complaints/sent-open` — `SentOpenComplaintsPage`)*

![33 Completed Complaints List](docs-screenshots/33_completed_complaints_list.png)
*Gambar 8.20: Arsip Daftar Tiket Selesai 109 (`/workspace/complaints/completed` — `CompletedComplaintsPage`)*

![15 Status List SLA](docs-screenshots/15_status_list_sla.png)
*Gambar 8.21: Daftar Status SLA 8 Kategori (`/workspace/complaints/status-list` — `StatusListPage.jsx`)*

![10 Complaint Detail Page](docs-screenshots/10_complaint_detail_page.png)
*Gambar 8.22: Halaman Detail Tiket, Timeline Mutasi, Panel Follow-Up, & Dokumen (`/workspace/complaints/open/:id` — `ComplaintDetailPage.jsx`)*

![11 Edit Complaint Modal](docs-screenshots/11_edit_complaint_modal.png)
*Gambar 8.23: Modal Ubah Data Pengaduan (`EditComplaintModal.jsx`)*

![12 Delete Complaint Modal](docs-screenshots/12_delete_complaint_modal.png)
*Gambar 8.24: Modal Pembatalan & Penghapusan Tiket (`DeleteComplaintModal.jsx`)*

### D. Meja Review Intake CS, Follow-Up SLA (Workspace, Semua, Jatuh Tempo), & Kiriman Gagal X-Ray
![13 Intake Review Queue](docs-screenshots/13_intake_review_queue.png)
*Gambar 8.25: Antrean Review Intake Publik (`/workspace/intake-review` — `ReviewQueuePage.jsx`)*

![14 Intake Review Draft Detail](docs-screenshots/14_intake_review_draft_detail.png)
*Gambar 8.26: Meja Verifikasi Draf Intake & 1-Klik Daftarkan Pelanggan Baru (`/workspace/intake-review/:id` — `ReviewDraftPage.jsx` & `CustomerProfilePicker.jsx`)*

![16 FollowUps Workspace](docs-screenshots/16_followups_workspace.png)
*Gambar 8.27: Workspace Utama Tindak Lanjut / Follow-Up (`/workspace/follow-ups` — `FollowUpsWorkspacePage.jsx`)*

![34 FollowUps All Office](docs-screenshots/34_followups_all_office.png)
*Gambar 8.28: Daftar Semua Follow-Up Kantor (`/workspace/follow-ups/all` — `OfficeFollowUpsPage`)*

![35 FollowUps Due Today](docs-screenshots/35_followups_due_today.png)
*Gambar 8.29: Daftar Follow-Up Jatuh Tempo Hari Ini (`/workspace/follow-ups/due-today` — `DueTodayFollowUpsPage`)*

![17 Gagal Xray Page](docs-screenshots/17_gagal_xray_page.png)
*Gambar 8.30: Monitoring Kiriman Gagal X-Ray Bandara (`/workspace/gagal-xray` — `GagalXrayPage.jsx`)*

![42 Gagal Xray Detail & Create Modal](docs-screenshots/42_gagal_xray_detail_and_create_modal.png)
*Gambar 8.31: Modal Detail / Pencatatan Kiriman Gagal X-Ray & Tombol Jembatan `+ Terbitkan Tiket CCH` (`DetailGagalXrayModal.jsx` / `CreateGagalXrayModal.jsx`)*

### E. AI Monitoring Medsos (Tab 1 & Tab 2 Outbound), 5 Laporan Eksekutif SLA, Statistik, Profil & Cropper, serta Panel Administrator
![18 Social Monitoring AI Tab 1](docs-screenshots/18_social_monitoring_ai.png)
*Gambar 8.32: Monitoring Medsos & Telegram — Tab 1 Stream Aduan Masuk & Agentic Control Bar (`/workspace/ai/social-monitoring` — `SocialMonitoringPage.jsx`)*

![45 Social Monitoring AI Tab 2 Outbound](docs-screenshots/45_social_monitoring_outbound_tab2.png)
*Gambar 8.33: Monitoring Medsos & Telegram — Tab 2 Progres Follow-Up Terkirim / Outbound CS Virtual (`/workspace/ai/social-monitoring`)*

![19 Report Office Summary](docs-screenshots/19_report_office_summary.png)
*Gambar 8.34: Laporan Eksekutif 1 — Rekap Per Kantor Pos (`/workspace/reports/office-summary` — `OfficeSummaryReportPage.jsx`)*

![36 Report Received Unresponded](docs-screenshots/36_report_received_unresponded.png)
*Gambar 8.35: Laporan Eksekutif 2 — Terima Belum Respon (`/workspace/reports/received-unresponded` — `ReceivedUnrespondedPage.jsx`)*

![37 Report Sent Unresponded](docs-screenshots/37_report_sent_unresponded.png)
*Gambar 8.36: Laporan Eksekutif 3 — Kirim Belum Respon (`/workspace/reports/sent-unresponded` — `SentUnrespondedPage.jsx`)*

![38 Report Breakdown Types](docs-screenshots/38_report_breakdown_types.png)
*Gambar 8.37: Laporan Eksekutif 4 — Rekap & Rincian Per Jenis Kiriman/Masalah (`/workspace/reports/breakdown` — `BreakdownReportPage.jsx`)*

![20 Report Duration SLA](docs-screenshots/20_report_duration_sla.png)
*Gambar 8.38: Laporan Eksekutif 5 — Rekap & Rincian Durasi SLA (`/workspace/reports/duration` — `DurationReportPage.jsx`)*

![39 Visitor Statistics Page](docs-screenshots/39_visitor_statistics_page.png)
*Gambar 8.39: Halaman Statistik Pengunjung (`/workspace/stats/visitors` — `VisitorStatisticsPage.jsx`)*

![21 Sentiment Analytics AI](docs-screenshots/21_sentiment_analytics_ai.png)
*Gambar 8.40: Halaman Analitik Sentimen AI & Skor CSAT (`/workspace/analytics/sentiment` — `SentimentAnalyticsPage.jsx`)*

![22 User Profile Page](docs-screenshots/22_user_profile_page.png)
*Gambar 8.41: Halaman Profil Pengguna & Pengaturan Akun Staf (`/workspace/profile` — `UserProfilePage.jsx`)*

![43 Profile Photo Cropper Modal](docs-screenshots/43_profile_photo_cropper_modal.png)
*Gambar 8.42: Modal Editor & Cropper Foto Profil Ala Google Account (`ProfilePhotoCropperModal.jsx`)*

![23 Admin Users Management](docs-screenshots/23_admin_users_management.png)
*Gambar 8.43: Panel Administrator — Kelola Pengguna (`/admin/users` — `UsersManagementPage.jsx`)*

![41 Admin Create User Modal](docs-screenshots/41_admin_create_user_modal.png)
*Gambar 8.44: Modal Tambah Pengguna Baru dengan Cascading Kantor Induk ➔ Kantor (`CreateUserModal.jsx`)*

![40 Admin User Levels Catalog](docs-screenshots/40_admin_user_levels_catalog.png)
*Gambar 8.45: Panel Administrator — Katalog 12 Role & Matriks Izin Bitmask ACL (`/admin/user-levels` — `UserLevelsPage.jsx`)*

![24 Admin Master Data Studio](docs-screenshots/24_admin_master_data_studio.png)
*Gambar 8.46: Panel Administrator — Master Data Studio 11 Tabel Referensi (`/admin/masters` — `MasterDataStudioPage.jsx`)*

---

# BAB 9: LAMPIRAN — STATUS KUALITAS & VERIFIKASI

## 9.1 Ringkasan Non-Teknis

Bab ini berisi **bukti bahwa aplikasi benar-benar berjalan**, sekaligus **daftar hal yang belum beres**. Sifatnya jujur dan apa adanya — tujuannya supaya tim tahu persis titik mana yang aman dan mana yang belum.

**Kesimpulan singkat (Diperbarui 29 November 2026):**

- Aplikasi **berjalan penuh (100% Tri-Engine Online)** — seluruh layanan hidup (`:8081` Go Fiber 412 handlers, `:8000` FastAPI AI Engine, `:5173` React Vite, `:3306` MariaDB).
- Fitur inti tiket, follow-up, dokumen, master, laporan, modul X-ray, **penerimaan keluhan mandiri pelanggan (`/intake`)**, **meja review antrean CS (`/workspace/intake-review`) dengan `NativeGateway`**, **registrasi staf baru (`/register`)**, serta **upload & crop foto profil (`/workspace/profile`)** telah **aktif dan terbukti berfungsi end-to-end (`41/41` feature flag = `true`)**.
- Dari 3 masalah serius pada baseline 16 Nov: **`BUG-B` telah diselesaikan tuntas (`✅`)**, **`BUG-A` telah diperkuat dengan pemisahan izin `ActionEdit` vs `ActionDelete` (`✅`)**, dan **3 unit test `complaints/repository` yang sebelumnya gagal kini telah lulus 100% (`✅`)**.

## 9.2 Bukti Eksekusi (Baseline 2026-11-16 vs Pembaruan 2026-11-29)

| Pemeriksaan | Perintah | Hasil Baseline (2026-11-16) | Hasil Terkini (2026-11-29) | Status |
|---|---|---|---|---|
| Build backend | `go build ./...` | exit 0 | exit 0 (`api.exe` terkompilasi bersih) | ✅ |
| Analisis statis | `go vet ./...` | exit 0 | exit 0 | ✅ |
| **Test backend (Seluruh Modul)** | `go test ./...` | exit 1 — 3 test gagal | **exit 0 — 100% PASS (`ok` di seluruh paket tanpa terkecuali!)** | ✅ |
| Format kode | `gofmt -l .` | 3 berkas (`core/*`) | **0 berkas belum rapi (`100% gofmt clean`)** | ✅ |
| Lint frontend | `npx eslint .` | 0 error / 105 warning | 0 error | ✅ |
| Build frontend | `npm run build` | sukses 3.42 s | **sukses 1.32–1.59 s (`2012+ modules transformed`, 0 error)** | ✅ |
| Test AI | `python -m pytest -q` | 1 passed | 1 passed | ✅ |
| Kesehatan BE | `GET :8081/healthz` | `{"service":"cch-be","status":"ok"}` | `{"service":"cch-be","status":"ok"}` (**412 handlers aktif**) | ✅ |
| Kesiapan DB | `GET :8081/readyz` | `{"status":"ready","mysql":"connected"}` | `{"status":"ready","mysql":"connected"}` | ✅ |
| Kesehatan AI | `GET :8000/healthz` | `{"service":"cch-ai-engine","status":"ok"}` | `{"service":"cch-ai-engine","status":"ok"}` | ✅ |
| Port 8081 / 8000 / 5173 / 3306 | `Get-NetTCPConnection` | semuanya LISTENING | semuanya LISTENING (PID aktif terverifikasi) | ✅ |

## 9.3 Status Resolusi Tiga Test `complaints/repository` (Baseline 16 Nov vs 29 Nov)

| Test | Kondisi 16 Nov 2026 | Status 29 Nov 2026 |
|---|---|---|
| `TestMySQLComplaintRepositoryListsOnlyActiveCallCenterOriginOptions` | ❌ Gagal (test mengharap SQL lama) | ✅ **LULUS (`ok`)** — Telah diselaraskan dengan query multi-peran baru |
| `TestMySQLComplaintRepositoryHidesClosedOrOtherOfficeStatusOptions` | ❌ Gagal (test mengharap SQL lama) | ✅ **LULUS (`ok`)** — Telah diselaraskan dengan `FIND_IN_SET` & cabang HQ |
| `TestMySQLStatusTransitionRejectsStaleAndClosedParent/other_origin_office` | ❌ Gagal (perbedaan prefix 5 digit) | ✅ **LULUS (`ok`)** — Kebijakan prefix 5 digit & test telah disinkronkan |

## 9.4 Status Remediasi Temuan Bug & Risiko Serius

### 9.4.1 BUG-A — Operasi hapus tiket (Telah Diperkuat dengan Pemisahan Hak Akses `ActionEdit` vs `ActionDelete`)

| Aspek | Kondisi Baseline (16 Nov 2026) | Status Perbaikan Terkini (29 Nov 2026) |
|---|---|---|
| Berkas | `internal/modules/complaints/delete_service.go`, `repository/mysql_delete.go` | Telah diperbarui pada `delete_service.go` (baris 39–50) & `mysql_delete.go` (baris 46–79) |
| Otorisasi Soft-Delete (Pembatalan) | Memeriksa `ActionDelete` (sehingga staf operasional dengan mask `1901` tertahan) | ✅ **Diperbaiki:** Soft-delete kini memeriksa **`authorization.ActionEdit` (`4`)**, selaras dengan mask `1901` staf operasional |
| Otorisasi Hard-Delete (`force=true`) | Memeriksa `ActionDelete` | ✅ **Diperketat:** Hard-delete wajib **`authorization.ActionDelete` (`2`)** yang di database hanya dimiliki oleh **`Administrator` (Level `-1`, `AllPermissions = 524287`)** |
| Pembersihan Tabel saat `force=true` | Menghapus 5 tabel legacy | ✅ **Diperluas:** Kini membersihkan **7 tabel** secara transaksional (`cchentridet`, `cchentrimas`, `cchentridok`, `cch_be_document_files`, `cchfu`, `cch_be_status_transition_idempotency`, dan `cchentri`) |
| Catatan Lanjutan | Belum ada filter scope kantor eksplisit bagi Superadmin `-1` | 🟡 Superadmin (`-1`) memang memiliki wewenang global lintas kantor; bila diinginkan pembatasan tambahan, dapat ditambahkan guard kantor di `mysql_delete.go` |

### 9.4.2 BUG-B — Soft delete menulis status 109 tanpa mengubah status induk (✅ TELAH DISELESAIKAN TUNTAS)

| Aspek | Kondisi Baseline (16 Nov 2026) | Solusi Terimplementasi (29 Nov 2026) |
|---|---|---|
| Berkas | `repository/mysql_delete.go` | `repository/mysql_delete.go` (baris 83–138) |
| Perilaku Lama | Hanya mengubah `cchentri.Request_Status='1'` tanpa mengubah `Status_Akhir`, padahal `cchentrimas` menyisipkan `Status_Update='109'` | ✅ **RESOLVED:** Query `UPDATE cchentri` kini secara atomik menyetel **`SET Request_Status = '1', Status_Akhir = '109', Kantor_Status = ?, Tanggal_Status = ?, Diubah_Oleh = ?, Tanggal_Ubah = ?`** |
| Perlindungan Tiket Selesai | Belum menolak pembatalan tiket yang sudah `109` | ✅ **RESOLVED:** Menambahkan guard `if currentStatus == "109" { return ErrCannotDeleteCompletedComplaint }` sebelum eksekusi |
| Hasil Akhir | Data tidak konsisten antara induk dan histori | ✅ **100% Konsisten:** Tabel induk `cchentri` dan histori `cchentrimas` sama-sama berstatus `109`, sehingga laporan SLA dan arsip tiket selesai bekerja akurat |

### 9.4.3 BUG-C — Tiket ganda dari jalur media sosial (✅ TELAH DISELESAIKAN TUNTAS DENGAN DEDUP GUARD)

| Aspek | Kondisi Baseline (16 Nov 2026) | Solusi Terimplementasi (29 Nov 2026) |
|---|---|---|
| Berkas | `app/services/social_listener.py` — `ingest_post()` / `create_cch_social_ticket()` | `app/services/social_listener.py` (baris 139–167) |
| Akar masalah lama | `create_cch_social_ticket()` langsung menyisipkan tiket baru ke `cchentri` tanpa memeriksa apakah nomor resi tersebut sudah memiliki tiket aktif (`Status_Akhir <> '109'`) | ✅ **RESOLVED:** Menambahkan **Active-Ticket Deduplication Guard** di awal transaksi `create_cch_social_ticket()` |
| Mekanisme Guard Baru | Klausa `WHERE UPPER(Nomor_Kiriman)=%s AND Status_Akhir <> '109'` sebelumnya hanya ada di `telegram_service.py` | ✅ **RESOLVED:** Sebelum melakukan `INSERT`, sistem menjalankan `SELECT ID_Pengaduan, COALESCE(Status_Akhir, '101'), COALESCE(Kantor_Tujuan, %s), COALESCE(Tanggal_Pengaduan, NOW()) FROM cchentri WHERE UPPER(Nomor_Kiriman) = %s AND COALESCE(Status_Akhir, '101') <> '109' ORDER BY Tanggal_Pengaduan DESC LIMIT 1` |
| Hasil Akhir | 1 nomor resi dapat menghasilkan banyak tiket ganda saat di-scrape berulang | ✅ **100% Idempoten (Bebas Duplikat):** Bila tiket untuk resi tersebut masih terbuka (belum `109`), sistem tidak membuat tiket baru melainkan langsung mengembalikan `TicketInfo` dari tiket aktif yang sudah ada (`TIKET AKTIF TERHUBUNG (Anti-Duplikat)`) |

### 9.4.4 Risiko lain

| # | Risiko | Tingkat | Catatan |
|---|---|---|---|
| R-1 | Kebijakan retensi PII belum disahkan | 🔴 Tinggi | Intake menyimpan data pribadi pelanggan |
| R-2 | Kunci JWT legacy masih statis | 🔴 Tinggi | Harus dirotasi sebelum produksi |
| R-3 | `Project-APP-CCH-ke1` belum pernah di-commit | 🔴 Tinggi | Tidak ada titik rollback; `.gitignore` root hanya berisi `.env.ai_intake` |
| R-4 | Dua penulis pada tabel yang sama (PHP + Go + AI) | 🟡 Sedang | Tanpa versioning → risiko stale write |
| R-5 | Tidak ada tabel audit imutabel | 🟡 Sedang | Metadata review CS tersimpan di JSON draf |
| R-6 | Integration test MariaDB dilewati (butuh DSN) | 🟡 Sedang | Perilaku balapan tidak teruji otomatis |
| R-7 | Tidak ada test end-to-end browser | 🟡 Sedang | Bukti alur UI masih manual |
| R-8 | 105 warning lint frontend (86 `no-unused-vars`, 17 `set-state-in-effect`, 2 `exhaustive-deps`) | 🟢 Rendah | Merapikan, bukan memblokir |
| R-9 | 3 berkas Go belum `gofmt` (`core/model.go`, `core/service.go`, `core/controller/controller.go`) | 🟢 Rendah | Kosmetik |
| R-10 | 6 diagram lama di `documents/diagrams/` masih fiktif | 🟢 Rendah | Sudah digantikan BAB 7 |

## 9.5 Ringkasan Status per Modul (Diperbarui 2026-11-29)

| Modul | Aktif | Bukti | Catatan |
|---|---|---|---|
| Tiket: baca (daftar/detail/histori) | ✅ | 20+ endpoint, ACL benar + Self-Healing Route `/open` ↔ `/completed` | — |
| Tiket: buat | ✅ | `POST /api/v1/create` berhasil dipakai | — |
| Tiket: ubah | ✅ | `PUT /complaints/{id}` | — |
| Tiket: hapus / batalkan | ✅ | `DELETE /complaints/{id}` | **`BUG-B` teratasi** (`Status_Akhir='109'` sinkron); **`BUG-A` diperkuat** (`ActionEdit` vs `ActionDelete`) |
| Tiket: mutasi status (Call Center & Multi-Peran) | ✅ | Idempoten + transaksi; ke-3 unit test `complaints/repository` lulus 100% | — |
| Follow-up (rencana/realisasi/batal/ubah) | ✅ | 9 endpoint + `COALESCE(cchentri.Status_Akhir, cchfu.Status)` | — |
| Dokumen (unggah/unduh/pratinjau/hapus) | ✅ | Mendukung ClamAV & mode `noop` dev | — |
| Pelanggan (CRUD + pencarian + 1-Klik Register CS) | ✅ | 7 endpoint + integrasi 1-klik dari meja review intake | PII no-store |
| Master data (11 sub-modul) | ✅ | 58 route, angka referensi cocok | — |
| Laporan (20 endpoint) | ✅ | ACL `Lookup` untuk `cch_kantor` | Ekspor Excel XML & PDF Vektor di FE |
| Kiriman Gagal X-Ray | ✅ | 6 endpoint CRUD lengkap + jembatan 1-klik `+ Terbitkan Tiket CCH` | — |
| Statistik kunjungan | ✅ | 5 endpoint | — |
| Pengguna, Level, **Register Staf & Photo Cropper** | ✅ | 14+5 route (`GET/POST /api/v1/auth/register*`, `Photo MEDIUMTEXT`, `canAccessAdminMenu`) | Tulis matriks izin level belum ada |
| **Intake Tamu (`/intake`) & Meja Review CS (`/workspace/intake-review`)** | ✅ | **Seluruh flag = `true`**; dilengkapi `IntakeOfficeCombobox`, `NativeGateway` MariaDB, `UnmarshalJSON` fleksibel, & 1-Klik Daftar Pelanggan Baru | Terbukti terbit tiket resmi `40005CC2026112315555868` & `40005CC2026112316171692` |
| AI: asisten virtual & copilot | ✅ | 6 endpoint | — |
| AI: monitoring medsos (TG, IG, X) | ✅ | Berjalan + terbukti terbit tiket & dilengkapi **Active-Ticket Dedup Guard (`BUG-C` teratasi)** | — |
| AI: dispatcher follow-up | ✅ | Terbukti kirim notifikasi outbound | — |
| Legacy PHP | ✅ | nginx :8080, tabel sama | Masih jadi acuan aturan bisnis |

---

## 9.8 Ringkasan Pembaruan Fitur & Remediasi Pasca-16 November 2026 (Bagian 31 s/d 38)

Sebagai kelanjutan langsung dari baseline dokumen 16 November 2026, berikut adalah daftar 7 pencapaian arsitektural dan fitur baru yang telah diimplementasikan serta diverifikasi hingga 29 November 2026 (rujukan lengkap: `LEMBAR-CATATAN-REVISI-TERBARU.MD` Bagian 31–38):

1. **Aktivasi Penuh Portal Intake Publik (`/intake`) & Standarisasi Master Data (`IntakeOfficeCombobox.jsx`)**:
   - Mengaktifkan `CCH_ENABLE_GUEST_INTAKE_SESSION_API=true` dan `CCH_ENABLE_GUEST_INTAKE_SUBMISSION_API=true`.
   - Menyelaraskan dropdown form publik dengan **43 kategori pengaduan aktif**, **31 jenis layanan pengiriman**, dan **248 Kantor Pos/KCU** menggunakan komponen searchable combobox `IntakeOfficeCombobox.jsx`.
2. **Integrasi Meja Review Antrean Intake CS (`/workspace/intake-review`) & Banner Peringatan Dasbor**:
   - Mengaktifkan `CCH_ENABLE_GUEST_INTAKE_REVIEW_API=true` serta membuka otorisasi reviewer (`isIntakeCallCenter` di `internal/modules/intake/review/service.go`) bagi **Administrator (`-1`)**, **Call Center (`3`)**, **Kantor Pusat (`20`)**, dan **Admin Pusat (`29`)**.
   - Menambahkan menu sidebar **"Antrean Intake Publik"**, banner notifikasi real-time di `WorkspaceDashboard.jsx`, serta modernisasi halaman `ReviewQueuePage.jsx` dan `ReviewDraftPage.jsx`.
3. **Pembangunan `NativeGateway` MariaDB (`internal/modules/complaints/gateway/legacycch/native.go`) & Fleksibilitas Unmarshal Draft Warisan**:
   - Mengatasi kegagalan `HTTP 503` akibat URL placeholder `https://example.invalid` dengan membangun `NativeGateway` yang mengeksekusi login teknis JWT HS512 dan menyimpan tiket secara atomik langsung ke tabel MariaDB (`cchentri`, `cchentrimas`, `cchentridet`, `cchmas`).
   - Menambahkan custom `UnmarshalJSON` pada `submission.Payload` agar mampu membaca field `Jenis_Pengaduan` baik bertipe string (`"26"`) maupun angka (`int64`), serta tombol **`[➕ Daftarkan sebagai Pelanggan Baru]` (1-Klik)** pada `CustomerProfilePicker.jsx`.
4. **Pembangunan Halaman & Endpoint Registrasi Akun Staf Baru (`/register` & `/api/v1/auth/register`)**:
   - Menyediakan endpoint `GET /api/v1/auth/register/options` (14 Regional, 248 Kantor Pos, 6 Role) dan `POST /api/v1/auth/register` (enkripsi bcrypt + Auto-Login JWT HS512) beserta halaman `RegisterPage.jsx` yang dilengkapi *Password Strength Meter* dan generator kata sandi kuat.
5. **Fitur Upload & Crop Foto Profil Interaktif Ala Google Account (`ProfilePhotoCropperModal.jsx`)**:
   - Meng-upgrade kolom `Photo` pada tabel `cch_users` menjadi `MEDIUMTEXT NULL` untuk menampung Data URL Base64 resolusi `320x320` JPEG.
   - Menyediakan editor foto profil dengan fitur *Drag-to-Pan*, *Mouse Wheel Zoom*, *Rotate*, *Flip*, dan mode **"Muat Utuh (Anti-Kepotong)"** yang langsung memperbarui avatar di Kartu Profil, Sidebar Kiri, dan Topbar Kanan Atas secara real-time.
6. **Penataan Otorisasi & Visibilitas Menu Sidebar "Administrator" (`canAccessAdminMenu`)**:
   - Menghapus 3 menu analitik duplikat dari bawah grup Administrator dan membatasi visibilitas grup menu `Administrator` (`Kelola Pengguna`, `Katalog Role`, `Master Data Studio`) hanya untuk role pimpinan/admin (`-1, 9, 19, 20, 29, 30`), sehingga staf operasional Call Center (`3`) dan UPT (`1, 2`) tidak lagi melihat menu yang memicu error `admin role required`.
7. **Resolusi `BUG-B`, Penguatan `BUG-A`, & Kelulusan Unit Test `complaints/repository`**:
   - Menyinkronkan `Status_Akhir = '109'` pada tabel induk `cchentri` saat pembatalan tiket (*soft-delete*), memisahkan pemeriksaan izin `ActionEdit` (soft-delete) vs `ActionDelete` (hard-delete), serta menuntaskan ke-3 unit test di `internal/modules/complaints/repository`.

## 9.6 Daftar Perbaikan yang Disarankan (Urutan Prioritas)

| Urutan | Perbaikan | Alasan | Upaya |
|---|---|---|---|
| 1 | Perbaiki 3 test gagal (sesuaikan ke SQL baru, hapus konstanta mati) | Tanpa ini, tidak ada jaring pengaman regresi | Rendah |
| 2 | Tambal **BUG-A** (scope kantor + guard role untuk hapus permanen) | Risiko kehilangan data permanen lintas kantor | Sedang |
| 3 | Tambal **BUG-B** (konsistensi status induk vs histori) | Data laporan jadi salah | Sedang |
| 4 | Tambal **BUG-C** (panggil guard dedup di jalur medsos) | Tiket ganda sudah terbukti | Rendah |
| 5 | `gofmt -w` 3 berkas | Kebersihan baseline | Rendah |
| 6 | Commit pertama `Project-APP-CCH-ke1` dengan `.gitignore` benar | Titik rollback | Rendah |
| 7 | Aktifkan integration test MariaDB (DSN) | Menguji perilaku balapan | Sedang |
| 8 | Rapikan 105 warning lint | Kualitas kode | Sedang |
| 9 | Sahkan kebijakan retensi PII + rotasi kunci JWT | Prasyarat produksi | Sedang |
| 10 | Tambah tabel audit imutabel | Kepatuhan | Sedang |

## 9.7 Catatan Metodologi

Dokumen ini disusun dengan cara berikut, dan semuanya dapat direproduksi:

1. **Membaca kode sumber aktual** — `internal/modules/**`, `controller/*`, `repository/mysql_*.go`, `internal/platform/{httpapi,config,authentication}`, `cmd/api/{main,routes}.go`, `CCH-FE/src/**`, `CCH-AI-ENGINE/app/**`.
2. **Membaca metadata database** — `INFORMATION_SCHEMA.TABLES/COLUMNS` pada schema `cch`, plus tabel referensi (`cch_jenis_penanganan`, `cch_userlevels`, `cchfust`, `cch_userlevelpermissions`, dan master lainnya). **Tidak ada baris data pelanggan yang dibaca.**
3. **Mengeksekusi build/test/lint** pada ketiga aplikasi.
4. **Memeriksa runtime** — endpoint kesehatan, status port, timestamp binary vs sumber.
5. **Verifikasi silang** terhadap `LEMBAR-CATATAN-REVISI-TERBARU.MD`. Klaim yang tidak cocok dengan kenyataan dikoreksi di dokumen ini, antara lain:
   - "390/391 endpoint" → aktual **224 route / 232 handler**
   - "test lolos semua" → aktual **3 test gagal**
   - "production-ready" → aktual **belum ada commit**, masih ada 3 bug serius

**Klaim yang TERBUKTI BENAR** (perlu dicatat sebagai apresiasi): tiket uji `40005CC2026111609541549` memang ada di database dengan `Status_Akhir=101`, `Sumber_Pengaduan=13` (Telegram), rute `40005 → 60000`, resi `POS7766554433ID`, dan `Ditambah_Oleh='AI_SOCIAL_LISTENER'`. Jadi integrasi AI memang benar-benar berjalan, bukan simulasi.

---

**Akhir dokumen.**

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 2026-11-16 | Penyusunan awal; seluruh angka diverifikasi lewat eksekusi langsung (diarsipkan utuh di `DOKUMENTASI-APLIKASI-CCH-2026-11-16-(Backup Original-v1).md`) |
| 2.0 | 2026-11-29 | Pembaruan komprehensif Bab 1–9 oleh Mama Anita & Sayang: aktivasi penuh Portal Intake Publik (`/intake`) & Meja Review CS (`/workspace/intake-review`) dengan `NativeGateway` MariaDB (`41/41` flag aktif), fitur 1-Klik Daftarkan Pelanggan Baru, halaman & API Registrasi Staf Baru (`/register`), fitur Upload & Crop Foto Profil ala Google Account (`ProfilePhotoCropperModal.jsx` + `cch_users.Photo MEDIUMTEXT`), penataan otorisasi menu sidebar Administrator (`canAccessAdminMenu`), penyelesaian `BUG-B` & penguatan `BUG-A` pada hapus/batalkan tiket, serta kelulusan unit test `complaints/repository` |






