export type KondisiKeuangan = 'transisi' | 'normal'

export type SiklusPenghasilan = 'mingguan' | 'bulanan'

export interface ProfilKeuangan {
  versiSkema: 1
  kondisi: KondisiKeuangan
  nominalPemasukan: number
  siklus: SiklusPenghasilan
  sisaUangTransisi: number
  sisaHariTransisi: number
  dompetPemasukan?: string
  updatedAt: string
}

export interface PosAlokasiPersen {
  id: string
  nama: string
  persentase: number
  warnaToken: 'blue' | 'orange' | 'green' | 'yellow'
}

export interface AlokasiTerhitung extends PosAlokasiPersen {
  nominal: number
}

export interface HasilAutoScale {
  nominalPemasukan: number
  siklus: SiklusPenghasilan
  rasioPerubahan: number
  estimasiHarian: number
  alokasi: AlokasiTerhitung[]
  totalTerhitung: number
}
