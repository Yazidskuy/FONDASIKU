import { MAX_DOMPET, type Dompet, type DompetInput, type TipeDompet } from '../types/wallet'

export const STORAGE_KEY_WALLETS = 'fondasiku_wallets'

function isTipeDompetValid(value: unknown): value is TipeDompet {
  return value === 'bank' || value === 'ewallet' || value === 'cash'
}

function toSafeBalance(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0
  return Math.max(0, Math.round(value))
}

function generateWalletId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `w-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

/**
 * Memastikan maksimal hanya satu dompet yang berstatus Penerima Rollover
 * dan jumlah dompet tidak melebihi MAX_DOMPET.
 */
export function normalizeWallets(list: Dompet[]): Dompet[] {
  let foundRollover = false
  return list.slice(0, MAX_DOMPET).map((item) => {
    const allowRollover = item.isRollover && !foundRollover
    if (allowRollover) foundRollover = true
    return {
      ...item,
      isRollover: allowRollover,
    }
  })
}

/**
 * Memuat daftar dompet dari localStorage (`fondasiku_wallets`) dengan validasi aman.
 */
export function loadWallets(): Dompet[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return []
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_WALLETS)
    if (!raw) return []

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    const validList: Dompet[] = []
    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object') continue
      const row = entry as Record<string, unknown>
      if (typeof row.id !== 'string' || typeof row.nama !== 'string') continue
      const trimmedName = row.nama.trim()
      if (!trimmedName) continue

      validList.push({
        id: row.id,
        nama: trimmedName,
        tipe: isTipeDompetValid(row.tipe) ? row.tipe : 'bank',
        saldoAwal: toSafeBalance(row.saldoAwal),
        isRollover: row.isRollover === true,
        createdAt: typeof row.createdAt === 'string' ? row.createdAt : new Date().toISOString(),
        updatedAt: typeof row.updatedAt === 'string' ? row.updatedAt : new Date().toISOString(),
      })
    }

    return normalizeWallets(validList)
  } catch {
    return []
  }
}

/**
 * Menyimpan daftar dompet ke localStorage (`fondasiku_wallets`).
 */
export function saveWallets(wallets: Dompet[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    window.localStorage.setItem(STORAGE_KEY_WALLETS, JSON.stringify(normalizeWallets(wallets)))
  } catch {
    // Abaikan jika kuota penyimpanan penuh atau mode privat memblokir storage.
  }
}

/**
 * Menetapkan SATU dompet sebagai Penerima Rollover dan otomatis mematikan
 * status rollover di dompet lainnya.
 */
export function setRolloverWallet(wallets: Dompet[], targetId: string, active: boolean): Dompet[] {
  const now = new Date().toISOString()
  return wallets.map((wallet) => {
    if (wallet.id === targetId) {
      return { ...wallet, isRollover: active, updatedAt: now }
    }
    if (active && wallet.isRollover) {
      return { ...wallet, isRollover: false, updatedAt: now }
    }
    return wallet
  })
}

/**
 * Menambahkan dompet baru (maksimal 10 dompet).
 * Jika isRollover = true, dompet lain otomatis dimatikan status rollover-nya.
 */
export function addWallet(wallets: Dompet[], input: DompetInput): Dompet[] {
  if (wallets.length >= MAX_DOMPET) return wallets

  const now = new Date().toISOString()
  const nextWallet: Dompet = {
    id: generateWalletId(),
    nama: input.nama.trim(),
    tipe: input.tipe,
    saldoAwal: toSafeBalance(input.saldoAwal),
    isRollover: input.isRollover,
    createdAt: now,
    updatedAt: now,
  }

  const base = input.isRollover
    ? wallets.map((w) => (w.isRollover ? { ...w, isRollover: false, updatedAt: now } : w))
    : wallets

  return [...base, nextWallet]
}

/**
 * Memperbarui dompet berdasarkan id.
 * Jika isRollover = true, dompet lain otomatis dimatikan status rollover-nya.
 */
export function updateWallet(wallets: Dompet[], id: string, input: DompetInput): Dompet[] {
  const now = new Date().toISOString()
  return wallets.map((wallet) => {
    if (wallet.id === id) {
      return {
        ...wallet,
        nama: input.nama.trim(),
        tipe: input.tipe,
        saldoAwal: toSafeBalance(input.saldoAwal),
        isRollover: input.isRollover,
        updatedAt: now,
      }
    }
    if (input.isRollover && wallet.isRollover) {
      return { ...wallet, isRollover: false, updatedAt: now }
    }
    return wallet
  })
}

/**
 * Menghapus dompet berdasarkan id.
 */
export function removeWallet(wallets: Dompet[], id: string): Dompet[] {
  return wallets.filter((wallet) => wallet.id !== id)
}
