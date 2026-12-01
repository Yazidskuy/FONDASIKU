# FONDASIKU — Versi `v2.1` (Fase 10)

Aplikasi keuangan pribadi berbasis **Web Mobile (Mobile-First)** bertema **LEGO** dengan asisten terpadu **Jojo**.

> **Status saat ini**: **Fase 10 (`v2.1` — Sinkronisasi Saldo)**  
> Pencatatan mutasi di halaman Riwayat kini otomatis menyinkronkan saldo dompet di `localStorage` dan menampilkan Total Saldo di Beranda.

---

## Keterangan Pengerjaan & Kredit AI

| Pengerjaan ke- | Versi | AI / Model Pengerja | Tanggal | Ringkasan Hasil |
| :---: | :---: | :--- | :---: | :--- |
| **1** | `v1.0` | **Antigravity (Gemini 4 Hydrogen High)** | 2026-11-30 | **Fase 1**: Scaffold Vite/React/TS/Tailwind v4, Design System LEGO, Loading Screen LEGO, kerangka Beranda mobile-first, BottomNav, karakter Jojo terpadu, `PROMPT.md`, `SNAPSHOT.md`, & push awal GitHub. |
| **2** | `v1.1` | **Antigravity (Gemini 4 Hydrogen High)** | 2026-11-30 | **Fase 2**: Halaman `Profil` (`ProfileScreen.tsx`), kondisi Masa Transisi vs Siklus Normal, Batas Aman Harian, Auto-Scale (`hitungSkala`), & `localStorage` (`fondasiku:profil:v1`). |
| **3** | `v1.2` | **Antigravity (Gemini 4 Hydrogen High)** | 2026-11-30 | **Fase 3**: Halaman `Dompet` (`WalletScreen.tsx`), CRUD maks 10 akun (Bank/E-Wallet/Cash), switch eksklusif 1 Penerima Rollover, & `localStorage` (`fondasiku_wallets`). |
| **4** | `v1.3` | **Antigravity (Gemini 4 Hydrogen High)** | 2026-11-30 | **Fase 4**: Halaman `Cicilan` (`src/pages/Cicilan.tsx`) pada tab Kewajiban, modal Tambah Cicilan, kalkulasi otomatis Sisa Pokok & Sisa Tenor, & `localStorage` (`fondasiku_cicilan`). |
| **5** | `v1.4` | **Antigravity (Gemini 4 Hydrogen High)** | 2026-11-30 | **Fase 5**: UI halaman `Tabungan` (`src/pages/Tabungan.tsx`), modal Tambah Tabungan (Nama, Target opsional, Tanggal Setor), & routing tab `Tabungan` di BottomNav. |
| **6** | `v1.5` | **Antigravity (Gemini 4 Hydrogen High)** | 2026-11-30 | **Fase 6**: Halaman Riwayat Mutasi UI & logika, `localStorage` `fondasiku_mutasi`. |
| **7** | `v1.6` | **Antigravity (Gemini 4 Hydrogen High)** | 2026-11-30 | **Fase 7**: Chat UI & Gemini API integration (pre‑beta). |
| **8** | `v1.7` | **Antigravity (Gemini 4 Hydrogen High)** | 2026-11-30 | **Fase 8**: Penyempurnaan UI, optimasi performa, persiapan AI. |
| **9** | `v2.0` | **Antigravity (Gemini 3.5 Flash)** | 2026-11-30 | **Fase 9**: Jojo AI berfungsi penuh dengan model Gemini 3.5 Flash. |
| **10** | `v2.1` | **Cline (Senior Frontend Engineer)** | 2026-12-01 | **Fase 10**: Sinkronisasi Saldo otomatis di `src/pages/Riwayat.tsx` & Total Saldo Beranda di `src/components/HomeScreen.tsx`. |
| **11** | `v2.2` | — | — | **Fase 11**: Backup JSON (belum dimulai). |
| **12** | `v2.3` | — | — | **Fase 12**: PWA (belum dimulai). |

> Detail lengkap file yang dibuat dan diubah pada setiap fase tersedia di **[LAPORAN_PERUBAHAN.md](./LAPORAN_PERUBAHAN.md)**.

---

## Panduan Estafet ke AI Lain

1. Baca aturan proyek di [PROMPT.md](./PROMPT.md) (Bagian 1–8).
2. Baca status terkini di [SNAPSHOT.md](./SNAPSHOT.md) (Bagian 6) dan riwayat per fase di [LAPORAN_PERUBAHAN.md](./LAPORAN_PERUBAHAN.md).
3. Jalankan proyek secara lokal:
   ```bash
   npm install
   npm run dev
   ```
