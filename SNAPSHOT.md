# STATE SNAPSHOT — FONDASIKU

- **Versi Proyek**: `1.2.0` (**Versi 1.2** — Fase 3: Multi-Dompet & Penerima Rollover)
- **Tanggal Update**: `2026-11-30`
- **Lokasi Proyek**: `D:\Projects\FONDASIKU`
- **Repository GitHub**: `https://github.com/Yazidskuy/FONDASIKU` (`branch: main`)
- **AI Pengerja Terakhir**: **Antigravity (Gemini 4 Hydrogen High)**
- **Total Pengerjaan di AI Ini**: **3 kali** (`Pengerjaan ke-3`)
- **Design Token Versi**: `LEGO-FROZEN-v1` (seluruh token warna, radius, stud, shadow, gloss, snap, tipografi Plus Jakarta Sans/Inter, dan ikon Phosphor Fill sesuai Bagian 3).

## Riwayat Pengerjaan AI
| Pengerjaan ke- | Versi | AI / Model Pengerja | Tanggal | Cakupan |
| :---: | :---: | :--- | :---: | :--- |
| 1 | `v1.0` | Antigravity (Gemini 4 Hydrogen High) | 2026-11-30 | Scaffold React+Vite+TS+Tailwind v4, Design System LEGO, Loading Screen LEGO, kerangka Beranda mobile-first + BottomNav 4 tab, karakter Jojo, `PROMPT.md`, `SNAPSHOT.md`, `README.md`, & push awal GitHub. |
| 2 | `v1.1` | Antigravity (Gemini 4 Hydrogen High) | 2026-11-30 | Fase 2: Tab & halaman `Profil` (`ProfileScreen.tsx`), form Kondisi (Masa Transisi vs Siklus Normal), kalkulator Batas Aman Harian + modal konfirmasi Selesaikan Transisi, mesin Auto-Scale (`hitungSkala`), serta persistensi `localStorage` (`fondasiku:profil:v1`). |
| 3 | `v1.2` | Antigravity (Gemini 4 Hydrogen High) | 2026-11-30 | Fase 3: Halaman `Dompet` (`WalletScreen.tsx`), CRUD Multi-Dompet maksimal 10 akun (Bank/E-Wallet/Cash), switch eksklusif 1 Penerima Rollover, filter tipe, dan persistensi `localStorage` (`fondasiku_wallets`). |

## Stack Aktual
- **Frontend**: React `^19.3.1` + Vite `^8.4.0` + TypeScript `~7.0.2` + Tailwind CSS v4 (`tailwindcss` + `@tailwindcss/vite`)
- **Ikon**: `@phosphor-icons/react` (`weight="fill"`, 16–30px)
- **Font**: `Plus Jakarta Sans` & `Inter` (Google Fonts, fallback `system-ui`)
- **Storage**: `localStorage` aktif untuk profil (`fondasiku:profil:v1`) dan dompet (`fondasiku_wallets`); ekspor Excel/CSV & backup JSON menyusul
- **AI**: Belum diimplementasikan (rencana: Gemini API + fallback lokal)

## Daftar File Inti
- `index.html` — Viewport mobile-first (`viewport-fit=cover`), `lang="id"`, font `Plus Jakarta Sans` & `Inter`
- `vite.config.ts` — Konfigurasi Vite + `@vitejs/plugin-react` + `@tailwindcss/vite`
- `src/index.css` — Token CSS LEGO (`--bg-baseplate` hingga `--border`), pola stud baseplate, `.lego-card`, `.lego-gloss`, `.lego-snap`, `.lego-stud`, serta animasi Loading Screen & Jojo
- `src/components/lego/LegoPrimitives.tsx` — Komponen modular `BrickCard`, `BrickButton`, `BrickChip`, `SkeletonBrick`
- `src/components/LoadingScreen.tsx` — Splash/Loading Screen LEGO dengan brick menyusun diri & stud berdenyut + tombol Lewati
- `src/components/JojoCharacter.tsx` — SVG Minifigure LEGO proporsional `JojoCharacter` (beanie rajut berlipat motif `Neo Gulp`, kacamata hitam bingkai tebal, torso trapesium cetakan `[ ACW ]`, tangan capit melengkung, kaki terpisah dengan tali serut & motif tengkorak meleleh, ujung sepatu tebal, animasi idle + reaksi klik) serta `JojoMiniAvatar`
- `src/components/BottomNav.tsx` — Navigasi bawah 5 tab (`Beranda`, `Kewajiban`, `Dompet`, `Riwayat`, `Profil`) dengan ikon filled & tanpa tab AI terpisah
- `src/components/HomeScreen.tsx` — Kerangka UI Beranda mobile-first (header identitas + tanggal Indonesia, kartu saldo preview, panggung Jojo terpadu dengan dialog/chip interaktif lokal, dan 2 kartu modul placeholder)
- `src/components/ProfileScreen.tsx` — Halaman Profil & Pengaturan Kondisi Keuangan (Masa Transisi vs Siklus Normal, Batas Aman Harian, modal konfirmasi Selesaikan Transisi, & simulasi Auto-Scale)
- `src/components/WalletScreen.tsx` — Halaman Multi-Dompet (CRUD maks 10 dompet Bank/E-Wallet/Cash, filter tipe, switch eksklusif Penerima Rollover, modal tambah/edit & konfirmasi hapus)
- `src/components/TabPlaceholder.tsx` — Tampilan sementara untuk tab `Kewajiban` dan `Riwayat`
- `src/types/finance.ts` — Tipe data `ProfilKeuangan`, `KondisiKeuangan`, `SiklusPenghasilan`, `HasilAutoScale`
- `src/types/wallet.ts` — Tipe data `Dompet`, `DompetInput`, `TipeDompet`, `MAX_DOMPET` (10)
- `src/utils/financeCycle.ts` — Helper `formatRupiah`, `hitungBatasAmanHarian`, dan `hitungSkala` (Auto-Scale deterministik)
- `src/utils/storage.ts` — Helper `loadProfilKeuangan` & `saveProfilKeuangan` (`localStorage` key `fondasiku:profil:v1`)
- `src/utils/walletStorage.ts` — Helper `loadWallets`, `saveWallets`, `addWallet`, `updateWallet`, `removeWallet`, `setRolloverWallet` (`localStorage` key `fondasiku_wallets`)
- `src/App.tsx` — Root shell yang menggabungkan `LoadingScreen`, state `profil` & `wallets` terhubung ke `localStorage`, frame mobile-first `max-w-[430px]`, `HomeScreen`, `ProfileScreen`, `WalletScreen`, `TabPlaceholder`, `BottomNav`, dan toast ringan
- `PROMPT.md` — Prompt standar proyek (Bagian 1–8) untuk estafet ke AI lain
- `SNAPSHOT.md` — State Snapshot terkini proyek

## Fitur Selesai
- Scaffold React + Vite + TypeScript + Tailwind CSS v4
- Design System LEGO lengkap sesuai token Bagian 3
- Loading Screen bertema LEGO (brick menyusun diri + stud berdenyut + tombol replay `Intro`)
- Kerangka UI Beranda mobile-first (aman di 360px) dengan Bottom Navigation 5 item (`Beranda`, `Kewajiban`, `Dompet`, `Riwayat`, `Profil`)
- Karakter Jojo terpadu langsung di Beranda (animasi idle + reaksi klik + balasan lokal ringan)
- Halaman Profil & Pengaturan Kondisi Keuangan (Masa Transisi vs Siklus Normal, Nominal Pemasukan Utama, Siklus Perminggu vs Perbulan)
- Logika Masa Transisi (input Sisa Uang & Sisa Hari, kalkulasi otomatis Batas Aman Harian, tombol & modal konfirmasi kustom Selesaikan Transisi)
- Logika Auto-Scale deterministik (`hitungSkala`) yang menskalakan pos alokasi persentase (50% / 20% / 20% / 10%) secara proporsional
- Persistensi state Profil & Siklus ke `localStorage` (`fondasiku:profil:v1`) yang tetap terjaga saat refresh
- Halaman Multi-Dompet (`WalletScreen`) dengan CRUD maksimal 10 akun (Bank, E-Wallet, Cash), filter tipe, modal tambah/edit/hapus kustom, penetapan eksklusif 1 Penerima Rollover, dan persistensi `localStorage` (`fondasiku_wallets`)

## Fitur WIP / Belum Dibangun (TODO)
- [ ] Validasi skema JSON Backup/Restore & ekspor Excel/CSV
- [ ] Unit test formal untuk `hitungSkala`, `hitungBatasAmanHarian`, dan `walletStorage`
- [ ] Modul Kewajiban Rutin, Cicilan (perhitungan tenor 6 bln / 1 thn / 2 thn / kustom), Tabungan Bersama, & Tabungan Pribadi otomatis
- [ ] Modul Catat Transaksi, Riwayat Mutasi lengkap (filter & hapus)
- [ ] Integrasi Gemini API untuk Jojo + ekstraksi transaksi dari bahasa sehari-hari + fallback lokal offline
- [ ] Konfigurasi PWA (`manifest.webmanifest` & service worker)

## Known Bugs / Catatan Lingkungan
- Node.js (`v26.13.1`) dan npm (`11.20.0`) terpasang di `E:\NodeJs\` (belum ada di `PATH` default Windows pada beberapa sesi shell lama).
- Belum ada modul kewajiban/cicilan, riwayat mutasi, maupun API Gemini — sengaja ditahan sesuai batasan Fase 3.
