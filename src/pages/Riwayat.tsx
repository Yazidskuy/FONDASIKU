import { useEffect, useState } from 'react'
import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  ClockCounterClockwiseIcon,
  PlusCircleIcon,
  TrashIcon,
  WalletIcon,
  WarningCircleIcon,
  XIcon,
} from '@phosphor-icons/react'
import { BrickButton, BrickCard, BrickChip } from '../components/lego/LegoPrimitives'
import type { Dompet } from '../types/wallet'
import { formatRupiah, hitungBatasAmanHarian, hitungSkala } from '../utils/financeCycle'
import { loadProfilKeuangan } from '../utils/storage'

export const STORAGE_KEY_MUTASI = 'fondasiku_mutasi'

export type TipeMutasi = 'pemasukan' | 'pengeluaran' | 'bonus'
type FilterMutasi = 'semua' | 'pemasukan' | 'pengeluaran'

export interface MutasiItem {
  id: string
  tipe: TipeMutasi
  nominal: number
  kategori: string
  walletId: string
  walletNama: string
  catatan: string
  createdAt: string
}

interface RiwayatProps {
  wallets: Dompet[]
}

const KATEGORI_MASUK = ['Gaji', 'Bonus', 'Freelance', 'Lainnya']
const KATEGORI_KELUAR = ['Makan', 'Transport', 'Belanja', 'Tagihan', 'Lainnya']

function isTipeValid(value: unknown): value is TipeMutasi {
  return value === 'pemasukan' || value === 'pengeluaran' || value === 'bonus'
}

function parseDigits(raw: string): number {
  const digits = raw.replace(/\D/g, '')
  if (!digits) return 0
  return Math.min(Number(digits), 999_999_999_999)
}

function loadMutasi(): MutasiItem[] {
  if (typeof window === 'undefined' || !window.localStorage) return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_MUTASI)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    const list: MutasiItem[] = []
    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object') continue
      const row = entry as Record<string, unknown>
      if (typeof row.id !== 'string' || typeof row.kategori !== 'string') continue
      const kategori = row.kategori.trim()
      if (!kategori) continue

      const nominal =
        typeof row.nominal === 'number' && Number.isFinite(row.nominal)
          ? Math.max(0, Math.round(row.nominal))
          : 0

      list.push({
        id: row.id,
        tipe: isTipeValid(row.tipe) ? row.tipe : 'pengeluaran',
        nominal,
        kategori,
        walletId: typeof row.walletId === 'string' ? row.walletId : '',
        walletNama:
          typeof row.walletNama === 'string' && row.walletNama.trim()
            ? row.walletNama.trim()
            : 'Umum',
        catatan: typeof row.catatan === 'string' ? row.catatan.trim() : '',
        createdAt:
          typeof row.createdAt === 'string' ? row.createdAt : new Date().toISOString(),
      })
    }

    return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  } catch {
    return []
  }
}

function saveMutasi(list: MutasiItem[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    window.localStorage.setItem(STORAGE_KEY_MUTASI, JSON.stringify(list))
  } catch {
    // Abaikan jika penyimpanan penuh atau diblokir.
  }
}

function createMutasiId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `m-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function formatTanggalPendek(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

function adjustWalletBalance(targetWalletId: string, delta: number): void {
  if (!targetWalletId || !Number.isFinite(delta) || delta === 0) return
  if (typeof window === 'undefined' || !window.localStorage) return

  try {
    const rawWallets = window.localStorage.getItem('fondasiku_wallets')
    if (!rawWallets) return
    const parsedWallets = JSON.parse(rawWallets)
    if (!Array.isArray(parsedWallets)) return

    const updatedWallets = parsedWallets.map((w: Record<string, unknown>) => {
      if (w && w.id === targetWalletId) {
        const currentSaldo = Number(w.saldoAwal ?? 0)
        const nextSaldo = Math.max(0, currentSaldo + delta)
        return { ...w, saldoAwal: nextSaldo, updatedAt: new Date().toISOString() }
      }
      return w
    })

    window.localStorage.setItem('fondasiku_wallets', JSON.stringify(updatedWallets))
    window.dispatchEvent(new Event('storage'))
  } catch (e) {
    console.error('Gagal menyinkronkan saldo dompet:', e)
  }
}

export function Riwayat({ wallets }: RiwayatProps) {
  const [mutasiList, setMutasiList] = useState<MutasiItem[]>(() => loadMutasi())
  const [filter, setFilter] = useState<FilterMutasi>('semua')
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<MutasiItem | null>(null)

  const [tipe, setTipe] = useState<TipeMutasi>('pengeluaran')
  const [nominal, setNominal] = useState(0)
  const [kategori, setKategori] = useState('')
  const [walletId, setWalletId] = useState('')
  const [catatan, setCatatan] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [limitAlert, setLimitAlert] = useState<{
    totalSiklus: number
    batasAman: number
  } | null>(null)

  useEffect(() => {
    saveMutasi(mutasiList)
  }, [mutasiList])

  const sortedList = [...mutasiList].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  )

  const filteredList = sortedList.filter((item) => {
    if (filter === 'semua') return true
    if (filter === 'pemasukan') {
      return item.tipe === 'pemasukan' || item.tipe === 'bonus'
    }
    return item.tipe === 'pengeluaran'
  })

  const totalMasuk = mutasiList
    .filter((m) => m.tipe === 'pemasukan' || m.tipe === 'bonus')
    .reduce((sum, m) => sum + m.nominal, 0)

  const totalKeluar = mutasiList
    .filter((m) => m.tipe === 'pengeluaran')
    .reduce((sum, m) => sum + m.nominal, 0)

  const openModal = () => {
    setTipe('pengeluaran')
    setNominal(0)
    setKategori('Makan')
    setWalletId(wallets[0]?.id ?? '')
    setCatatan('')
    setFormError(null)
    setModalOpen(true)
  }

  const handleTipeSelect = (nextTipe: TipeMutasi) => {
    setTipe(nextTipe)
    if (nextTipe === 'pengeluaran') {
      setKategori('Makan')
    } else if (nextTipe === 'bonus') {
      setKategori('Bonus')
    } else {
      setKategori('Gaji')
    }
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (nominal <= 0) {
      setFormError('Nominal transaksi harus lebih dari Rp0.')
      return
    }
    const trimmedKategori = kategori.trim()
    if (!trimmedKategori) {
      setFormError('Kategori wajib diisi.')
      return
    }

    const selectedWallet = wallets.find((w) => w.id === walletId)
    const nextItem: MutasiItem = {
      id: createMutasiId(),
      tipe,
      nominal,
      kategori: trimmedKategori,
      walletId: selectedWallet?.id ?? '',
      walletNama: selectedWallet?.nama ?? 'Umum',
      catatan: catatan.trim(),
      createdAt: new Date().toISOString(),
    }

    setMutasiList((prev) => [nextItem, ...prev])

    // Sinkronisasi saldo dompet di localStorage ('fondasiku_wallets')
    if (selectedWallet) {
      const delta = tipe === 'pengeluaran' ? -nominal : nominal
      adjustWalletBalance(selectedWallet.id, delta)
    }

    setModalOpen(false)
    setFormError(null)

    if (tipe === 'pengeluaran') {
      const profil = loadProfilKeuangan()
      const batasAman =
        profil.kondisi === 'transisi'
          ? hitungBatasAmanHarian(profil.sisaUangTransisi, profil.sisaHariTransisi)
          : hitungSkala(profil.nominalPemasukan, profil.siklus).estimasiHarian

      if (batasAman > 0) {
        const now = new Date()
        const cycleStart =
          profil.siklus === 'mingguan'
            ? new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
            : new Date(now.getFullYear(), now.getMonth(), 1)

        const totalPengeluaranSiklus =
          mutasiList
            .filter(
              (m) =>
                m.tipe === 'pengeluaran' &&
                new Date(m.createdAt).getTime() >= cycleStart.getTime(),
            )
            .reduce((sum, m) => sum + m.nominal, 0) + nominal

        if (totalPengeluaranSiklus > batasAman) {
          setLimitAlert({
            totalSiklus: totalPengeluaranSiklus,
            batasAman,
          })
        }
      }
    }
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return
    if (deleteTarget.walletId) {
      const revertDelta =
        deleteTarget.tipe === 'pengeluaran'
          ? deleteTarget.nominal
          : -deleteTarget.nominal
      adjustWalletBalance(deleteTarget.walletId, revertDelta)
    }
    setMutasiList((prev) => prev.filter((item) => item.id !== deleteTarget.id))
    setDeleteTarget(null)
  }

  const presetKategori = tipe === 'pengeluaran' ? KATEGORI_KELUAR : KATEGORI_MASUK

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between gap-3 pt-1">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--brick-blue)] text-white shadow-[var(--shadow-brick)]">
            <ClockCounterClockwiseIcon weight="fill" size={20} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[12px] font-semibold text-[var(--text-muted)]">
              Catatan Mutasi
            </p>
            <h1 className="truncate text-[20px] font-extrabold tracking-[-0.02em] text-[var(--text-strong)]">
              Riwayat
            </h1>
          </div>
        </div>

        <BrickButton
          variant="primary"
          onClick={openModal}
          className="shrink-0 px-3 py-2 text-[12px]"
        >
          <PlusCircleIcon weight="fill" size={17} />
          <span>Catat Transaksi</span>
        </BrickButton>
      </header>

      <BrickCard tone="blue" studs={4} className="p-4 pt-2.5">
        <div className="grid grid-cols-2 gap-3">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold text-white/95">
              <ArrowDownLeftIcon weight="fill" size={12} className="text-[var(--brick-yellow)]" />
              MASUK
            </span>
            <p className="tabular-nums mt-1.5 truncate text-[18px] font-extrabold text-white">
              {formatRupiah(totalMasuk)}
            </p>
          </div>

          <div className="min-w-0 text-right">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold text-white/95">
              <ArrowUpRightIcon weight="fill" size={12} className="text-[var(--brick-yellow)]" />
              KELUAR
            </span>
            <p className="tabular-nums mt-1.5 truncate text-[18px] font-extrabold text-[var(--brick-yellow)]">
              {formatRupiah(totalKeluar)}
            </p>
          </div>
        </div>
      </BrickCard>

      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter mutasi">
        <BrickChip active={filter === 'semua'} onClick={() => setFilter('semua')}>
          Semua ({mutasiList.length})
        </BrickChip>
        <BrickChip active={filter === 'pemasukan'} onClick={() => setFilter('pemasukan')}>
          Pemasukan (
          {mutasiList.filter((m) => m.tipe === 'pemasukan' || m.tipe === 'bonus').length})
        </BrickChip>
        <BrickChip active={filter === 'pengeluaran'} onClick={() => setFilter('pengeluaran')}>
          Pengeluaran ({mutasiList.filter((m) => m.tipe === 'pengeluaran').length})
        </BrickChip>
      </div>

      {mutasiList.length === 0 ? (
        <BrickCard tone="surface" studs={3} className="p-5 pt-3 text-center">
          <div className="mx-auto mt-1 flex h-12 w-12 items-center justify-center rounded-[12px] bg-[var(--brick-blue)]/12 text-[var(--brick-blue)]">
            <ClockCounterClockwiseIcon weight="fill" size={26} />
          </div>
          <h2 className="mt-3 text-[16px] font-extrabold text-[var(--text-strong)]">
            Belum Ada Mutasi
          </h2>
          <p className="mt-1 text-[13px] font-medium text-[var(--text-muted)]">
            Catat pemasukan, pengeluaran, atau bonus pertamamu di sini.
          </p>
          <div className="mt-4 flex justify-center">
            <BrickButton variant="primary" onClick={openModal}>
              <PlusCircleIcon weight="fill" size={18} />
              <span>Catat Transaksi</span>
            </BrickButton>
          </div>
        </BrickCard>
      ) : filteredList.length === 0 ? (
        <BrickCard tone="surface" className="p-4 text-center">
          <p className="text-[13px] font-semibold text-[var(--text-muted)]">
            Tidak ada transaksi pada filter ini.
          </p>
        </BrickCard>
      ) : (
        <div className="space-y-2.5">
          {filteredList.map((item) => {
            const isMasuk = item.tipe === 'pemasukan' || item.tipe === 'bonus'

            return (
              <BrickCard key={item.id} tone="surface" studs={2} className="p-3.5 pt-2">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <span
                      className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${
                        isMasuk
                          ? 'bg-[var(--brick-green)]/12 text-[var(--brick-green)]'
                          : 'bg-[var(--brick-danger)]/12 text-[var(--brick-danger)]'
                      }`}
                    >
                      {isMasuk ? (
                        <ArrowDownLeftIcon weight="fill" size={18} />
                      ) : (
                        <ArrowUpRightIcon weight="fill" size={18} />
                      )}
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h2 className="truncate text-[14px] font-extrabold text-[var(--text-strong)]">
                          {item.kategori}
                        </h2>
                        {item.tipe === 'bonus' && (
                          <span className="rounded-[6px] bg-[var(--brick-yellow)] px-1.5 py-0.5 text-[10px] font-extrabold text-[var(--text-strong)]">
                            BONUS
                          </span>
                        )}
                      </div>

                      <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[var(--text-muted)]">
                        <span className="inline-flex items-center gap-1">
                          <WalletIcon weight="fill" size={12} className="text-[var(--brick-blue)]" />
                          {item.walletNama}
                        </span>
                        <span>•</span>
                        <span>{formatTanggalPendek(item.createdAt)}</span>
                      </p>

                      {item.catatan && (
                        <p className="mt-1 truncate text-[12px] font-medium text-[var(--text-muted)]">
                          {item.catatan}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <p
                      className={`tabular-nums text-[14px] font-extrabold ${
                        isMasuk ? 'text-[var(--brick-green)]' : 'text-[var(--brick-danger)]'
                      }`}
                    >
                      {isMasuk ? '+' : '-'}
                      {formatRupiah(item.nominal)}
                    </p>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      aria-label={`Hapus transaksi ${item.kategori}`}
                      className="lego-snap inline-flex items-center gap-1 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-2 py-1 text-[11px] font-bold text-[var(--brick-danger)] hover:bg-[var(--brick-danger)]/10 cursor-pointer"
                    >
                      <TrashIcon weight="fill" size={13} />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              </BrickCard>
            )
          })}
        </div>
      )}

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-mutasi-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-[2px]"
        >
          <BrickCard tone="surface" studs={3} className="w-full max-w-[380px] p-5 pt-3">
            <div className="flex items-center justify-between gap-2">
              <h2
                id="modal-mutasi-title"
                className="text-[17px] font-extrabold text-[var(--text-strong)]"
              >
                Catat Transaksi
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup modal"
                className="lego-snap inline-flex h-8 w-8 items-center justify-center rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--text-strong)] cursor-pointer"
              >
                <XIcon weight="bold" size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-3.5 space-y-3.5">
              <div>
                <span className="block text-[12px] font-bold text-[var(--text-strong)]">
                  Tipe Transaksi
                </span>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'pengeluaran', label: 'Pengeluaran' },
                      { id: 'pemasukan', label: 'Pemasukan' },
                      { id: 'bonus', label: 'Bonus' },
                    ] as Array<{ id: TipeMutasi; label: string }>
                  ).map((opt) => {
                    const active = tipe === opt.id
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleTipeSelect(opt.id)}
                        aria-pressed={active}
                        className={`lego-snap rounded-[12px] border py-2 px-1.5 text-[12px] font-bold cursor-pointer ${
                          active
                            ? opt.id === 'pengeluaran'
                              ? 'lego-gloss bg-[var(--brick-red)] text-white border-black/15 border-b-[3px] border-b-black/25'
                              : 'lego-gloss bg-[var(--brick-green)] text-white border-black/15 border-b-[3px] border-b-black/25'
                            : 'bg-[var(--surface-2)] text-[var(--text-muted)] border-[var(--border)] hover:text-[var(--text-strong)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="mutasi-nominal"
                  className="flex items-center justify-between text-[12px] font-bold text-[var(--text-strong)]"
                >
                  <span>Nominal</span>
                  <span className="tabular-nums text-[var(--brick-blue)]">
                    {formatRupiah(nominal)}
                  </span>
                </label>
                <div className="mt-1.5 flex items-center rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 focus-within:border-[var(--brick-blue)] focus-within:bg-[var(--surface)]">
                  <span className="mr-1.5 text-[14px] font-bold text-[var(--text-muted)]">Rp</span>
                  <input
                    id="mutasi-nominal"
                    type="text"
                    inputMode="numeric"
                    value={nominal === 0 ? '' : String(nominal)}
                    onChange={(e) => {
                      setNominal(parseDigits(e.target.value))
                      if (formError) setFormError(null)
                    }}
                    placeholder="0"
                    className="tabular-nums w-full bg-transparent text-[14px] font-bold text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="mutasi-kategori"
                  className="block text-[12px] font-bold text-[var(--text-strong)]"
                >
                  Kategori
                </label>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {presetKategori.map((kat) => (
                    <BrickChip
                      key={kat}
                      active={kategori === kat}
                      onClick={() => {
                        setKategori(kat)
                        if (formError) setFormError(null)
                      }}
                    >
                      {kat}
                    </BrickChip>
                  ))}
                </div>
                <input
                  id="mutasi-kategori"
                  type="text"
                  maxLength={32}
                  value={kategori}
                  onChange={(e) => {
                    setKategori(e.target.value)
                    if (formError) setFormError(null)
                  }}
                  placeholder="Contoh: Makan, Transport, Gaji"
                  className="mt-2 w-full rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2 text-[14px] font-semibold text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:border-[var(--brick-blue)] focus:bg-[var(--surface)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="mutasi-dompet"
                  className="block text-[12px] font-bold text-[var(--text-strong)]"
                >
                  Pilih Dompet
                </label>
                <select
                  id="mutasi-dompet"
                  value={walletId}
                  onChange={(e) => setWalletId(e.target.value)}
                  className="mt-1.5 w-full rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2.5 text-[14px] font-semibold text-[var(--text-strong)] focus:border-[var(--brick-blue)] focus:bg-[var(--surface)] focus:outline-none"
                >
                  {wallets.length === 0 ? (
                    <option value="">Umum (belum ada dompet tersimpan)</option>
                  ) : (
                    wallets.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.nama} ({w.tipe.toUpperCase()})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label
                  htmlFor="mutasi-catatan"
                  className="block text-[12px] font-bold text-[var(--text-strong)]"
                >
                  Catatan (opsional)
                </label>
                <input
                  id="mutasi-catatan"
                  type="text"
                  maxLength={60}
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Keterangan tambahan..."
                  className="mt-1.5 w-full rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2 text-[14px] font-semibold text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:border-[var(--brick-blue)] focus:bg-[var(--surface)] focus:outline-none"
                />
              </div>

              {formError && (
                <p className="rounded-[10px] bg-[var(--brick-danger)]/10 px-3 py-2 text-[12px] font-bold text-[var(--brick-danger)]">
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <BrickButton variant="surface" onClick={() => setModalOpen(false)}>
                  Batal
                </BrickButton>
                <BrickButton type="submit" variant="primary">
                  Simpan
                </BrickButton>
              </div>
            </form>
          </BrickCard>
        </div>
      )}

      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-hapus-mutasi-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-[2px]"
        >
          <BrickCard tone="surface" studs={3} className="w-full max-w-[360px] p-5 pt-3">
            <div className="mt-1 flex items-center gap-2.5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--brick-danger)]/12 text-[var(--brick-danger)]">
                <TrashIcon weight="fill" size={22} />
              </span>
              <div>
                <h3
                  id="modal-hapus-mutasi-title"
                  className="text-[16px] font-extrabold text-[var(--text-strong)]"
                >
                  Hapus Riwayat?
                </h3>
                <p className="text-[12px] font-medium text-[var(--text-muted)]">
                  Transaksi "{deleteTarget.kategori}" ({formatRupiah(deleteTarget.nominal)}) akan dihapus.
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <BrickButton variant="surface" onClick={() => setDeleteTarget(null)}>
                Batal
              </BrickButton>
              <BrickButton variant="primary" onClick={handleConfirmDelete}>
                Ya, Hapus
              </BrickButton>
            </div>
          </BrickCard>
        </div>
      )}

      {limitAlert && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="modal-alert-batas-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-[2px]"
        >
          <BrickCard tone="surface" studs={3} className="w-full max-w-[360px] p-5 pt-3">
            <div className="mt-1 flex items-center gap-2.5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--brick-orange)]/15 text-[var(--brick-orange)]">
                <WarningCircleIcon weight="fill" size={24} />
              </span>
              <div>
                <h3
                  id="modal-alert-batas-title"
                  className="text-[16px] font-extrabold text-[var(--text-strong)]"
                >
                  Peringatan Batas Aman!
                </h3>
                <p className="text-[12px] font-medium text-[var(--text-muted)]">
                  Pengeluaran siklus ini melebihi Batas Aman Harian.
                </p>
              </div>
            </div>

            <div className="mt-3 space-y-1.5 rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] p-3 text-[12px]">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[var(--text-muted)]">Total Pengeluaran Siklus</span>
                <span className="tabular-nums font-extrabold text-[var(--brick-danger)]">
                  {formatRupiah(limitAlert.totalSiklus)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[var(--text-muted)]">Batas Aman Harian</span>
                <span className="tabular-nums font-extrabold text-[var(--brick-blue)]">
                  {formatRupiah(limitAlert.batasAman)}
                </span>
              </div>
            </div>

            <div className="mt-4">
              <BrickButton variant="primary" onClick={() => setLimitAlert(null)} className="w-full">
                OK, Mengerti
              </BrickButton>
            </div>
          </BrickCard>
        </div>
      )}
    </div>
  )
}
