import type { KondisiKeuangan, ProfilKeuangan, SiklusPenghasilan } from '../types/finance'

export const STORAGE_KEY_PROFIL = 'fondasiku:profil:v1'

export function createDefaultProfilKeuangan(): ProfilKeuangan {
  return {
    versiSkema: 1,
    kondisi: 'normal',
    nominalPemasukan: 0,
    siklus: 'bulanan',
    sisaUangTransisi: 0,
    sisaHariTransisi: 1,
    updatedAt: new Date().toISOString(),
  }
}

function isKondisiValid(value: unknown): value is KondisiKeuangan {
  return value === 'transisi' || value === 'normal'
}

function isSiklusValid(value: unknown): value is SiklusPenghasilan {
  return value === 'mingguan' || value === 'bulanan'
}

function toSafeNonNegativeInt(value: unknown, fallback = 0): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback
  return Math.max(0, Math.round(value))
}

/**
 * Memuat profil kondisi keuangan dari localStorage dengan validasi skema aman.
 */
export function loadProfilKeuangan(): ProfilKeuangan {
  const defaults = createDefaultProfilKeuangan()
  if (typeof window === 'undefined' || !window.localStorage) {
    return defaults
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_PROFIL)
    if (!raw) return defaults

    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return defaults

    const data = parsed as Record<string, unknown>
    return {
      versiSkema: 1,
      kondisi: isKondisiValid(data.kondisi) ? data.kondisi : defaults.kondisi,
      nominalPemasukan: toSafeNonNegativeInt(data.nominalPemasukan, defaults.nominalPemasukan),
      siklus: isSiklusValid(data.siklus) ? data.siklus : defaults.siklus,
      sisaUangTransisi: toSafeNonNegativeInt(data.sisaUangTransisi, defaults.sisaUangTransisi),
      sisaHariTransisi: Math.max(
        1,
        toSafeNonNegativeInt(data.sisaHariTransisi, defaults.sisaHariTransisi),
      ),
      dompetPemasukan:
        typeof data.dompetPemasukan === 'string' ? data.dompetPemasukan : '',
      updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : defaults.updatedAt,
    }
  } catch {
    return defaults
  }
}

/**
 * Menyimpan profil kondisi keuangan ke localStorage.
 */
export function saveProfilKeuangan(profil: ProfilKeuangan): void {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    window.localStorage.setItem(STORAGE_KEY_PROFIL, JSON.stringify(profil))
  } catch {
    // Abaikan jika kuota penyimpanan browser penuh atau mode privat memblokir storage.
  }
}
