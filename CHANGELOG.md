# Changelog (Catatan Perubahan Versi) FarmIQ 🌾

Semua perubahan penting pada proyek **FarmIQ** akan didokumentasikan dalam berkas ini.

Format berkas ini mengacu pada [Keep a Changelog](https://keepachangelog.com/id/1.0.0/) dan mematuhi standar [Semantic Versioning (SemVer)](https://semver.org/lang/id/).

---

## 📋 Panduan Format Pencatatan Versi Baru

Ketika merilis versi baru, tambahkan bagian baru di bawah judul berkas dengan format:
```markdown
## [X.Y.Z] - YYYY-MM-DD
### Added (Ditambahkan)
- Fitur baru yang ditambahkan ke aplikasi.

### Changed (Diubah)
- Perubahan pada fungsionalitas yang sudah ada sebelumnya.

### Fixed (Diperbaiki)
- Perbaikan bug atau galat pada sistem.

### Security (Keamanan)
- Peningkatan keamanan atau penambalan celah.
```

---

## [1.2.0] - 2026-12-31

### 🔄 Changed (Diubah)
* **Modularisasi Arsitektur Backend (`src/`):**
  - Memecah `src/server.ts` menjadi struktur modular: `src/config/` (`env.ts`, `prompts.ts`), `src/middleware/` (`auth.ts`, `rateLimit.ts`, `upload.ts`), `src/routes/` (`chat.routes.ts`, `feedback.routes.ts`, `admin.routes.ts`), `src/services/gemini.service.ts`, dan `src/types/` (`chat.types.ts`, `feedback.types.ts`).
  - Merampingkan `src/server.ts` menjadi entrypoint setup Express, security headers, logging, static serving, dan mounting routes.
  - Menambahkan helper exports & tipe `FeedbackCategory` pada `src/db.ts` untuk dipakai oleh layer routes.
* **Modularisasi Frontend (`public/`):**
  - Memisahkan styling kustom dari `public/index.html` ke `public/css/styles.css`.
  - Memisahkan skrip antarmuka ke modul `public/js/`: `app.js`, `chatStorage.js`, `quota.js`, `voiceRecorder.js`, `modes.js`, `feedback.js`, dan `admin.js`.
* **Pembaruan Dokumentasi:**
  - Memperbarui struktur direktori, aturan arsitektur, dan referensi API pada `README.md` serta `PROJECT_RULES.MD`.

### 🐛 Fixed (Diperbaiki)
* Menyelaraskan validasi `VALID_CATEGORIES` pada `POST /api/feedback` dengan opsi UI (`Saran Fitur`, `Kualitas Jawaban AI`, `Laporan Bug / Error`, `Info Pasar & Cuaca`, `Lainnya`), menjadikan `name` opsional (default `Petani Anonim`), serta meneruskan `ip_address` dan `user_agent`.
* Memperbaiki `GET /api/admin/feedback/export` agar mengirimkan isi berkas (`content`), `mimeType`, dan `filename` yang benar (bukan objek wrapper).
* Meneruskan query param `status`, `category`, dan `search` pada `GET /api/admin/feedback` agar filter dan pencarian di portal `/admin` berfungsi kembali.
* Memulihkan endpoint `GET /api/admin/verify` yang terproteksi `requireAdminAuth`.
* Memindahkan `rateLimiter` dari global middleware ke `POST /api/chat` saja agar pemuatan aset statis dan navigasi portal admin tidak terkena HTTP `429`.
* Memperbaiki `importFeedbacks` untuk mendukung input JSON objek tunggal serta validasi eksplisit mode `merge`/`replace`.
* Mengubah respons `POST /api/chat` saat prompt, gambar, dan audio kosong dari `500` menjadi `400`.
* Memperbaiki parsing tanggal `created_at` lintas browser dan menambahkan penanganan galat `res.ok` pada `updateItemStatus` serta `deleteItem` di `public/js/admin.js`.

---

## [1.1.0] - 2026-08-18

### 🌟 Added (Ditambahkan)
* **Memori Percakapan Multi-Turn (*Chat Conversation Memory*):**
  - Penyimpanan riwayat obrolan independen untuk masing-masing tab mode layanan (`consultation`, `diagnosis`, `market`).
  - Pengiriman riwayat obrolan secara otomatis ke Gemini API dengan pembatasan jendela geser (*sliding window*) 10 pertukaran terakhir untuk efisiensi token.
  - Aturan *Greeting Suppression*: Salam pembuka hanya muncul pada pesan pertama; pesan lanjutan langsung dijawab secara to-the-point tanpa perkenalan berulang.
  - **Penyimpanan Chat Lokal (*Local Chat Persistence*):** Pesan obrolan dan jawaban AI tersimpan otomatis di `localStorage` peramban sehingga riwayat obrolan tidak hilang saat halaman di-*refresh* atau dibuka kembali. Fitur tombol Reset akan mengosongkan riwayat secara bersih.
* **Portabilitas Data Feedback (Ekspor & Impor JSON & CSV):**
  - Tombol **Ekspor JSON** dan **Ekspor CSV** di Portal Admin `/admin` untuk mencadangkan data masukan pengguna.
  - Fitur **Impor Data Feedback** (JSON & CSV) dengan opsi penggabungan (*Merge*) atau penimpaan (*Replace*) serta validasi baris real-time.
* **Sistem Pembatasan Kuota Gratis Harian (*Daily Free Quota Limit*):**
  - Pembatasan 15 chat/hari per perangkat secara lokal melalui `localStorage`.
  - Indikator status kuota interaktif (*pill badge*) pada bilah input dengan transisi warna cerdas (Emerald $\to$ Amber $\to$ Rose).
  - Modal notifikasi kuota habis (`#quotaExceededModal`) yang terhubung langsung ke formulir masukan (*feedback loop*) untuk permohonan kuota tambahan.
* **Bilah Status Mode Aktif Khusus Mobile:**
  - Bilah status *sticky* di bawah header pada layar mobile/tablet (`md:hidden`) dengan badge dinamis dan tombol cepat "Ganti".
* **Panduan Pengelolaan Biaya & Anggaran Internal:**
  - Berkas `PANDUAN_BIAYA_DAN_KUOTA.md` untuk panduan non-teknis kalkulasi token, estimasi biaya, dan konfigurasi Google Cloud Budget Alerts.

### 🔄 Changed (Diubah)
* **Mode-Specific System Instructions & Contextual Pivot (Opsi 2):**
  - Memisahkan instruksi sistem global menjadi 3 instruksi spesifik untuk mode *Konsultasi*, *Check Kesehatan*, dan *Update Pasar*.
  - Menerapkan aturan *Contextual Pivot*: Menjawab pertanyaan di luar domain dari sudut pandang ekonomi/biaya pasar terlebih dahulu, lalu menyertakan rekomendasi ramah untuk beralih mode.
* **Pembersihan Antarmuka (UI Cleanup):**
  - Menghapus badge statis yang tidak diperlukan pada kartu informasi utama (*Hero Cards*).
  - Menghapus teks petunjuk navigasi panah keyboard pada modal *Onboarding*.
* **Pembaruan Dokumentasi:**
  - Menambahkan tautan URL deployment aktif di Render (`https://farmiq-2he9.onrender.com/`) ke `README.md` dan `PROJECT_RULES.MD`.

### 🐛 Fixed (Diperbaiki)
* Memperbaiki tombol "Buka" pada slide onboarding 2, 3, dan 4 agar beralih ke mode layanan yang sesuai menggunakan `switchServiceMode`.
* Memulihkan kontainer daftar feedback `#feedbackList` dan status kosong `#emptyState` di halaman `/admin`.
* Memperbaiki penanganan elemen form feedback dan status tombol disabled untuk mencegah galat JavaScript.

---

## [1.0.0] - 2026-08-16

### 🚀 Added (Rilis Awal)
* **Integrasi AI Google Gemini REST API:**
  - Model `gemini-3.5-flash-lite` dengan arsitektur multi-fallback otomatis (`gemini-2.5-flash`, `gemini-1.5-flash`).
* **Dukungan Input Multimodal Lengkap:**
  - Input teks interaktif, unggahan foto/kamera (JPG, PNG, WEBP), dan perekaman suara mikrofon langsung (*live voice notes*).
* **3 Mode Layanan Spesialis Pertanian & Peternakan:**
  - Konsultasi Umum Agronomi & Peternakan.
  - Check Kesehatan & Diagnosa AI.
  - Update Informasi & Pasar Komoditas.
* **Portal Admin Manajemen Feedback Pengguna (`/admin`):**
  - Otentikasi token bertanda tangan **HMAC SHA-256** (masa berlaku 7 hari).
  - Statistik real-time, filter status, pencarian, dan tautan langsung WhatsApp.
* **Atomic Persistent JSON Storage:**
  - Penyimpanan berkas aman `data/feedbacks.json` dengan caching in-memory.
* **Pengerasan Keamanan Produksi (*Security Hardening*):**
  - In-memory rate limiting (30 req/menit per IP), security headers, sanitasi log API key, dan penanganan graceful shutdown.
