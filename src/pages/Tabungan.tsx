import { useEffect, useState } from 'react'
import {
  CalendarBlankIcon,
  PiggyBankIcon,
  PlusCircleIcon,
  TrashIcon,
  XIcon,
} from '@phosphor-icons/react'
import { BrickButton, BrickCard } from '../components/lego/LegoPrimitives'
import { formatRupiah, hitungSkala } from '../utils/financeCycle'
import { loadProfilKeuangan } from '../utils/storage'
import { loadWallets } from '../utils/walletStorage'

export const STORAGE_KEY_TABUNGAN = 'fondasiku_tabungan'

export type SiklusTabungan = 'mingguan' | 'bulanan'

const HARI_SETOR_OPTIONS = [
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
  'Minggu',
] as const

export interface TabunganItem {
  id: string
  nama: string
  siklus: SiklusTabungan
  targetNominal: number | null
  nominalSetoran: number | null
  hariSetor: string
  tanggalSetor: number
  createdAt: string
}

function parseDigits(raw: string): number {
  const digits = raw.replace(/\D/g, '')
  if (!digits) return 0
  return Math.min(Number(digits), 999_999_999_999)
}

function clampTanggalSetor(value: unknown): number {
  const num = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(num)) return 1
  return Math.min(31, Math.max(1, Math.round(num)))
}

function loadTabungan(): TabunganItem[] {
  if (typeof window === 'undefined' || !window.localStorage) return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_TABUNGAN)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    const list: TabunganItem[] = []
    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object') continue
      const row = entry as Record<string, unknown>
      if (typeof row.id !== 'string' || typeof row.nama !== 'string') continue
      const nama = row.nama.trim()
      if (!nama) continue

      const targetVal =
        typeof row.targetNominal === 'number' &&
        Number.isFinite(row.targetNominal) &&
        row.targetNominal > 0
          ? Math.round(row.targetNominal)
          : null

      const nominalSetoranVal =
        typeof row.nominalSetoran === 'number' &&
        Number.isFinite(row.nominalSetoran) &&
        row.nominalSetoran > 0
          ? Math.round(row.nominalSetoran)
          : null

      list.push({
        id: row.id,
        nama,
        siklus: row.siklus === 'mingguan' ? 'mingguan' : 'bulanan',
        targetNominal: targetVal,
        nominalSetoran: nominalSetoranVal,
        hariSetor:
          typeof row.hariSetor === 'string' && row.hariSetor.trim()
            ? row.hariSetor.trim()
            : 'Senin',
        tanggalSetor: clampTanggalSetor(row.tanggalSetor),
        createdAt:
          typeof row.createdAt === 'string' ? row.createdAt : new Date().toISOString(),
      })
    }
    return list
  } catch {
    return []
  }
}

function saveTabungan(list: TabunganItem[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    window.localStorage.setItem(STORAGE_KEY_TABUNGAN, JSON.stringify(list))
  } catch {
    // Abaikan jika penyimpanan penuh atau diblokir.
  }
}

function createTabunganId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `t-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function hitungEstimasiSetorOtomatis(siklus: SiklusTabungan): number {
  const wallets = loadWallets()
  const rolloverWallets = wallets.filter((w) => w.isRollover)
  const sumberDompet = rolloverWallets.length > 0 ? rolloverWallets : wallets
  const totalSaldoDompetUtama = sumberDompet.reduce((sum, w) => sum + w.saldoAwal, 0)

  let totalKewajiban = 0
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const rawCicilan = window.localStorage.getItem('fondasiku_cicilan')
      const parsed: unknown = rawCicilan ? JSON.parse(rawCicilan) : []
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (item && typeof item === 'object') {
            const nom = Number((item as Record<string, unknown>).nominalPerBulan ?? 0)
            if (Number.isFinite(nom) && nom > 0) totalKewajiban += nom
          }
        }
      }
    } catch {
      totalKewajiban = 0
    }
  }

  const profil = loadProfilKeuangan()
  const hasilSkala = hitungSkala(profil.nominalPemasukan, profil.siklus)
  const kebutuhanPos = hasilSkala.alokasi.find((a) => a.id === 'kebutuhan')
  const estimasiKebutuhan = kebutuhanPos ? kebutuhanPos.nominal : 0

  const sisaDana = Math.max(0, totalSaldoDompetUtama - totalKewajiban - estimasiKebutuhan)
  return siklus === 'mingguan' ? Math.floor(sisaDana / 4) : sisaDana
}

export function Tabungan() {
  const [tabunganList, setTabunganList] = useState<TabunganItem[]>(() => loadTabungan())
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<TabunganItem | null>(null)

  const [namaTabungan, setNamaTabungan] = useState('')
  const [siklus, setSiklus] = useState<SiklusTabungan>('bulanan')
  const [targetNominal, setTargetNominal] = useState('')
  const [nominalSetoran, setNominalSetoran] = useState('')
  const [hariSetor, setHariSetor] = useState<string>('Senin')
  const [tanggalSetor, setTanggalSetor] = useState('1')
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    saveTabungan(tabunganList)
  }, [tabunganList])

  const totalTarget = tabunganList.reduce(
    (sum, item) => sum + (item.targetNominal ?? 0),
    0,
  )

  const handleOpenModal = () => {
    setNamaTabungan('')
    setSiklus('bulanan')
    setTargetNominal('')
    setNominalSetoran('')
    setHariSetor('Senin')
    setTanggalSetor('1')
    setFormError(null)
    setModalOpen(true)
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmedName = namaTabungan.trim()
    if (!trimmedName) {
      setFormError('Nama tabungan wajib diisi.')
      return
    }

    const parsedTarget = parseDigits(targetNominal)
    const parsedSetoran = parsedTarget > 0 ? parseDigits(nominalSetoran) : 0
    const parsedTanggal = clampTanggalSetor(tanggalSetor)

    const nextItem: TabunganItem = {
      id: createTabunganId(),
      nama: trimmedName,
      siklus,
      targetNominal: parsedTarget > 0 ? parsedTarget : null,
      nominalSetoran: parsedTarget > 0 && parsedSetoran > 0 ? parsedSetoran : null,
      hariSetor,
      tanggalSetor: parsedTanggal,
      createdAt: new Date().toISOString(),
    }

    setTabunganList((prev) => [nextItem, ...prev])
    setModalOpen(false)
    setFormError(null)
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return
    setTabunganList((prev) => prev.filter((item) => item.id !== deleteTarget.id))
    setDeleteTarget(null)
  }

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between gap-3 pt-1">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--brick-green)] text-white shadow-[var(--shadow-brick)]">
            <PiggyBankIcon weight="fill" size={20} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[12px] font-semibold text-[var(--text-muted)]">
              Rencana Simpanan
            </p>
            <h1 className="truncate text-[20px] font-extrabold tracking-[-0.02em] text-[var(--text-strong)]">
              Tabungan
            </h1>
          </div>
        </div>

        <BrickButton
          variant="primary"
          onClick={handleOpenModal}
          className="shrink-0 px-3 py-2 text-[12px]"
        >
          <PlusCircleIcon weight="fill" size={17} />
          <span>+ Tambah Tabungan</span>
        </BrickButton>
      </header>

      <BrickCard tone="green" studs={4} className="p-4 pt-2.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-white/95">
              {tabunganList.length} POS TABUNGAN
            </span>
            <p className="mt-2.5 text-[12px] font-semibold text-white/80">
              Total Target Terpasang
            </p>
            <p className="tabular-nums mt-0.5 truncate text-[26px] font-extrabold leading-tight tracking-[-0.02em] text-white">
              {formatRupiah(totalTarget)}
            </p>
          </div>
        </div>
      </BrickCard>

      {tabunganList.length === 0 ? (
        <BrickCard tone="surface" studs={3} className="p-5 pt-3 text-center">
          <div className="mx-auto mt-1 flex h-14 w-14 items-center justify-center rounded-[14px] bg-[var(--brick-green)]/12 text-[var(--brick-green)]">
            <PiggyBankIcon weight="fill" size={30} />
          </div>
          <h2 className="mt-3 text-[16px] font-extrabold text-[var(--text-strong)]">
            Belum Ada Tabungan
          </h2>
          <p className="mt-1 text-[13px] font-medium text-[var(--text-muted)]">
            Mulai buat pos tabungan untuk memisahkan dana simpananmu.
          </p>
          <div className="mt-4 flex justify-center">
            <BrickButton variant="primary" onClick={handleOpenModal}>
              <PlusCircleIcon weight="fill" size={18} />
              <span>+ Tambah Tabungan</span>
            </BrickButton>
          </div>
        </BrickCard>
      ) : (
        <div className="space-y-3">
          {tabunganList.map((item) => (
            <BrickCard key={item.id} tone="surface" studs={2} className="p-4 pt-2">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate text-[15px] font-extrabold text-[var(--text-strong)]">
                    {item.nama}
                  </h2>
                  <p className="mt-1 flex items-center gap-1 text-[12px] font-semibold text-[var(--text-muted)]">
                    <CalendarBlankIcon
                      weight="fill"
                      size={14}
                      className="text-[var(--brick-blue)]"
                    />
                    <span className="tabular-nums">
                      {item.siklus === 'mingguan'
                        ? `Setor tiap hari ${item.hariSetor}`
                        : `Setor tiap tanggal ${item.tanggalSetor}`}
                    </span>
                  </p>
                  {item.targetNominal === null ? (
                    <p className="mt-1 tabular-nums text-[12px] font-bold text-[var(--brick-green)]">
                      Estimasi Setor: {formatRupiah(hitungEstimasiSetorOtomatis(item.siklus))} / {item.siklus === 'mingguan' ? 'minggu' : 'bulan'}
                    </p>
                  ) : item.nominalSetoran !== null ? (
                    <p className="mt-1 tabular-nums text-[12px] font-bold text-[var(--brick-blue)]">
                      Setoran: {formatRupiah(item.nominalSetoran)} / {item.siklus === 'mingguan' ? 'minggu' : 'bulan'}
                    </p>
                  ) : null}
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                    Target
                  </p>
                  <p className="tabular-nums text-[15px] font-extrabold text-[var(--brick-green)]">
                    {item.targetNominal !== null
                      ? formatRupiah(item.targetNominal)
                      : 'Tanpa target'}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex justify-end border-t border-[var(--border)] pt-2.5">
                <BrickButton
                  variant="surface"
                  onClick={() => setDeleteTarget(item)}
                  aria-label={`Hapus tabungan ${item.nama}`}
                  className="px-3 py-1.5 text-[12px] text-[var(--brick-danger)]"
                >
                  <TrashIcon weight="fill" size={15} />
                  <span>Hapus</span>
                </BrickButton>
              </div>
            </BrickCard>
          ))}
        </div>
      )}

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-tabungan-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-[2px]"
        >
          <BrickCard tone="surface" studs={3} className="w-full max-w-[380px] p-5 pt-3">
            <div className="flex items-center justify-between gap-2">
              <h2
                id="modal-tabungan-title"
                className="text-[17px] font-extrabold text-[var(--text-strong)]"
              >
                Tambah Tabungan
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
                <label
                  htmlFor="tabungan-nama"
                  className="block text-[12px] font-bold text-[var(--text-strong)]"
                >
                  Nama Tabungan
                </label>
                <input
                  id="tabungan-nama"
                  type="text"
                  maxLength={40}
                  value={namaTabungan}
                  onChange={(e) => {
                    setNamaTabungan(e.target.value)
                    if (formError) setFormError(null)
                  }}
                  placeholder="Contoh: Dana Darurat, Liburan"
                  className="mt-1.5 w-full rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2.5 text-[14px] font-semibold text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:border-[var(--brick-blue)] focus:bg-[var(--surface)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[12px] font-bold text-[var(--text-strong)]">
                  Siklus Setoran
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSiklus('mingguan')}
                    className={`lego-snap rounded-[12px] border py-2 text-[13px] font-bold cursor-pointer ${
                      siklus === 'mingguan'
                        ? 'bg-[var(--brick-blue)] text-white border-black/15'
                        : 'bg-[var(--surface-2)] text-[var(--text-muted)] border-[var(--border)]'
                    }`}
                  >
                    Mingguan
                  </button>
                  <button
                    type="button"
                    onClick={() => setSiklus('bulanan')}
                    className={`lego-snap rounded-[12px] border py-2 text-[13px] font-bold cursor-pointer ${
                      siklus === 'bulanan'
                        ? 'bg-[var(--brick-blue)] text-white border-black/15'
                        : 'bg-[var(--surface-2)] text-[var(--text-muted)] border-[var(--border)]'
                    }`}
                  >
                    Bulanan
                  </button>
                </div>
              </div>

              {siklus === 'mingguan' ? (
                <div>
                  <label
                    htmlFor="tabungan-hari"
                    className="block text-[12px] font-bold text-[var(--text-strong)]"
                  >
                    Hari Setor
                  </label>
                  <select
                    id="tabungan-hari"
                    value={hariSetor}
                    onChange={(e) => setHariSetor(e.target.value)}
                    className="mt-1.5 w-full rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2.5 text-[14px] font-semibold text-[var(--text-strong)] focus:border-[var(--brick-blue)] focus:bg-[var(--surface)] focus:outline-none cursor-pointer"
                  >
                    {HARI_SETOR_OPTIONS.map((hari) => (
                      <option key={hari} value={hari}>
                        {hari}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="tabungan-tanggal"
                    className="block text-[12px] font-bold text-[var(--text-strong)]"
                  >
                    Tanggal Setor
                  </label>
                  <input
                    id="tabungan-tanggal"
                    type="number"
                    min={1}
                    max={31}
                    value={tanggalSetor}
                    onChange={(e) => setTanggalSetor(e.target.value)}
                    placeholder="Tanggal 1 - 31"
                    className="tabular-nums mt-1.5 w-full rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2.5 text-[14px] font-semibold text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:border-[var(--brick-blue)] focus:bg-[var(--surface)] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="tabungan-target"
                  className="flex items-center justify-between text-[12px] font-bold text-[var(--text-strong)]"
                >
                  <span>Target Nominal (opsional)</span>
                  {parseDigits(targetNominal) > 0 && (
                    <span className="tabular-nums text-[var(--brick-green)]">
                      {formatRupiah(parseDigits(targetNominal))}
                    </span>
                  )}
                </label>
                <div className="mt-1.5 flex items-center rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 focus-within:border-[var(--brick-blue)] focus-within:bg-[var(--surface)]">
                  <span className="mr-1.5 text-[14px] font-bold text-[var(--text-muted)]">
                    Rp
                  </span>
                  <input
                    id="tabungan-target"
                    type="text"
                    inputMode="numeric"
                    value={targetNominal}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '')
                      setTargetNominal(digits)
                      if (!digits || Number(digits) <= 0) {
                        setNominalSetoran('')
                      }
                    }}
                    placeholder="Kosongkan jika tanpa target"
                    className="tabular-nums w-full bg-transparent text-[14px] font-bold text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:outline-none"
                  />
                </div>
              </div>

              {parseDigits(targetNominal) > 0 ? (
                <div>
                  <label
                    htmlFor="tabungan-setoran"
                    className="flex items-center justify-between text-[12px] font-bold text-[var(--text-strong)]"
                  >
                    <span>Nominal Setoran (opsional)</span>
                    {parseDigits(nominalSetoran) > 0 && (
                      <span className="tabular-nums text-[var(--brick-blue)]">
                        {formatRupiah(parseDigits(nominalSetoran))}
                      </span>
                    )}
                  </label>
                  <div className="mt-1.5 flex items-center rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 focus-within:border-[var(--brick-blue)] focus-within:bg-[var(--surface)]">
                    <span className="mr-1.5 text-[14px] font-bold text-[var(--text-muted)]">
                      Rp
                    </span>
                    <input
                      id="tabungan-setoran"
                      type="text"
                      inputMode="numeric"
                      value={nominalSetoran}
                      onChange={(e) => setNominalSetoran(e.target.value.replace(/\D/g, ''))}
                      placeholder="0"
                      className="tabular-nums w-full bg-transparent text-[14px] font-bold text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <p className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-[11px] font-semibold text-[var(--text-muted)]">
                  Tanpa target: nominal setoran akan dihitung otomatis oleh sistem.
                </p>
              )}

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
          aria-labelledby="modal-hapus-tabungan-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-[2px]"
        >
          <BrickCard tone="surface" studs={3} className="w-full max-w-[360px] p-5 pt-3">
            <div className="mt-1 flex items-center gap-2.5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--brick-danger)]/12 text-[var(--brick-danger)]">
                <TrashIcon weight="fill" size={22} />
              </span>
              <div>
                <h3
                  id="modal-hapus-tabungan-title"
                  className="text-[16px] font-extrabold text-[var(--text-strong)]"
                >
                  Hapus Tabungan?
                </h3>
                <p className="text-[12px] font-medium text-[var(--text-muted)]">
                  Pos "{deleteTarget.nama}" akan dihapus dari daftar.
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
    </div>
  )
}
