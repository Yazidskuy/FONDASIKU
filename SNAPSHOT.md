# STATE SNAPSHOT — FONDASIKU

- **Versi Proyek**: `2.4.0` (**Versi 2.4** — Fase Revisi: Sinkronisasi Antar Halaman & Logika Tabungan/Alert)
- **Tanggal Update**: `2026-12-02`
- **Lokasi Proyek**: `D:\Projects\FONDASIKU`
- **Repository GitHub**: `https://github.com/Yazidskuy/FONDASIKU` (`branch: main`)
- **AI Pengerja Terakhir**: **Antigravity (Gemini 4 Hydrogen Medium)**
- **Total Pengerjaan di AI Ini**: **12 kali** (`v1.0` s/d `v2.0`, `v2.2` s/d `v2.4`)
- **Design Token Versi**: `LEGO-FROZEN-v1` (seluruh token warna, radius, stud, shadow, gloss, snap, tipografi Plus Jakarta Sans/Inter, dan ikon Phosphor Fill sesuai Bagian 3).

## Riwayat Pengerjaan AI
| Pengerjaan ke- | Versi | AI / Model Pengerja | Tanggal | Cakupan |
| :---: | :---: | :--- | :---: | :--- |
| 1 | `v1.0` | Antigravity (Gemini 4 Hydrogen High) | 2026-11-30 | Fase 1: Scaffold React+Vite+TS+Tailwind v4, Design System LEGO, Loading Screen LEGO, kerangka Beranda mobile-first + BottomNav, karakter Jojo, `PROMPT.md`, `SNAPSHOT.md`, `README.md`, & push awal GitHub. |
| 2 | `v1.1` | Antigravity (Gemini 4 Hydrogen High) | 2026-11-30 | Fase 2: Tab & halaman `Profil` (`ProfileScreen.tsx`), form Kondisi (Masa Transisi vs Siklus Normal), kalkulator Batas Aman Harian + modal konfirmasi Selesaikan Transisi, mesin Auto-Scale (`hitungSkala`), serta persistensi `localStorage` (`fondasiku:profil:v1`). |
| 3 | `v1.2` | Antigravity (Gemini 4 Hydrogen High) | 2026-11-30 | Fase 3: Halaman `Dompet` (`WalletScreen.tsx`), CRUD Multi-Dompet maksimal 10 akun (Bank/E-Wallet/Cash), switch eksklusif 1 Penerima Rollover, filter tipe, dan persistensi `localStorage` (`fondasiku_wallets`). |
| 4 | `v1.3` | Antigravity (Gemini 4 Hydrogen High) | 2026-11-30 | Fase 4: Halaman `Cicilan` (`src/pages/Cicilan.tsx`) pada tab `Kewajiban`, modal Tambah Cicilan, kalkulasi otomatis Sisa Pokok & Sisa Tenor, dan persistensi `localStorage` (`fondasiku_cicilan`). |
| 5 | `v1.4` | Antigravity (Gemini 4 Hydrogen High) | 2026-11-30 | Fase 5 (UI): Halaman `Tabungan` (`src/pages/Tabungan.tsx`), modal form Tambah Tabungan (Nama Tabungan, Target Nominal opsional, Tanggal Setor), dan koneksi tab `Tabungan` di `BottomNav.tsx` & `App.tsx`. |
| 6 | `v1.5` | Antigravity (Gemini 4 Hydrogen High) | 2026-11-30 | Fase 5 (Logika): Simpan daftar tabungan ke array state + `localStorage` (`fondasiku_tabungan`), hapus dengan modal konfirmasi kustom LEGO, dan sinkronisasi UI `BrickCard` & `BrickButton`. |
| 7 | `v1.6` | Antigravity (Gemini 4 Hydrogen High) | 2026-11-30 | Fase 6: Halaman `Riwayat` (`src/pages/Riwayat.tsx`) pada tab paling kanan `BottomNav`, fitur Catat Transaksi (Pemasukan/Pengeluaran/Bonus + pilih dompet dari `fondasiku_wallets`), filter (Semua/Pemasukan/Pengeluaran), hapus dengan modal kustom LEGO, dan `localStorage` (`fondasiku_mutasi`). |
| 8 | `v1.7` | Antigravity (Gemini 4 Hydrogen High) | 2026-11-30 | Fase 7: Chat UI & Gemini API integration (pre‑beta). |
| 9 | `v1.8` | Antigravity (Gemini 4 Hydrogen High) | 2026-11-30 | Fase 8: Penyempurnaan UI, optimasi performa, persiapan AI. |
| 10 | `v2.0` | Antigravity (Gemini 3.5 Flash) | 2026-11-30 | Fase 9: Jojo AI berfungsi penuh dengan model Gemini 3.5 Flash. |
| 11 | `v2.1` | Cline (Gemini 3.5 Flash) | 2026-12-01 | Fase 10: Sinkronisasi Saldo otomatis antara Riwayat Mutasi, Beranda, dan Dompet. |
| 12 | `v2.2` | Antigravity (Gemini 4 Hydrogen Medium) | 2026-12-02 | Fase 11: Section Manajemen Data di `ProfileScreen.tsx` — Backup Data (JSON), Restore Data (JSON), dan Ekspor ke CSV (Riwayat Mutasi). |
| 13 | `v2.3` | Antigravity (Gemini 4 Hydrogen Medium) | 2026-12-02 | Fase 12: Konfigurasi PWA (`public/manifest.json`, `public/sw.js`, ikon `192x192` & `512x512` LEGO, meta tag iOS & manifest di `index.html`, dan registrasi Service Worker di `src/main.tsx`). |
| 14 | `v2.4` | Antigravity (Gemini 4 Hydrogen Medium) | 2026-12-02 | Fase Revisi: Sinkronisasi Bank/Dompet Pemasukan Utama ke `fondasiku_wallets` (Rollover), Siklus Tabungan (Mingguan/Bulanan) + estimasi setor otomatis tanpa target, dan Alert Pengeluaran melebihi Batas Aman Harian di `Riwayat`. |

## Stack Aktual
- **Frontend**: React `^19.3.1` + Vite `^8.4.0` + TypeScript `~7.0.2` + Tailwind CSS v4 (`tailwindcss` + `@tailwindcss/vite`)
- **Ikon**: `@phosphor-icons/react` (`weight="fill"`, 16–30px)
- **Font**: `Plus Jakarta Sans` & `Inter` (Google Fonts, fallback `system-ui`)
- **Storage**: `localStorage` aktif untuk profil (`fondasiku:profil:v1`), dompet (`fondasiku_wallets`), cicilan (`fondasiku_cicilan`), tabungan (`fondasiku_tabungan`), dan mutasi (`fondasiku_mutasi`); ekspor Excel/CSV & backup JSON menyusul
- **AI**: Belum diimplementasikan (rencana: Gemini API + fallback lokal)

## Daftar File Inti
- `index.html` — Viewport mobile-first (`viewport-fit=cover`), `lang="id"`, font `Plus Jakarta Sans` & `Inter`
- `vite.config.ts` — Konfigurasi Vite + `@vitejs/plugin-react` + `@tailwindcss/vite`
- `src/index.css` — Token CSS LEGO (`--bg-baseplate` hingga `--border`), pola stud baseplate, `.lego-card`, `.lego-gloss`, `.lego-snap`, `.lego-stud`, serta animasi Loading Screen & Jojo
- `src/components/lego/LegoPrimitives.tsx` — Komponen modular `BrickCard`, `BrickButton`, `BrickChip`, `SkeletonBrick`
- `src/components/LoadingScreen.tsx` — Splash/Loading Screen LEGO dengan brick menyusun diri & stud berdenyut + tombol Lewati
- `src/components/JojoCharacter.tsx` — SVG Minifigure LEGO proporsional `JojoCharacter` & `JojoMiniAvatar`
- `src/components/BottomNav.tsx` — Navigasi bawah 6 tab (`Beranda`, `Kewajiban`, `Dompet`, `Tabungan`, `Profil`, `Riwayat`) dengan ikon filled & tanpa tab AI terpisah
- `src/components/HomeScreen.tsx` — Kerangka UI Beranda mobile-first & panggung Jojo terpadu
- `src/components/ProfileScreen.tsx` — Halaman Profil & Pengaturan Kondisi Keuangan (Masa Transisi vs Siklus Normal, Batas Aman Harian, modal konfirmasi Selesaikan Transisi, & simulasi Auto-Scale)
- `src/components/WalletScreen.tsx` — Halaman Multi-Dompet (CRUD maks 10 dompet Bank/E-Wallet/Cash, filter tipe, switch eksklusif Penerima Rollover, modal tambah/edit & konfirmasi hapus)
- `src/pages/Cicilan.tsx` — Halaman Cicilan (tab `Kewajiban`): ringkasan wajib/bulan & sisa pokok, modal Tambah Cicilan, kalkulasi otomatis Sisa Pokok & Sisa Tenor, `localStorage` (`fondasiku_cicilan`)
- `src/pages/Tabungan.tsx` — Halaman Tabungan (tab `Tabungan`): ringkasan target, daftar pos tabungan, modal tambah, hapus dengan modal konfirmasi kustom LEGO, dan `localStorage` (`fondasiku_tabungan`)
- `src/pages/Riwayat.tsx` — Halaman Riwayat Mutasi & Pencatatan (tab `Riwayat`): Catat Transaksi (Pemasukan/Pengeluaran/Bonus), pilihan dompet dari `fondasiku_wallets`, filter (Semua/Pemasukan/Pengeluaran), hapus dengan modal kustom LEGO, dan `localStorage` (`fondasiku_mutasi`)
- `src/components/TabPlaceholder.tsx` — Komponen placeholder legacy (saat ini tidak dirender di `App.tsx`)
- `src/types/finance.ts` — Tipe data `ProfilKeuangan`, `KondisiKeuangan`, `SiklusPenghasilan`, `HasilAutoScale`
- `src/types/wallet.ts` — Tipe data `Dompet`, `DompetInput`, `TipeDompet`, `MAX_DOMPET` (10)
- `src/utils/financeCycle.ts` — Helper `formatRupiah`, `hitungBatasAmanHarian`, dan `hitungSkala` (Auto-Scale deterministik)
- `src/utils/storage.ts` — Helper `loadProfilKeuangan` & `saveProfilKeuangan` (`localStorage` key `fondasiku:profil:v1`)
- `src/utils/walletStorage.ts` — Helper `loadWallets`, `saveWallets`, `addWallet`, `updateWallet`, `removeWallet`, `setRolloverWallet` (`localStorage` key `fondasiku_wallets`)
- `src/App.tsx` — Root shell yang menggabungkan `LoadingScreen`, state `profil` & `wallets` terhubung ke `localStorage`, frame mobile-first `max-w-[430px]`, 5 halaman tab, `BottomNav`, dan toast ringan
- `PROMPT.md` — Prompt standar proyek (Bagian 1–8) untuk estafet ke AI lain
- `SNAPSHOT.md` — State Snapshot terkini proyek
- `LAPORAN_PERUBAHAN.md` — Laporan detail perubahan file per fase (`Fase 1` s/d `Fase 5`)
- `README.md` — Ringkasan proyek, tabel kredit AI, & panduan estafet

## Fitur Selesai
- **Fase 1**: Scaffold, Design System LEGO, Loading Screen LEGO, Beranda mobile-first, BottomNav, & Jojo terpadu
- **Fase 2**: Halaman Profil & Pengaturan Kondisi Keuangan (Masa Transisi vs Siklus Normal, Batas Aman Harian + modal konfirmasi Selesaikan Transisi, `hitungSkala` Auto-Scale, `localStorage` `fondasiku:profil:v1`)
- **Fase 3**: Halaman Multi-Dompet (`WalletScreen`), CRUD maks 10 akun, filter tipe, switch eksklusif 1 Penerima Rollover, & `localStorage` `fondasiku_wallets`
- **Fase 4**: Halaman Cicilan (`src/pages/Cicilan.tsx`), modal Tambah Cicilan, kalkulasi otomatis Sisa Pokok & Sisa Tenor, & `localStorage` `fondasiku_cicilan`
- **Fase 5**: Halaman Tabungan (`src/pages/Tabungan.tsx`) lengkap dengan array state, modal Tambah Tabungan, modal konfirmasi Hapus kustom LEGO, dan persistensi `localStorage` (`fondasiku_tabungan`)
- **Fase 6**: Halaman Riwayat (`src/pages/Riwayat.tsx`) pada tab paling kanan BottomNav, Catat Transaksi (Pemasukan/Pengeluaran/Bonus, kategori, pilih dompet dari `fondasiku_wallets`, catatan), daftar urut terbaru, filter (Semua/Pemasukan/Pengeluaran), modal hapus kustom LEGO, dan `localStorage` (`fondasiku_mutasi`)

- **Fase 10**: Sinkronisasi Saldo otomatis
- **Fase 11**: Section Manajemen Data di `ProfileScreen.tsx` (Backup Data JSON seluruh key `localStorage` FONDASIKU, Restore Data JSON + validasi & reload, dan Ekspor ke CSV untuk Riwayat Mutasi)
- **Fase 12**: Konfigurasi PWA lengkap (`public/manifest.json`, `public/sw.js`, ikon LEGO `icon-192.png` & `icon-512.png`, meta tag iOS & link manifest di `index.html`, serta registrasi Service Worker di `src/main.tsx`)
- **Fase Revisi (`v2.4`)**: Sinkronisasi Bank/Dompet Pemasukan Utama ke `fondasiku_wallets` (auto-create saldo Rp0 + Rollover), Siklus Tabungan (Mingguan/Bulanan) & kalkulasi otomatis tabungan tanpa target, serta Alert Pengeluaran melebihi Batas Aman Harian di `Riwayat.tsx`

## Fitur WIP / Belum Dibangun (TODO)
- [ ] Kewajiban Rutin non-cicilan & jadwal perminggu/perbulan
- [ ] Filter tanggal/akun lanjutan di `Riwayat`

## Known Bugs / Catatan Lingkungan
- Node.js (`v26.13.1`) dan npm (`11.20.0`) terpasang di `E:\NodeJs\` (belum ada di `PATH` default Windows pada beberapa sesi shell lama).
- `oxlint` masih memiliki 1 warning pra-eksis di `src/components/HomeScreen.tsx:48` (`new Date()` saat render).
