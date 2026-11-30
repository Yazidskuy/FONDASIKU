import { useState } from 'react'
import {
  CalendarBlankIcon,
  CheckCircleIcon,
  CurrencyCircleDollarIcon,
  HourglassHighIcon,
  PercentIcon,
  SlidersHorizontalIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react'
import type {
  KondisiKeuangan,
  ProfilKeuangan,
  SiklusPenghasilan,
} from '../types/finance'
import {
  formatRupiah,
  hitungBatasAmanHarian,
  hitungSkala,
} from '../utils/financeCycle'
import { BrickButton, BrickCard } from './lego/LegoPrimitives'

interface ProfileScreenProps {
  profil: ProfilKeuangan
  onUpdateProfil: (next: ProfilKeuangan) => void
  onShowNotice: (message: string) => void
}

const ALLOCATION_BADGE_COLORS: Record<'blue' | 'orange' | 'green' | 'yellow', string> = {
  blue: 'bg-[var(--brick-blue)] text-white',
  orange: 'bg-[var(--brick-orange)] text-white',
  green: 'bg-[var(--brick-green)] text-white',
  yellow: 'bg-[var(--brick-yellow)] text-[var(--text-strong)]',
}

function parseDigitsInput(raw: string): number {
  const digitsOnly = raw.replace(/\D/g, '')
  if (!digitsOnly) return 0
  return Math.min(Number(digitsOnly), 999_999_999_999)
}

/**
 * Halaman Profil & Pengaturan Kondisi Keuangan (Fase 2):
 * Mengatur kondisi (Masa Transisi / Siklus Normal), pemasukan utama, siklus,
 * kalkulator Batas Aman Harian, dan simulasi Auto-Scale proporsional.
 */
export function ProfileScreen({
  profil,
  onUpdateProfil,
  onShowNotice,
}: ProfileScreenProps) {
  const [confirmTransitionOpen, setConfirmTransitionOpen] = useState(false)
  const [pemasukanSebelumnya, setPemasukanSebelumnya] = useState<number>(
    profil.nominalPemasukan,
  )

  const commitChange = (patch: Partial<ProfilKeuangan>) => {
    onUpdateProfil({
      ...profil,
      ...patch,
      updatedAt: new Date().toISOString(),
    })
  }

  const handleKondisiChange = (kondisi: KondisiKeuangan) => {
    commitChange({ kondisi })
  }

  const handleSiklusChange = (siklus: SiklusPenghasilan) => {
    commitChange({ siklus })
  }

  const handlePemasukanChange = (raw: string) => {
    const nilaiBaru = parseDigitsInput(raw)
    if (nilaiBaru !== profil.nominalPemasukan) {
      setPemasukanSebelumnya(profil.nominalPemasukan)
      commitChange({ nominalPemasukan: nilaiBaru })
    }
  }

  const handleSisaUangChange = (raw: string) => {
    commitChange({ sisaUangTransisi: parseDigitsInput(raw) })
  }

  const handleSisaHariChange = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '')
    const parsed = digitsOnly ? Math.max(1, Math.min(Number(digitsOnly), 365)) : 1
    commitChange({ sisaHariTransisi: parsed })
  }

  const handleSelesaikanTransisi = () => {
    setConfirmTransitionOpen(false)
    commitChange({ kondisi: 'normal' })
    onShowNotice('Masa Transisi selesai! Akun masuk ke Siklus Normal.')
  }

  const batasAmanHarian = hitungBatasAmanHarian(
    profil.sisaUangTransisi,
    profil.sisaHariTransisi,
  )

  const hasilSkala = hitungSkala(
    profil.nominalPemasukan,
    profil.siklus,
    pemasukanSebelumnya,
  )

  return (
    <div className="space-y-4">
      {/* ================================================================
          HEADER PROFIL & PENGATURAN
         ================================================================ */}
      <header className="flex items-center justify-between gap-3 pt-1">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--brick-blue)] text-white shadow-[var(--shadow-brick)]">
            <SlidersHorizontalIcon weight="fill" size={20} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[12px] font-semibold text-[var(--text-muted)]">
              Pengaturan Siklus
            </p>
            <h1 className="truncate text-[20px] font-extrabold tracking-[-0.02em] text-[var(--text-strong)]">
              Profil Keuangan
            </h1>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--brick-green)] shadow-[0_2px_0_rgba(0,0,0,0.06)]">
          <CheckCircleIcon weight="fill" size={14} />
          <span>Tersimpan</span>
        </span>
      </header>

      {/* ================================================================
          1. FORM KONDISI KEUANGAN PENGGUNA
         ================================================================ */}
      <BrickCard tone="surface" studs={3} className="p-4 pt-2.5 space-y-4">
        <div>
          <h2 className="text-[15px] font-extrabold text-[var(--text-strong)]">
            Kondisi Keuangan Pengguna
          </h2>
          <p className="mt-0.5 text-[12px] font-medium text-[var(--text-muted)]">
            Atur fase berjalan, pemasukan utama, dan siklus pembagian dana.
          </p>
        </div>

        {/* a. Pilihan Kondisi */}
        <div>
          <label className="block text-[12px] font-bold text-[var(--text-strong)]">
            Kondisi Saat Ini
          </label>
          <div className="mt-2 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleKondisiChange('transisi')}
              aria-pressed={profil.kondisi === 'transisi'}
              className={`lego-snap rounded-[12px] border p-3 text-left cursor-pointer ${
                profil.kondisi === 'transisi'
                  ? 'lego-gloss bg-[var(--brick-orange)] text-white border-black/15 border-b-[3px] border-b-black/25 shadow-[var(--shadow-brick)]'
                  : 'bg-[var(--surface-2)] text-[var(--text-strong)] border-[var(--border)] hover:bg-[var(--surface)]'
              }`}
            >
              <span className="block text-[13px] font-extrabold">Masa Transisi</span>
              <span
                className={`mt-0.5 block text-[11px] font-medium ${
                  profil.kondisi === 'transisi' ? 'text-white/90' : 'text-[var(--text-muted)]'
                }`}
              >
                Pegang sisa uang berjalan
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleKondisiChange('normal')}
              aria-pressed={profil.kondisi === 'normal'}
              className={`lego-snap rounded-[12px] border p-3 text-left cursor-pointer ${
                profil.kondisi === 'normal'
                  ? 'lego-gloss bg-[var(--brick-blue)] text-white border-black/15 border-b-[3px] border-b-black/25 shadow-[var(--shadow-brick)]'
                  : 'bg-[var(--surface-2)] text-[var(--text-strong)] border-[var(--border)] hover:bg-[var(--surface)]'
              }`}
            >
              <span className="block text-[13px] font-extrabold">Siklus Normal</span>
              <span
                className={`mt-0.5 block text-[11px] font-medium ${
                  profil.kondisi === 'normal' ? 'text-white/90' : 'text-[var(--text-muted)]'
                }`}
              >
                Alokasi penuh dari gaji
              </span>
            </button>
          </div>
        </div>

        {/* b. Input Nominal Pemasukan Utama (Gaji) */}
        <div>
          <label
            htmlFor="input-pemasukan-utama"
            className="flex items-center justify-between text-[12px] font-bold text-[var(--text-strong)]"
          >
            <span>Nominal Pemasukan Utama (Gaji)</span>
            <span className="tabular-nums text-[var(--brick-blue)]">
              {formatRupiah(profil.nominalPemasukan)}
            </span>
          </label>
          <div className="mt-1.5 flex items-center rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 focus-within:border-[var(--brick-blue)] focus-within:bg-[var(--surface)]">
            <CurrencyCircleDollarIcon
              weight="fill"
              size={20}
              className="mr-2 shrink-0 text-[var(--brick-green)]"
            />
            <span className="mr-1.5 text-[14px] font-bold text-[var(--text-muted)]">Rp</span>
            <input
              id="input-pemasukan-utama"
              type="text"
              inputMode="numeric"
              value={profil.nominalPemasukan === 0 ? '' : String(profil.nominalPemasukan)}
              onChange={(e) => handlePemasukanChange(e.target.value)}
              placeholder="0"
              className="tabular-nums w-full bg-transparent text-[15px] font-bold text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
          </div>
        </div>

        {/* c. Pilihan Siklus */}
        <div>
          <label className="block text-[12px] font-bold text-[var(--text-strong)]">
            Siklus Penghasilan
          </label>
          <div className="mt-2 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleSiklusChange('mingguan')}
              aria-pressed={profil.siklus === 'mingguan'}
              className={`lego-snap flex items-center justify-center gap-2 rounded-[12px] border py-2.5 px-3 text-[13px] font-bold cursor-pointer ${
                profil.siklus === 'mingguan'
                  ? 'lego-gloss bg-[var(--brick-yellow)] text-[var(--text-strong)] border-black/15 border-b-[3px] border-b-black/20 shadow-[var(--shadow-brick)]'
                  : 'bg-[var(--surface-2)] text-[var(--text-muted)] border-[var(--border)] hover:text-[var(--text-strong)]'
              }`}
            >
              <CalendarBlankIcon weight="fill" size={18} />
              <span>Perminggu</span>
            </button>

            <button
              type="button"
              onClick={() => handleSiklusChange('bulanan')}
              aria-pressed={profil.siklus === 'bulanan'}
              className={`lego-snap flex items-center justify-center gap-2 rounded-[12px] border py-2.5 px-3 text-[13px] font-bold cursor-pointer ${
                profil.siklus === 'bulanan'
                  ? 'lego-gloss bg-[var(--brick-yellow)] text-[var(--text-strong)] border-black/15 border-b-[3px] border-b-black/20 shadow-[var(--shadow-brick)]'
                  : 'bg-[var(--surface-2)] text-[var(--text-muted)] border-[var(--border)] hover:text-[var(--text-strong)]'
              }`}
            >
              <CalendarBlankIcon weight="fill" size={18} />
              <span>Perbulan</span>
            </button>
          </div>
        </div>
      </BrickCard>

      {/* ================================================================
          2. KALKULATOR MASA TRANSISI (MUNCUL SAAT KONDISI = TRANSISI)
         ================================================================ */}
      {profil.kondisi === 'transisi' && (
        <BrickCard tone="surface" studs={3} className="p-4 pt-2.5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] bg-[var(--brick-orange)] text-white">
                <HourglassHighIcon weight="fill" size={16} />
              </span>
              <div>
                <h2 className="text-[15px] font-extrabold text-[var(--text-strong)]">
                  Mode Masa Transisi
                </h2>
                <p className="text-[11px] font-medium text-[var(--text-muted)]">
                  Hitung batas harian sampai gajian berikutnya
                </p>
              </div>
            </div>

            <span className="rounded-full bg-[var(--brick-orange)]/15 px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--brick-orange)]">
              TRANSISI
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="input-sisa-uang"
                className="block text-[12px] font-bold text-[var(--text-strong)]"
              >
                Sisa Uang Saat Ini
              </label>
              <div className="mt-1.5 flex items-center rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 focus-within:border-[var(--brick-orange)] focus-within:bg-[var(--surface)]">
                <span className="mr-1.5 text-[13px] font-bold text-[var(--text-muted)]">Rp</span>
                <input
                  id="input-sisa-uang"
                  type="text"
                  inputMode="numeric"
                  value={profil.sisaUangTransisi === 0 ? '' : String(profil.sisaUangTransisi)}
                  onChange={(e) => handleSisaUangChange(e.target.value)}
                  placeholder="0"
                  className="tabular-nums w-full bg-transparent text-[14px] font-bold text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="input-sisa-hari"
                className="block text-[12px] font-bold text-[var(--text-strong)]"
              >
                Sisa Hari (menuju gajian)
              </label>
              <div className="mt-1.5 flex items-center rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 focus-within:border-[var(--brick-orange)] focus-within:bg-[var(--surface)]">
                <input
                  id="input-sisa-hari"
                  type="text"
                  inputMode="numeric"
                  value={String(profil.sisaHariTransisi)}
                  onChange={(e) => handleSisaHariChange(e.target.value)}
                  placeholder="1"
                  className="tabular-nums w-full bg-transparent text-[14px] font-bold text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:outline-none"
                />
                <span className="ml-1.5 shrink-0 text-[12px] font-bold text-[var(--text-muted)]">
                  hari
                </span>
              </div>
            </div>
          </div>

          {/* Hasil Batas Aman Harian */}
          <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface-2)] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[12px] font-semibold text-[var(--text-muted)]">
                  Batas Aman Harian
                </p>
                <p className="tabular-nums mt-0.5 text-[22px] font-extrabold text-[var(--brick-orange)]">
                  {formatRupiah(batasAmanHarian)}
                  <span className="text-[12px] font-semibold text-[var(--text-muted)]">
                    {' '}
                    / hari
                  </span>
                </p>
              </div>

              <div className="text-right">
                <p className="text-[11px] font-semibold text-[var(--text-muted)]">Rumus</p>
                <p className="tabular-nums text-[12px] font-bold text-[var(--text-strong)]">
                  {formatRupiah(profil.sisaUangTransisi)} ÷ {profil.sisaHariTransisi} hr
                </p>
              </div>
            </div>
          </div>

          <BrickButton
            variant="primary"
            onClick={() => setConfirmTransitionOpen(true)}
            className="w-full"
          >
            <CheckCircleIcon weight="fill" size={18} />
            <span>Selesaikan Transisi</span>
          </BrickButton>
        </BrickCard>
      )}

      {/* ================================================================
          3. SIMULASI AUTO-SCALE PROPORSIONAL (hitungSkala)
         ================================================================ */}
      <BrickCard tone="surface" studs={3} className="p-4 pt-2.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] bg-[var(--brick-green)] text-white">
              <PercentIcon weight="fill" size={16} />
            </span>
            <div>
              <h2 className="text-[15px] font-extrabold text-[var(--text-strong)]">
                Auto-Scale Alokasi
              </h2>
              <p className="text-[11px] font-medium text-[var(--text-muted)]">
                Otomatis skala proporsional per {profil.siklus === 'mingguan' ? 'minggu' : 'bulan'}
              </p>
            </div>
          </div>

          <span className="tabular-nums rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-bold text-[var(--text-strong)]">
            {formatRupiah(hasilSkala.estimasiHarian)}/hr
          </span>
        </div>

        <div className="space-y-2">
          {hasilSkala.alokasi.map((pos) => (
            <div
              key={pos.id}
              className="flex items-center justify-between gap-2 rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2.5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`tabular-nums inline-flex h-7 min-w-[44px] items-center justify-center rounded-[8px] px-1.5 text-[12px] font-extrabold ${ALLOCATION_BADGE_COLORS[pos.warnaToken]}`}
                >
                  {pos.persentase}%
                </span>
                <span className="truncate text-[13px] font-bold text-[var(--text-strong)]">
                  {pos.nama}
                </span>
              </div>
              <span className="tabular-nums shrink-0 text-[14px] font-extrabold text-[var(--text-strong)]">
                {formatRupiah(pos.nominal)}
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border)] pt-2.5 text-[12px]">
          <span className="font-semibold text-[var(--text-muted)]">
            Total Alokasi (100%)
          </span>
          <span className="tabular-nums font-extrabold text-[var(--brick-blue)]">
            {formatRupiah(hasilSkala.totalTerhitung)}
          </span>
        </div>
      </BrickCard>

      {/* ================================================================
          MODAL KONFIRMASI KUSTOM SELESAIKAN TRANSISI
         ================================================================ */}
      {confirmTransitionOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-transisi-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-[2px]"
        >
          <BrickCard tone="surface" studs={3} className="w-full max-w-[360px] p-5 pt-3">
            <div className="mt-1 flex items-center gap-2.5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--brick-orange)]/15 text-[var(--brick-orange)]">
                <WarningCircleIcon weight="fill" size={24} />
              </span>
              <div>
                <h3
                  id="modal-transisi-title"
                  className="text-[16px] font-extrabold text-[var(--text-strong)]"
                >
                  Selesaikan Masa Transisi?
                </h3>
                <p className="text-[12px] font-medium text-[var(--text-muted)]">
                  Status akan berpindah ke Siklus Normal.
                </p>
              </div>
            </div>

            <p className="mt-3 rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] p-3 text-[13px] font-medium leading-relaxed text-[var(--text-strong)]">
              Kamu tetap bisa mengaktifkan kembali Masa Transisi kapan saja dari halaman Profil ini.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <BrickButton
                variant="surface"
                onClick={() => setConfirmTransitionOpen(false)}
              >
                Batal
              </BrickButton>
              <BrickButton
                variant="secondary"
                onClick={handleSelesaikanTransisi}
              >
                Ya, Selesaikan
              </BrickButton>
            </div>
          </BrickCard>
        </div>
      )}
    </div>
  )
}
