import { useState } from 'react'
import {
  ArrowBendDownRightIcon,
  BankIcon,
  CheckCircleIcon,
  DeviceMobileIcon,
  MoneyIcon,
  PencilSimpleIcon,
  PlusCircleIcon,
  TrashIcon,
  WalletIcon,
  WarningCircleIcon,
  XIcon,
} from '@phosphor-icons/react'
import { MAX_DOMPET, type Dompet, type DompetInput, type TipeDompet } from '../types/wallet'
import { formatRupiah } from '../utils/financeCycle'
import {
  addWallet,
  removeWallet,
  setRolloverWallet,
  updateWallet,
} from '../utils/walletStorage'
import { BrickButton, BrickCard, BrickChip } from './lego/LegoPrimitives'

interface WalletScreenProps {
  wallets: Dompet[]
  onUpdateWallets: (next: Dompet[]) => void
  onShowNotice: (message: string) => void
}

type FilterTipe = 'semua' | TipeDompet

const TIPE_META: Record<
  TipeDompet,
  {
    label: string
    Icon: typeof BankIcon
    badgeClass: string
  }
> = {
  bank: {
    label: 'Bank',
    Icon: BankIcon,
    badgeClass: 'bg-[var(--brick-blue)]/12 text-[var(--brick-blue)]',
  },
  ewallet: {
    label: 'E-Wallet',
    Icon: DeviceMobileIcon,
    badgeClass: 'bg-[var(--brick-green)]/12 text-[var(--brick-green)]',
  },
  cash: {
    label: 'Cash',
    Icon: MoneyIcon,
    badgeClass: 'bg-[var(--brick-orange)]/15 text-[var(--brick-orange)]',
  },
}

function parseDigits(raw: string): number {
  const digits = raw.replace(/\D/g, '')
  if (!digits) return 0
  return Math.min(Number(digits), 999_999_999_999)
}

/**
 * Halaman Multi-Dompet (Fase 3):
 * Tambah/Edit/Hapus maksimal 10 dompet (Bank/E-Wallet/Cash) + penetapan 1 Penerima Rollover.
 */
export function WalletScreen({
  wallets,
  onUpdateWallets,
  onShowNotice,
}: WalletScreenProps) {
  const [filterTipe, setFilterTipe] = useState<FilterTipe>('semua')
  const [formOpen, setFormOpen] = useState(false)
  const [editingWallet, setEditingWallet] = useState<Dompet | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Dompet | null>(null)

  const [namaInput, setNamaInput] = useState('')
  const [tipeInput, setTipeInput] = useState<TipeDompet>('bank')
  const [saldoInput, setSaldoInput] = useState(0)
  const [rolloverInput, setRolloverInput] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const rolloverWallet = wallets.find((w) => w.isRollover) ?? null
  const totalSaldo = wallets.reduce((acc, w) => acc + w.saldoAwal, 0)
  const isMaxReached = wallets.length >= MAX_DOMPET

  const filteredWallets =
    filterTipe === 'semua'
      ? wallets
      : wallets.filter((wallet) => wallet.tipe === filterTipe)

  const openCreateModal = () => {
    if (isMaxReached) {
      onShowNotice(`Maksimal ${MAX_DOMPET} dompet sudah tercapai.`)
      return
    }
    setEditingWallet(null)
    setNamaInput('')
    setTipeInput('bank')
    setSaldoInput(0)
    setRolloverInput(wallets.length === 0)
    setFormError(null)
    setFormOpen(true)
  }

  const openEditModal = (wallet: Dompet) => {
    setEditingWallet(wallet)
    setNamaInput(wallet.nama)
    setTipeInput(wallet.tipe)
    setSaldoInput(wallet.saldoAwal)
    setRolloverInput(wallet.isRollover)
    setFormError(null)
    setFormOpen(true)
  }

  const closeFormModal = () => {
    setFormOpen(false)
    setEditingWallet(null)
    setFormError(null)
  }

  const handleSubmitForm = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmedName = namaInput.trim()
    if (!trimmedName) {
      setFormError('Nama dompet wajib diisi.')
      return
    }

    const payload: DompetInput = {
      nama: trimmedName,
      tipe: tipeInput,
      saldoAwal: saldoInput,
      isRollover: rolloverInput,
    }

    if (editingWallet) {
      onUpdateWallets(updateWallet(wallets, editingWallet.id, payload))
      onShowNotice(`Dompet "${trimmedName}" diperbarui.`)
      closeFormModal()
      return
    }

    if (wallets.length >= MAX_DOMPET) {
      setFormError(`Maksimal ${MAX_DOMPET} dompet diperbolehkan.`)
      return
    }

    onUpdateWallets(addWallet(wallets, payload))
    onShowNotice(`Dompet "${trimmedName}" ditambahkan.`)
    closeFormModal()
  }

  const handleToggleRollover = (wallet: Dompet) => {
    const nextActive = !wallet.isRollover
    onUpdateWallets(setRolloverWallet(wallets, wallet.id, nextActive))
    onShowNotice(
      nextActive
        ? `"${wallet.nama}" ditetapkan sebagai Penerima Rollover.`
        : `Status Penerima Rollover pada "${wallet.nama}" dimatikan.`,
    )
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return
    const deletedName = deleteTarget.nama
    onUpdateWallets(removeWallet(wallets, deleteTarget.id))
    setDeleteTarget(null)
    onShowNotice(`Dompet "${deletedName}" dihapus.`)
  }

  return (
    <div className="space-y-4">
      {/* ================================================================
          HEADER MULTI DOMPET
         ================================================================ */}
      <header className="flex items-center justify-between gap-3 pt-1">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--brick-blue)] text-white shadow-[var(--shadow-brick)]">
            <WalletIcon weight="fill" size={20} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[12px] font-semibold text-[var(--text-muted)]">
              Multi Akun & Rollover
            </p>
            <h1 className="truncate text-[20px] font-extrabold tracking-[-0.02em] text-[var(--text-strong)]">
              Dompet
            </h1>
          </div>
        </div>

        <BrickButton
          variant="primary"
          onClick={openCreateModal}
          disabled={isMaxReached}
          className="shrink-0 px-3 py-2 text-[12px]"
        >
          <PlusCircleIcon weight="fill" size={17} />
          <span>Tambah</span>
        </BrickButton>
      </header>

      {/* ================================================================
          KARTU RINGKASAN SALDO & STATUS PENERIMA ROLLOVER
         ================================================================ */}
      <BrickCard tone="blue" studs={4} className="p-4 pt-2.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-white/95">
              <WalletIcon weight="fill" size={13} className="text-[var(--brick-yellow)]" />
              {wallets.length} / {MAX_DOMPET} AKUN
            </span>
            <p className="mt-2.5 text-[12px] font-semibold text-white/80">
              Total Saldo Dompet
            </p>
            <p className="tabular-nums mt-0.5 truncate text-[26px] font-extrabold leading-tight tracking-[-0.02em] text-white">
              {formatRupiah(totalSaldo)}
            </p>
          </div>

          <div className="max-w-[146px] rounded-[12px] border border-white/15 bg-white/10 px-2.5 py-1.5 text-right">
            <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-white/75">
              Penerima Rollover
            </p>
            <p
              className={`truncate text-[12px] font-extrabold ${
                rolloverWallet ? 'text-[var(--brick-yellow)]' : 'text-white/90'
              }`}
            >
              {rolloverWallet ? rolloverWallet.nama : 'Belum dipilih'}
            </p>
          </div>
        </div>

        {wallets.length > 0 && !rolloverWallet && (
          <div className="mt-3 flex items-center gap-2 rounded-[10px] bg-black/20 px-2.5 py-1.5 text-[11px] font-semibold text-[var(--brick-yellow)]">
            <WarningCircleIcon weight="fill" size={15} className="shrink-0" />
            <span>Pilih 1 dompet sebagai Penerima Rollover sisa dana siklus.</span>
          </div>
        )}
      </BrickCard>

      {/* ================================================================
          CHIP FILTER TIPE DOMPET
         ================================================================ */}
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter tipe dompet">
        <BrickChip active={filterTipe === 'semua'} onClick={() => setFilterTipe('semua')}>
          Semua ({wallets.length})
        </BrickChip>
        <BrickChip active={filterTipe === 'bank'} onClick={() => setFilterTipe('bank')}>
          Bank ({wallets.filter((w) => w.tipe === 'bank').length})
        </BrickChip>
        <BrickChip active={filterTipe === 'ewallet'} onClick={() => setFilterTipe('ewallet')}>
          E-Wallet ({wallets.filter((w) => w.tipe === 'ewallet').length})
        </BrickChip>
        <BrickChip active={filterTipe === 'cash'} onClick={() => setFilterTipe('cash')}>
          Cash ({wallets.filter((w) => w.tipe === 'cash').length})
        </BrickChip>
      </div>

      {/* ================================================================
          DAFTAR KARTU DOMPET
         ================================================================ */}
      {wallets.length === 0 ? (
        <BrickCard tone="surface" studs={3} className="p-5 pt-3 text-center">
          <div className="mx-auto mt-1 flex h-12 w-12 items-center justify-center rounded-[12px] bg-[var(--brick-blue)]/12 text-[var(--brick-blue)]">
            <WalletIcon weight="fill" size={26} />
          </div>
          <h2 className="mt-3 text-[16px] font-extrabold text-[var(--text-strong)]">
            Belum Ada Dompet
          </h2>
          <p className="mt-1 text-[13px] font-medium text-[var(--text-muted)]">
            Tambahkan hingga {MAX_DOMPET} akun Bank, E-Wallet, atau Cash lalu tandai 1 akun sebagai Penerima Rollover.
          </p>
          <div className="mt-4 flex justify-center">
            <BrickButton variant="secondary" onClick={openCreateModal}>
              <PlusCircleIcon weight="fill" size={18} />
              <span>Tambah Dompet Pertama</span>
            </BrickButton>
          </div>
        </BrickCard>
      ) : filteredWallets.length === 0 ? (
        <BrickCard tone="surface" className="p-4 text-center">
          <p className="text-[13px] font-semibold text-[var(--text-muted)]">
            Tidak ada dompet pada kategori ini.
          </p>
        </BrickCard>
      ) : (
        <div className="space-y-3">
          {filteredWallets.map((wallet) => {
            const meta = TIPE_META[wallet.tipe]
            const TipeIcon = meta.Icon

            return (
              <BrickCard
                key={wallet.id}
                tone="surface"
                studs={wallet.isRollover ? 3 : 2}
                className={`p-4 pt-2 ${
                  wallet.isRollover ? 'ring-2 ring-[var(--brick-yellow)]' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] ${meta.badgeClass}`}
                    >
                      <TipeIcon weight="fill" size={20} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h2 className="truncate text-[15px] font-extrabold text-[var(--text-strong)]">
                          {wallet.nama}
                        </h2>
                        <span className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--text-muted)]">
                          {meta.label}
                        </span>
                      </div>

                      {wallet.isRollover && (
                        <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[var(--brick-yellow)] px-2 py-0.5 text-[10px] font-extrabold text-[var(--text-strong)]">
                          <ArrowBendDownRightIcon weight="fill" size={12} />
                          PENERIMA ROLLOVER
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="tabular-nums shrink-0 text-right text-[15px] font-extrabold text-[var(--text-strong)]">
                    {formatRupiah(wallet.saldoAwal)}
                  </p>
                </div>

                {/* Baris aksi: Switch Rollover + Edit + Hapus */}
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={wallet.isRollover}
                    onClick={() => handleToggleRollover(wallet)}
                    className={`lego-snap inline-flex items-center gap-2 rounded-[10px] px-2.5 py-1.5 text-[11px] font-bold cursor-pointer border ${
                      wallet.isRollover
                        ? 'bg-[var(--brick-green)] text-white border-black/15'
                        : 'bg-[var(--surface-2)] text-[var(--text-muted)] border-[var(--border)] hover:text-[var(--text-strong)]'
                    }`}
                  >
                    <CheckCircleIcon weight="fill" size={15} />
                    <span>
                      {wallet.isRollover ? 'Rollover Aktif' : 'Jadikan Rollover'}
                    </span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(wallet)}
                      aria-label={`Edit dompet ${wallet.nama}`}
                      className="lego-snap inline-flex items-center gap-1 rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--text-strong)] hover:bg-[var(--surface)] cursor-pointer"
                    >
                      <PencilSimpleIcon weight="fill" size={14} className="text-[var(--brick-blue)]" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(wallet)}
                      aria-label={`Hapus dompet ${wallet.nama}`}
                      className="lego-snap inline-flex items-center gap-1 rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--brick-danger)] hover:bg-[var(--brick-danger)]/10 cursor-pointer"
                    >
                      <TrashIcon weight="fill" size={14} />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              </BrickCard>
            )
          })}
        </div>
      )}

      {/* ================================================================
          MODAL TAMBAH / EDIT DOMPET
         ================================================================ */}
      {formOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-wallet-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-[2px]"
        >
          <BrickCard tone="surface" studs={3} className="w-full max-w-[380px] p-5 pt-3">
            <div className="flex items-center justify-between gap-2">
              <h2
                id="modal-wallet-title"
                className="text-[17px] font-extrabold text-[var(--text-strong)]"
              >
                {editingWallet ? 'Edit Dompet' : 'Tambah Dompet Baru'}
              </h2>
              <button
                type="button"
                onClick={closeFormModal}
                aria-label="Tutup modal"
                className="lego-snap inline-flex h-8 w-8 items-center justify-center rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--text-strong)] cursor-pointer"
              >
                <XIcon weight="bold" size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="mt-3.5 space-y-3.5">
              <div>
                <label
                  htmlFor="wallet-name-input"
                  className="block text-[12px] font-bold text-[var(--text-strong)]"
                >
                  Nama Dompet
                </label>
                <input
                  id="wallet-name-input"
                  type="text"
                  maxLength={32}
                  value={namaInput}
                  onChange={(e) => {
                    setNamaInput(e.target.value)
                    if (formError) setFormError(null)
                  }}
                  placeholder="Contoh: BCA, Gopay, Cash"
                  className="mt-1.5 w-full rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2.5 text-[14px] font-semibold text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:border-[var(--brick-blue)] focus:bg-[var(--surface)] focus:outline-none"
                />
              </div>

              <div>
                <span className="block text-[12px] font-bold text-[var(--text-strong)]">
                  Tipe Dompet
                </span>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {(['bank', 'ewallet', 'cash'] as TipeDompet[]).map((tipe) => {
                    const meta = TIPE_META[tipe]
                    const Icon = meta.Icon
                    const active = tipeInput === tipe

                    return (
                      <button
                        key={tipe}
                        type="button"
                        onClick={() => setTipeInput(tipe)}
                        aria-pressed={active}
                        className={`lego-snap flex flex-col items-center justify-center gap-1 rounded-[12px] border py-2.5 px-2 text-[12px] font-bold cursor-pointer ${
                          active
                            ? 'lego-gloss bg-[var(--brick-blue)] text-white border-black/15 border-b-[3px] border-b-black/25'
                            : 'bg-[var(--surface-2)] text-[var(--text-muted)] border-[var(--border)] hover:text-[var(--text-strong)]'
                        }`}
                      >
                        <Icon weight="fill" size={18} />
                        <span>{meta.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="wallet-balance-input"
                  className="flex items-center justify-between text-[12px] font-bold text-[var(--text-strong)]"
                >
                  <span>Saldo Awal</span>
                  <span className="tabular-nums text-[var(--brick-blue)]">
                    {formatRupiah(saldoInput)}
                  </span>
                </label>
                <div className="mt-1.5 flex items-center rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 focus-within:border-[var(--brick-blue)] focus-within:bg-[var(--surface)]">
                  <span className="mr-1.5 text-[14px] font-bold text-[var(--text-muted)]">
                    Rp
                  </span>
                  <input
                    id="wallet-balance-input"
                    type="text"
                    inputMode="numeric"
                    value={saldoInput === 0 ? '' : String(saldoInput)}
                    onChange={(e) => setSaldoInput(parseDigits(e.target.value))}
                    placeholder="0"
                    className="tabular-nums w-full bg-transparent text-[14px] font-bold text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:outline-none"
                  />
                </div>
              </div>

              {/* Switch Penerima Rollover */}
              <button
                type="button"
                role="switch"
                aria-checked={rolloverInput}
                onClick={() => setRolloverInput((prev) => !prev)}
                className={`lego-snap flex w-full items-center justify-between rounded-[12px] border px-3 py-2.5 text-left cursor-pointer ${
                  rolloverInput
                    ? 'bg-[var(--brick-yellow)]/25 border-[var(--brick-yellow)] text-[var(--text-strong)]'
                    : 'bg-[var(--surface-2)] border-[var(--border)] text-[var(--text-muted)]'
                }`}
              >
                <div className="pr-2">
                  <p className="text-[12px] font-extrabold text-[var(--text-strong)]">
                    Jadikan Penerima Rollover
                  </p>
                  <p className="text-[11px] font-medium text-[var(--text-muted)]">
                    Menampung sisa dana siklus; menggantikan pilihan sebelumnya.
                  </p>
                </div>
                <span
                  className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                    rolloverInput ? 'bg-[var(--brick-green)]' : 'bg-[var(--border)]'
                  }`}
                >
                  <span
                    className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      rolloverInput ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </span>
              </button>

              {formError && (
                <p className="rounded-[10px] bg-[var(--brick-danger)]/10 px-3 py-2 text-[12px] font-bold text-[var(--brick-danger)]">
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <BrickButton variant="surface" onClick={closeFormModal}>
                  Batal
                </BrickButton>
                <BrickButton type="submit" variant="primary">
                  {editingWallet ? 'Simpan' : 'Tambah'}
                </BrickButton>
              </div>
            </form>
          </BrickCard>
        </div>
      )}

      {/* ================================================================
          MODAL KONFIRMASI HAPUS DOMPET
         ================================================================ */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-delete-wallet-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-[2px]"
        >
          <BrickCard tone="surface" studs={3} className="w-full max-w-[360px] p-5 pt-3">
            <div className="mt-1 flex items-center gap-2.5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--brick-danger)]/12 text-[var(--brick-danger)]">
                <TrashIcon weight="fill" size={22} />
              </span>
              <div>
                <h3
                  id="modal-delete-wallet-title"
                  className="text-[16px] font-extrabold text-[var(--text-strong)]"
                >
                  Hapus Dompet?
                </h3>
                <p className="text-[12px] font-medium text-[var(--text-muted)]">
                  Akun "{deleteTarget.nama}" akan dihapus dari daftar.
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
