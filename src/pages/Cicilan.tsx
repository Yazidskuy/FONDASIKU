import { useEffect, useState } from 'react'
import {
  CalendarBlankIcon,
  PlusCircleIcon,
  ReceiptIcon,
  XIcon,
} from '@phosphor-icons/react'
import { BrickButton, BrickCard, BrickChip } from '../components/lego/LegoPrimitives'
import { formatRupiah } from '../utils/financeCycle'

export const STORAGE_KEY_CICILAN = 'fondasiku_cicilan'

export interface CicilanItem {
  id: string
  nama: string
  totalPinjaman: number
  nominalPerBulan: number
  tenorBulan: number
  sisaPokok: number
  sisaTenor: number
  createdAt: string
}

function toSafePositiveInt(value: unknown, fallback = 0): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback
  return Math.max(0, Math.round(value))
}

function loadCicilan(): CicilanItem[] {
  if (typeof window === 'undefined' || !window.localStorage) return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_CICILAN)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    const list: CicilanItem[] = []
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue
      const row = item as Record<string, unknown>
      if (typeof row.id !== 'string' || typeof row.nama !== 'string') continue
      const nama = row.nama.trim()
      if (!nama) continue

      const totalPinjaman = toSafePositiveInt(row.totalPinjaman)
      const nominalPerBulan = toSafePositiveInt(row.nominalPerBulan)
      const tenorBulan = Math.max(1, toSafePositiveInt(row.tenorBulan, 1))
      const sisaPokok = toSafePositiveInt(
        row.sisaPokok,
        Math.max(0, totalPinjaman - nominalPerBulan),
      )
      const sisaTenor = toSafePositiveInt(row.sisaTenor, Math.max(0, tenorBulan - 1))

      list.push({
        id: row.id,
        nama,
        totalPinjaman,
        nominalPerBulan,
        tenorBulan,
        sisaPokok,
        sisaTenor,
        createdAt:
          typeof row.createdAt === 'string' ? row.createdAt : new Date().toISOString(),
      })
    }
    return list
  } catch {
    return []
  }
}

function saveCicilan(list: CicilanItem[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    window.localStorage.setItem(STORAGE_KEY_CICILAN, JSON.stringify(list))
  } catch {
    // Abaikan jika penyimpanan penuh atau diblokir.
  }
}

function parseDigits(raw: string): number {
  const digits = raw.replace(/\D/g, '')
  if (!digits) return 0
  return Math.min(Number(digits), 999_999_999_999)
}

function createCicilanId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `c-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function Cicilan() {
  const [cicilanList, setCicilanList] = useState<CicilanItem[]>(() => loadCicilan())
  const [modalOpen, setModalOpen] = useState(false)

  const [nama, setNama] = useState('')
  const [totalPinjaman, setTotalPinjaman] = useState(0)
  const [nominalPerBulan, setNominalPerBulan] = useState(0)
  const [tenorBulan, setTenorBulan] = useState(12)
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    saveCicilan(cicilanList)
  }, [cicilanList])

  const totalKewajibanBulanan = cicilanList.reduce(
    (sum, item) => sum + item.nominalPerBulan,
    0,
  )
  const totalSisaPokok = cicilanList.reduce((sum, item) => sum + item.sisaPokok, 0)

  const openModal = () => {
    setNama('')
    setTotalPinjaman(0)
    setNominalPerBulan(0)
    setTenorBulan(12)
    setFormError(null)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setFormError(null)
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmedName = nama.trim()
    if (!trimmedName) {
      setFormError('Nama cicilan wajib diisi.')
      return
    }
    if (totalPinjaman <= 0) {
      setFormError('Total pinjaman harus lebih dari Rp0.')
      return
    }
    if (nominalPerBulan <= 0) {
      setFormError('Nominal cicilan per bulan harus lebih dari Rp0.')
      return
    }
    if (tenorBulan < 1) {
      setFormError('Tenor minimal 1 bulan.')
      return
    }

    const sisaPokok = Math.max(0, totalPinjaman - nominalPerBulan)
    const sisaTenor = Math.max(0, tenorBulan - 1)

    const nextItem: CicilanItem = {
      id: createCicilanId(),
      nama: trimmedName,
      totalPinjaman,
      nominalPerBulan,
      tenorBulan,
      sisaPokok,
      sisaTenor,
      createdAt: new Date().toISOString(),
    }

    setCicilanList((prev) => [nextItem, ...prev])
    closeModal()
  }

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between gap-3 pt-1">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--brick-red)] text-white shadow-[var(--shadow-brick)]">
            <ReceiptIcon weight="fill" size={20} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[12px] font-semibold text-[var(--text-muted)]">
              Kewajiban & Tenor
            </p>
            <h1 className="truncate text-[20px] font-extrabold tracking-[-0.02em] text-[var(--text-strong)]">
              Cicilan
            </h1>
          </div>
        </div>

        <BrickButton
          variant="primary"
          onClick={openModal}
          className="shrink-0 px-3 py-2 text-[12px]"
        >
          <PlusCircleIcon weight="fill" size={17} />
          <span>Tambah Cicilan</span>
        </BrickButton>
      </header>

      <BrickCard tone="blue" studs={4} className="p-4 pt-2.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-white/95">
              WAJIB PER BULAN
            </span>
            <p className="mt-2.5 text-[12px] font-semibold text-white/80">
              Total Setoran Cicilan
            </p>
            <p className="tabular-nums mt-0.5 truncate text-[26px] font-extrabold leading-tight tracking-[-0.02em] text-white">
              {formatRupiah(totalKewajibanBulanan)}
            </p>
          </div>

          <div className="rounded-[12px] border border-white/15 bg-white/10 px-2.5 py-1.5 text-right">
            <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-white/75">
              Total Sisa Pokok
            </p>
            <p className="tabular-nums text-[12px] font-extrabold text-[var(--brick-yellow)]">
              {formatRupiah(totalSisaPokok)}
            </p>
          </div>
        </div>
      </BrickCard>

      {cicilanList.length === 0 ? (
        <BrickCard tone="surface" studs={3} className="p-5 pt-3 text-center">
          <div className="mx-auto mt-1 flex h-12 w-12 items-center justify-center rounded-[12px] bg-[var(--brick-red)]/12 text-[var(--brick-red)]">
            <ReceiptIcon weight="fill" size={26} />
          </div>
          <h2 className="mt-3 text-[16px] font-extrabold text-[var(--text-strong)]">
            Belum Ada Cicilan
          </h2>
          <p className="mt-1 text-[13px] font-medium text-[var(--text-muted)]">
            Tambahkan cicilan untuk melacak nominal per bulan, sisa pokok, dan sisa tenor.
          </p>
          <div className="mt-4 flex justify-center">
            <BrickButton variant="primary" onClick={openModal}>
              <PlusCircleIcon weight="fill" size={18} />
              <span>Tambah Cicilan</span>
            </BrickButton>
          </div>
        </BrickCard>
      ) : (
        <div className="space-y-3">
          {cicilanList.map((item) => (
            <BrickCard key={item.id} tone="surface" studs={2} className="p-4 pt-2">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-[6px] bg-[var(--brick-red)] px-2 py-0.5 text-[10px] font-extrabold text-white">
                      WAJIB
                    </span>
                    <h2 className="truncate text-[15px] font-extrabold text-[var(--text-strong)]">
                      {item.nama}
                    </h2>
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-[12px] font-semibold text-[var(--text-muted)]">
                    <CalendarBlankIcon weight="fill" size={14} className="text-[var(--brick-blue)]" />
                    <span className="tabular-nums">
                      Sisa Tenor: {item.sisaTenor} / {item.tenorBulan} bln
                    </span>
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-[11px] font-semibold text-[var(--text-muted)]">Per Bulan</p>
                  <p className="tabular-nums text-[15px] font-extrabold text-[var(--brick-red)]">
                    {formatRupiah(item.nominalPerBulan)}
                  </p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[var(--border)] pt-2.5 text-[12px]">
                <div>
                  <span className="block font-medium text-[var(--text-muted)]">
                    Total Pinjaman
                  </span>
                  <span className="tabular-nums font-bold text-[var(--text-strong)]">
                    {formatRupiah(item.totalPinjaman)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="block font-medium text-[var(--text-muted)]">Sisa Pokok</span>
                  <span className="tabular-nums font-extrabold text-[var(--brick-blue)]">
                    {formatRupiah(item.sisaPokok)}
                  </span>
                </div>
              </div>
            </BrickCard>
          ))}
        </div>
      )}

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-cicilan-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-[2px]"
        >
          <BrickCard tone="surface" studs={3} className="w-full max-w-[380px] p-5 pt-3">
            <div className="flex items-center justify-between gap-2">
              <h2
                id="modal-cicilan-title"
                className="text-[17px] font-extrabold text-[var(--text-strong)]"
              >
                Tambah Cicilan
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup modal"
                className="lego-snap inline-flex h-8 w-8 items-center justify-center rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--text-strong)] cursor-pointer"
              >
                <XIcon weight="bold" size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-3.5 space-y-3.5">
              <div>
                <label
                  htmlFor="cicilan-nama"
                  className="block text-[12px] font-bold text-[var(--text-strong)]"
                >
                  Nama Cicilan
                </label>
                <input
                  id="cicilan-nama"
                  type="text"
                  maxLength={40}
                  value={nama}
                  onChange={(e) => {
                    setNama(e.target.value)
                    if (formError) setFormError(null)
                  }}
                  placeholder="Contoh: Motor, KPR, Laptop"
                  className="mt-1.5 w-full rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2.5 text-[14px] font-semibold text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:border-[var(--brick-blue)] focus:bg-[var(--surface)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="cicilan-total"
                  className="flex items-center justify-between text-[12px] font-bold text-[var(--text-strong)]"
                >
                  <span>Total Pinjaman</span>
                  <span className="tabular-nums text-[var(--brick-blue)]">
                    {formatRupiah(totalPinjaman)}
                  </span>
                </label>
                <div className="mt-1.5 flex items-center rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 focus-within:border-[var(--brick-blue)] focus-within:bg-[var(--surface)]">
                  <span className="mr-1.5 text-[14px] font-bold text-[var(--text-muted)]">Rp</span>
                  <input
                    id="cicilan-total"
                    type="text"
                    inputMode="numeric"
                    value={totalPinjaman === 0 ? '' : String(totalPinjaman)}
                    onChange={(e) => {
                      setTotalPinjaman(parseDigits(e.target.value))
                      if (formError) setFormError(null)
                    }}
                    placeholder="0"
                    className="tabular-nums w-full bg-transparent text-[14px] font-bold text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="cicilan-nominal"
                  className="flex items-center justify-between text-[12px] font-bold text-[var(--text-strong)]"
                >
                  <span>Nominal Cicilan per Bulan</span>
                  <span className="tabular-nums text-[var(--brick-red)]">
                    {formatRupiah(nominalPerBulan)}
                  </span>
                </label>
                <div className="mt-1.5 flex items-center rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 focus-within:border-[var(--brick-blue)] focus-within:bg-[var(--surface)]">
                  <span className="mr-1.5 text-[14px] font-bold text-[var(--text-muted)]">Rp</span>
                  <input
                    id="cicilan-nominal"
                    type="text"
                    inputMode="numeric"
                    value={nominalPerBulan === 0 ? '' : String(nominalPerBulan)}
                    onChange={(e) => {
                      setNominalPerBulan(parseDigits(e.target.value))
                      if (formError) setFormError(null)
                    }}
                    placeholder="0"
                    className="tabular-nums w-full bg-transparent text-[14px] font-bold text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="cicilan-tenor"
                  className="block text-[12px] font-bold text-[var(--text-strong)]"
                >
                  Tenor (dalam bulan)
                </label>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {[6, 12, 24].map((preset) => (
                    <BrickChip
                      key={preset}
                      active={tenorBulan === preset}
                      onClick={() => setTenorBulan(preset)}
                    >
                      {preset} bln
                    </BrickChip>
                  ))}
                </div>
                <div className="mt-2 flex items-center rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 focus-within:border-[var(--brick-blue)] focus-within:bg-[var(--surface)]">
                  <input
                    id="cicilan-tenor"
                    type="text"
                    inputMode="numeric"
                    value={tenorBulan === 0 ? '' : String(tenorBulan)}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/\D/g, '')
                      setTenorBulan(raw ? Math.min(Number(raw), 600) : 0)
                      if (formError) setFormError(null)
                    }}
                    placeholder="12"
                    className="tabular-nums w-full bg-transparent text-[14px] font-bold text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:outline-none"
                  />
                  <span className="ml-1.5 shrink-0 text-[12px] font-bold text-[var(--text-muted)]">
                    bulan
                  </span>
                </div>
              </div>

              {formError && (
                <p className="rounded-[10px] bg-[var(--brick-danger)]/10 px-3 py-2 text-[12px] font-bold text-[var(--brick-danger)]">
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <BrickButton variant="surface" onClick={closeModal}>
                  Batal
                </BrickButton>
                <BrickButton type="submit" variant="primary">
                  Simpan Cicilan
                </BrickButton>
              </div>
            </form>
          </BrickCard>
        </div>
      )}
    </div>
  )
}
