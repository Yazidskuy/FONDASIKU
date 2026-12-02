# LAPORAN PERUBAHAN PER FASE — FONDASIKU

- **Nama Proyek**: `FONDASIKU`
- **Lokasi Lokal**: `D:\Projects\FONDASIKU`
- **Repository GitHub**: https://github.com/Yazidskuy/FONDASIKU (`branch: main`)
- **AI Pengerja**: **Antigravity (Gemini 4 Hydrogen High)**
- **Total Pengerjaan**: **5 Fase (`v1.0` s/d `v1.4`)**

---

## Ringkasan Cepat Per Fase

| Fase | Versi | Commit Hash | AI Pengerja | Fokus Perubahan |
| :---: | :---: | :---: | :--- | :--- |
| **Fase 1** | `v1.0` | `105831e`, `68a8f31` | Antigravity (Gemini 4 Hydrogen High) | Scaffold Vite/React/TS/Tailwind v4, Design System LEGO, Loading Screen, Beranda, BottomNav, Jojo, `PROMPT.md`, `SNAPSHOT.md`, `README.md` |
| **Fase 2** | `v1.1` | `4df4ade` | Antigravity (Gemini 4 Hydrogen High) | Halaman `Profil`, Kondisi (Masa Transisi vs Siklus Normal), Batas Aman Harian, Auto-Scale (`hitungSkala`), & `localStorage` (`fondasiku:profil:v1`) |
| **Fase 3** | `v1.2` | `c021aa2` | Antigravity (Gemini 4 Hydrogen High) | Halaman `Dompet`, CRUD maksimal 10 akun (Bank/E-Wallet/Cash), switch eksklusif 1 Penerima Rollover, & `localStorage` (`fondasiku_wallets`) |
| **Fase 4** | `v1.3` | `37a3164` | Antigravity (Gemini 4 Hydrogen High) | Halaman `Cicilan` di tab Kewajiban, modal Tambah Cicilan, hitung otomatis Sisa Pokok & Sisa Tenor, & `localStorage` (`fondasiku_cicilan`) |
| **Fase 5** | `v1.4` | `6b22188` | Antigravity (Gemini 4 Hydrogen High) | UI halaman `Tabungan`, modal Tambah Tabungan (input Nama, Target opsional, Tanggal Setor), & routing tab `Tabungan` di BottomNav |

---

## Detail Perubahan Per Fase

### Fase 1 — Fondasi UI Awal (`v1.0`)
- **Commit**: `105831e` (*chore: fondasi awal UI FONDASIKU*) & `68a8f31` (*docs: tandai versi 1 dan riwayat pengerjaan AI*)
- **File Baru yang Dibuat**:
  - `index.html` — Setup halaman `lang="id"`, viewport mobile-first (`viewport-fit=cover`), font `Plus Jakarta Sans` & `Inter`.
  - `vite.config.ts` — Konfigurasi Vite 8 + `@vitejs/plugin-react` + `@tailwindcss/vite`.
  - `package.json` & `package-lock.json` — Dependensi React 19, Vite 8, TypeScript, Tailwind CSS v4, dan `@phosphor-icons/react`.
  - `src/index.css` — Token warna beku LEGO (`--bg-baseplate` `#EEF1F5` hingga `--border` `#D7DDE5`), radius, stud, shadow, gloss 30%, animasi snap 90ms, pola baseplate, dan keyframe Loading Screen & Jojo.
  - `src/components/lego/LegoPrimitives.tsx` — Komponen modular `BrickCard`, `BrickButton`, `BrickChip`, dan `SkeletonBrick`.
  - `src/components/LoadingScreen.tsx` — Splash/Loading Screen brick LEGO turun menyusun diri + 4 stud berdenyut + tombol `Lewati`.
  - `src/components/JojoCharacter.tsx` — SVG minifigure LEGO proporsional `JojoCharacter` (beanie rajut `Neo Gulp`, kacamata hitam tebal, torso `[ ACW ]`, tangan capit, tali serut, motif tengkorak meleleh, ujung sepatu tebal, animasi idle + reaksi klik) & `JojoMiniAvatar`.
  - `src/components/BottomNav.tsx` — Bottom Navigation awal 4 tab (`Beranda`, `Kewajiban`, `Dompet`, `Riwayat`) dengan ikon filled.
  - `src/components/HomeScreen.tsx` — Kerangka Beranda mobile-first, kartu saldo preview, panggung Jojo terpadu (interaksi lokal), dan 2 kartu preview modul.
  - `src/components/TabPlaceholder.tsx` — Placeholder sementara untuk tab yang belum dibangun.
  - `src/App.tsx` — Root shell aplikasi, state loading, navigasi tab, dan toast.
  - `PROMPT.md`, `SNAPSHOT.md`, `README.md` — Dokumentasi aturan proyek, snapshot state, dan kredit AI.
- **Sengaja Tidak Dibuat**: Logika keuangan & integrasi API Gemini.

---

### Fase 2 — Profil & Siklus Keuangan (`v1.1`)
- **Commit**: `4df4ade` (*FONDASIKU v1.1 - Fase 2: Profil dan Siklus Keuangan*)
- **File Baru yang Dibuat**:
  - `src/types/finance.ts` — Tipe `KondisiKeuangan`, `SiklusPenghasilan`, `ProfilKeuangan`, `PosAlokasiPersen`, dan `HasilAutoScale`.
  - `src/utils/financeCycle.ts` — Helper `formatRupiah`, `hitungBatasAmanHarian`, dan mesin Auto-Scale deterministik `hitungSkala` (50% / 20% / 20% / 10%).
  - `src/utils/storage.ts` — Helper `loadProfilKeuangan` dan `saveProfilKeuangan` ke `localStorage` key `fondasiku:profil:v1`.
  - `src/components/ProfileScreen.tsx` — Halaman **Profil Keuangan**: form Kondisi (`Masa Transisi` vs `Siklus Normal`), Nominal Pemasukan Utama, Siklus (`Perminggu` vs `Perbulan`), kalkulator `Batas Aman Harian`, modal konfirmasi kustom *Selesaikan Transisi*, dan tabel Auto-Scale.
- **File yang Diubah**:
  - `src/components/BottomNav.tsx` — Menambah tab ke-5 `Profil` (`UserCircleIcon` filled, `grid-cols-5`).
  - `src/components/TabPlaceholder.tsx` — Menghapus `'profil'` dari union type placeholder.
  - `src/App.tsx` — Menghubungkan state `profil` ke `localStorage` dan merender `ProfileScreen` pada tab `profil`.
  - `SNAPSHOT.md` — Diperbarui ke `v1.1` (`Pengerjaan ke-2`).
- **Sengaja Tidak Diubah**: `HomeScreen.tsx`, `JojoCharacter.tsx`, `LoadingScreen.tsx`, `LegoPrimitives.tsx`, `src/index.css`.

---

### Fase 3 — Multi-Dompet & Penerima Rollover (`v1.2`)
- **Commit**: `c021aa2` (*FONDASIKU v1.2 - Fase 3: Multi-Dompet dan Penerima Rollover*)
- **File Baru yang Dibuat**:
  - `src/types/wallet.ts` — Tipe `Dompet`, `DompetInput`, `TipeDompet` (`bank` | `ewallet` | `cash`), dan `MAX_DOMPET = 10`.
  - `src/utils/walletStorage.ts` — Persistensi `localStorage` key `fondasiku_wallets` serta helper `addWallet`, `updateWallet`, `removeWallet`, `setRolloverWallet`, dan `normalizeWallets` (menjamin maksimal 10 akun & maksimal 1 Penerima Rollover).
  - `src/components/WalletScreen.tsx` — Halaman **Dompet**: ringkasan total saldo & status Penerima Rollover, filter tipe (`Semua`, `Bank`, `E-Wallet`, `Cash`), switch eksklusif `Jadikan Rollover`, modal Tambah/Edit, dan modal konfirmasi Hapus kustom.
- **File yang Diubah**:
  - `src/components/TabPlaceholder.tsx` — Menghapus `'dompet'` dari daftar placeholder.
  - `src/App.tsx` — Menghubungkan state `wallets` ke `localStorage` (`fondasiku_wallets`) dan merender `WalletScreen` pada tab `dompet`.
  - `SNAPSHOT.md` — Diperbarui ke `v1.2` (`Pengerjaan ke-3`).
- **Sengaja Tidak Diubah**: `ProfileScreen.tsx`, `BottomNav.tsx`, `HomeScreen.tsx`, `JojoCharacter.tsx`, `src/index.css`.

---

### Fase 4 — Kewajiban & Cicilan (`v1.3`)
- **Commit**: `37a3164` (*FONDASIKU v1.3 - Fase 4: Kewajiban dan Cicilan*)
- **File Baru yang Dibuat**:
  - `src/pages/Cicilan.tsx` — Halaman **Cicilan** pada tab `Kewajiban`: ringkasan total setoran per bulan & total sisa pokok, daftar cicilan (empty state jika kosong), modal *Tambah Cicilan* (`Nama Cicilan`, `Total Pinjaman`, `Nominal Cicilan per Bulan`, `Tenor` dalam bulan dengan preset 6/12/24 atau kustom), kalkulasi otomatis `Sisa Pokok = Total Pinjaman - Nominal Cicilan` dan `Sisa Tenor = Tenor - 1`, serta persistensi `localStorage` key `fondasiku_cicilan`.
- **File yang Diubah**:
  - `src/App.tsx` — Menghubungkan tab `'kewajiban'` ke komponen `<Cicilan />`.
  - `src/components/TabPlaceholder.tsx` — Menghapus `'kewajiban'` dari daftar placeholder.
- **Sengaja Tidak Diubah**: `WalletScreen.tsx`, `ProfileScreen.tsx`, `BottomNav.tsx`, `JojoCharacter.tsx`, `HomeScreen.tsx`.

---

### Fase 5 — UI Tabungan (`v1.4`)
- **Commit**: `6b22188` (*FONDASIKU v1.4 - Fase 5: UI Tabungan*)
- **File Baru yang Dibuat**:
  - `src/pages/Tabungan.tsx` — Halaman UI statis **Tabungan**: empty state bertema LEGO, tombol `+ Tambah Tabungan`, dan modal form (*Nama Tabungan*, *Target Nominal (opsional)*, *Tanggal Setor*) dengan state form lokal (tanpa perhitungan matematika & tanpa `localStorage`).
- **File yang Diubah**:
  - `src/components/BottomNav.tsx` — Mengganti tab yang belum terpakai (`riwayat`) menjadi tab `tabungan` (`Tabungan`, `PiggyBankIcon` filled).
  - `src/App.tsx` — Menghubungkan tab `'tabungan'` ke komponen `<Tabungan />` (menggantikan fallback `TabPlaceholder`).
  - `src/components/TabPlaceholder.tsx` — Penyesuaian tipe prop `tab` agar sinkron dengan penghapusan `riwayat` dari `NavTabId`.
- **Sengaja Tidak Diubah**: `Cicilan.tsx`, `WalletScreen.tsx`, `ProfileScreen.tsx`, `JojoCharacter.tsx`, `HomeScreen.tsx`, `src/index.css`.

---

## Ringkasan Key `localStorage` Saat Ini
| Key `localStorage` | Fase | Isi Data |
| :--- | :---: | :--- |
| `fondasiku:profil:v1` | Fase 2 | `ProfilKeuangan` (kondisi, pemasukan utama, siklus, sisa uang/hari transisi) |
| `fondasiku_wallets` | Fase 3 | Array `Dompet[]` (maks 10 akun, saldo awal, dan 1 Penerima Rollover) |
| `fondasiku_cicilan` | Fase 4 | Array `CicilanItem[]` (nama, total pinjaman, nominal/bulan, tenor, sisa pokok, sisa tenor) |
| `fondasiku_tabungan` | Fase 5 & Revisi | Array `TabunganItem[]` (nama, siklus mingguan/bulanan, target opsional, setoran, hari/tanggal setor) |
| `fondasiku_mutasi` | Fase 6 & Revisi | Array `MutasiItem[]` (tipe, nominal, kategori, dompet, catatan, waktu) |

---

## Ringkasan Fase 11, Fase 12, dan Fase Revisi (`v2.2` – `v2.4`)

- **Fase 11 (`v2.2`) — Backup JSON & Ekspor CSV**
  - [ProfileScreen.tsx](file:///D:/Projects/FONDASIKU/src/components/ProfileScreen.tsx): Section **Manajemen Data** dengan tombol **Backup Data (JSON)**, **Restore Data (JSON)** (validasi + reload), dan **Ekspor ke CSV** untuk Riwayat Mutasi.
- **Fase 12 (`v2.3`) — PWA & Offline Support**
  - `public/manifest.json`, `public/sw.js`, `public/icon-192.png`, `public/icon-512.png`, `index.html` (meta PWA/iOS & link manifest), dan `src/main.tsx` (registrasi Service Worker di production & unregister di dev).
- **Fase Revisi (`v2.4`) — Sinkronisasi Antar Halaman & Perbaikan**
  - [ProfileScreen.tsx](file:///D:/Projects/FONDASIKU/src/components/ProfileScreen.tsx), [finance.ts](file:///D:/Projects/FONDASIKU/src/types/finance.ts), [storage.ts](file:///D:/Projects/FONDASIKU/src/utils/storage.ts), [App.tsx](file:///D:/Projects/FONDASIKU/src/App.tsx): Pilihan Bank/Dompet Pemasukan Utama (termasuk input nama kustom) + tombol **Simpan Profil** yang otomatis membuat/memperbarui dompet sebagai Penerima Rollover dengan saldo dari pemasukan utama dan menyinkronkan ke Dompet & Beranda.
  - [Tabungan.tsx](file:///D:/Projects/FONDASIKU/src/pages/Tabungan.tsx): Pilihan siklus **Mingguan** (Hari Setor Senin–Minggu) / **Bulanan** (Tanggal Setor 1–31), serta perhitungan otomatis nominal setoran untuk tabungan tanpa target.
  - [Riwayat.tsx](file:///D:/Projects/FONDASIKU/src/pages/Riwayat.tsx): Alert pengeluaran saat melebihi Batas Aman Harian, serta pengembalian saldo dompet otomatis saat transaksi dihapus.
