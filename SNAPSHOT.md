# STATE SNAPSHOT — FONDASIKU

- **Versi Proyek**: `0.1.0-foundation`
- **Tanggal Update**: `2026-11-30`
- **Lokasi Proyek**: `D:\Projects\FONDASIKU`
- **Design Token Versi**: `LEGO-FROZEN-v1` (seluruh token warna, radius, stud, shadow, gloss, snap, tipografi Plus Jakarta Sans/Inter, dan ikon Phosphor Fill sesuai Bagian 3).

## Stack Aktual
- **Frontend**: React `^19.3.1` + Vite `^8.4.0` + TypeScript `~7.0.2` + Tailwind CSS v4 (`tailwindcss` + `@tailwindcss/vite`)
- **Ikon**: `@phosphor-icons/react` (`weight="fill"`, 16–30px)
- **Font**: `Plus Jakarta Sans` & `Inter` (Google Fonts, fallback `system-ui`)
- **Storage**: Belum diimplementasikan (rencana: `localStorage` + ekspor Excel/CSV + backup JSON)
- **AI**: Belum diimplementasikan (rencana: Gemini API + fallback lokal)

## Daftar File Inti
- `index.html` — Viewport mobile-first (`viewport-fit=cover`), `lang="id"`, font `Plus Jakarta Sans` & `Inter`
- `vite.config.ts` — Konfigurasi Vite + `@vitejs/plugin-react` + `@tailwindcss/vite`
- `src/index.css` — Token CSS LEGO (`--bg-baseplate` hingga `--border`), pola stud baseplate, `.lego-card`, `.lego-gloss`, `.lego-snap`, `.lego-stud`, serta animasi Loading Screen & Jojo
- `src/components/lego/LegoPrimitives.tsx` — Komponen modular `BrickCard`, `BrickButton`, `BrickChip`, `SkeletonBrick`
- `src/components/LoadingScreen.tsx` — Splash/Loading Screen LEGO dengan brick menyusun diri & stud berdenyut + tombol Lewati
- `src/components/JojoCharacter.tsx` — SVG Minifigure LEGO proporsional `JojoCharacter` (beanie rajut berlipat motif `Neo Gulp`, kacamata hitam bingkai tebal, torso trapesium cetakan `[ ACW ]`, tangan capit melengkung, kaki terpisah dengan tali serut & motif tengkorak meleleh, ujung sepatu tebal, animasi idle + reaksi klik) serta `JojoMiniAvatar`
- `src/components/BottomNav.tsx` — Navigasi bawah 4 tab (`Beranda`, `Kewajiban`, `Dompet`, `Riwayat`) dengan ikon filled & tanpa tab AI terpisah
- `src/components/HomeScreen.tsx` — Kerangka UI Beranda mobile-first (header identitas + tanggal Indonesia, kartu saldo preview, panggung Jojo terpadu dengan dialog/chip interaktif lokal, dan 2 kartu modul placeholder)
- `src/components/TabPlaceholder.tsx` — Tampilan sementara untuk tab `Kewajiban`, `Dompet`, dan `Riwayat`
- `src/App.tsx` — Root shell yang menggabungkan `LoadingScreen`, frame mobile-first `max-w-[430px]`, `HomeScreen`, `TabPlaceholder`, `BottomNav`, dan toast ringan
- `PROMPT.md` — Prompt standar proyek (Bagian 1–8) untuk estafet ke AI lain
- `SNAPSHOT.md` — State Snapshot terkini proyek

## Fitur Selesai
- Scaffold React + Vite + TypeScript + Tailwind CSS v4
- Design System LEGO lengkap sesuai token Bagian 3
- Loading Screen bertema LEGO (brick menyusun diri + stud berdenyut + tombol replay `Intro`)
- Kerangka UI Beranda mobile-first (aman di 360px) dengan Bottom Navigation 4 item
- Karakter Jojo terpadu langsung di Beranda (animasi idle + reaksi klik + balasan lokal ringan)

## Fitur WIP / Belum Dibangun (TODO)
- [ ] Struktur data & persistensi `localStorage` + validasi skema JSON Backup/Restore
- [ ] Kondisi Awal ("Masa Transisi" vs "Siklus Normal") + Batas Aman Harian + Siklus Mingguan/Bulanan
- [ ] Mesin Auto-Scale proporsional deterministik & unit test
- [ ] Modul Kewajiban Rutin, Cicilan (perhitungan tenor 6 bln / 1 thn / 2 thn / kustom), Tabungan Bersama, & Tabungan Pribadi otomatis
- [ ] Modul Multi Dompet / Bank / E-Wallet (maks 10 akun + 1 Penerima Rollover)
- [ ] Modul Catat Transaksi, Riwayat Mutasi lengkap (filter & hapus), Modal Konfirmasi Kustom, dan Ekspor Excel/CSV
- [ ] Integrasi Gemini API untuk Jojo + ekstraksi transaksi dari bahasa sehari-hari + fallback lokal offline
- [ ] Konfigurasi PWA (`manifest.webmanifest` & service worker)

## Known Bugs / Catatan Lingkungan
- Node.js (`v26.13.1`) dan npm (`11.20.0`) terpasang di `E:\NodeJs\` (belum ada di `PATH` default Windows, sehingga perintah npm dijalankan dengan `E:\NodeJs` ditambahkan ke `PATH`).
- Belum ada file logika bisnis keuangan (`src/types/`, `src/utils/`, `src/services/`) — sengaja ditahan sesuai scope fase fondasi UI awal.
