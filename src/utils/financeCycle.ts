import type {
  AlokasiTerhitung,
  HasilAutoScale,
  PosAlokasiPersen,
  SiklusPenghasilan,
} from '../types/finance'

export const POS_ALOKASI_DEFAULT: PosAlokasiPersen[] = [
  { id: 'kebutuhan', nama: 'Kebutuhan Pokok', persentase: 50, warnaToken: 'blue' },
  { id: 'kewajiban', nama: 'Kewajiban & Rutin', persentase: 20, warnaToken: 'orange' },
  { id: 'operasional', nama: 'Operasional Harian', persentase: 20, warnaToken: 'yellow' },
  { id: 'tabungan', nama: 'Tabungan', persentase: 10, warnaToken: 'green' },
]

/**
 * Format angka ke format Rupiah Indonesia tanpa desimal, misal "Rp1.234.567".
 */
export function formatRupiah(nominal: number): string {
  const aman = Number.isFinite(nominal) ? Math.max(0, Math.round(nominal)) : 0
  return `Rp${aman.toLocaleString('id-ID')}`
}

/**
 * Hitung batas aman harian pada Masa Transisi (floor agar tidak melebihi sisa uang).
 */
export function hitungBatasAmanHarian(sisaUang: number, sisaHari: number): number {
  if (!Number.isFinite(sisaUang) || !Number.isFinite(sisaHari)) return 0
  if (sisaUang <= 0 || sisaHari <= 0) return 0
  return Math.floor(sisaUang / Math.floor(sisaHari))
}

/**
 * Menghitung ulang seluruh alokasi persentase secara proporsional dan deterministik
 * ketika nominal pemasukan berubah atau siklus dipilih.
 */
export function hitungSkala(
  nominalPemasukanBaru: number,
  siklus: SiklusPenghasilan,
  nominalPemasukanSebelumnya = 0,
  daftarPos: PosAlokasiPersen[] = POS_ALOKASI_DEFAULT,
): HasilAutoScale {
  const pemasukanAman = Number.isFinite(nominalPemasukanBaru)
    ? Math.max(0, Math.round(nominalPemasukanBaru))
    : 0

  const rasioPerubahan =
    nominalPemasukanSebelumnya > 0 && Number.isFinite(nominalPemasukanSebelumnya)
      ? Number((pemasukanAman / nominalPemasukanSebelumnya).toFixed(4))
      : 1

  const alokasi: AlokasiTerhitung[] = daftarPos.map((pos) => ({
    ...pos,
    nominal: Math.round((pemasukanAman * pos.persentase) / 100),
  }))

  const totalTerhitung = alokasi.reduce((acc, item) => acc + item.nominal, 0)
  const jumlahHariSiklus = siklus === 'mingguan' ? 7 : 30
  const estimasiHarian = Math.floor(pemasukanAman / jumlahHariSiklus)

  return {
    nominalPemasukan: pemasukanAman,
    siklus,
    rasioPerubahan,
    estimasiHarian,
    alokasi,
    totalTerhitung,
  }
}
