import { useState } from 'react'
import { PiggyBankIcon, PlusCircleIcon, XIcon } from '@phosphor-icons/react'
import { BrickButton, BrickCard } from '../components/lego/LegoPrimitives'

export function Tabungan() {
  const [modalOpen, setModalOpen] = useState(false)
  const [namaTabungan, setNamaTabungan] = useState('')
  const [targetNominal, setTargetNominal] = useState('')
  const [tanggalSetor, setTanggalSetor] = useState('1')

  const handleOpenModal = () => {
    setNamaTabungan('')
    setTargetNominal('')
    setTanggalSetor('1')
    setModalOpen(true)
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    setModalOpen(false)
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
                  value={namaTabungan}
                  onChange={(e) => setNamaTabungan(e.target.value)}
                  placeholder="Contoh: Dana Darurat, Liburan"
                  className="mt-1.5 w-full rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2.5 text-[14px] font-semibold text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:border-[var(--brick-blue)] focus:bg-[var(--surface)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="tabungan-target"
                  className="block text-[12px] font-bold text-[var(--text-strong)]"
                >
                  Target Nominal (opsional)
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
                    onChange={(e) => setTargetNominal(e.target.value)}
                    placeholder="Kosongkan jika tanpa target"
                    className="tabular-nums w-full bg-transparent text-[14px] font-bold text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:outline-none"
                  />
                </div>
              </div>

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
    </div>
  )
}
