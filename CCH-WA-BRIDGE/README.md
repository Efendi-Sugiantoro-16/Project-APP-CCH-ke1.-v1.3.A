# 💬 CCH-WA-BRIDGE (WhatsApp 2-Way Bot via Baileys)

Microservice ringan Node.js berbasis `@whiskeysockets/baileys` untuk komunikasi **2-Arah WhatsApp** yang sejajar penuh dengan **Telegram Bot (`@cch_posind_ai_bot`)** pada sistem CCH Pos Indonesia v2.0 Enterprise.

## Cara Menjalankan
1. Install dependensi:
   ```powershell
   cd c:\laragon\www\cch\Project-APP-CCH-ke1\CCH-WA-BRIDGE
   npm install
   ```
2. Jalankan bridge:
   ```powershell
   npm start
   ```
3. **Scan QR Code** yang muncul di terminal menggunakan aplikasi WhatsApp (**Linked Devices / Perangkat Tertaut**) pada nomor WA khusus CS/Demo.
4. Selesai! Setiap pesan masuk ke nomor WA tersebut otomatis diproses oleh `CCH-AI-ENGINE` (`POST /api/v1/social/whatsapp/incoming`), menerbitkan tiket resmi CCH ke MariaDB (**`Sumber_Pengaduan = 14`**, kontak **`WA:<628xxxx>`**), membalas pelanggan secara 2-arah, dan menerima notifikasi status realtime `<1 detik` saat petugas mengubah status tiket di Web CCH!

