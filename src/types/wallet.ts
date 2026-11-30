export type TipeDompet = 'bank' | 'ewallet' | 'cash'

export const MAX_DOMPET = 10

export interface Dompet {
  id: string
  nama: string
  tipe: TipeDompet
  saldoAwal: number
  isRollover: boolean
  createdAt: string
  updatedAt: string
}

export interface DompetInput {
  nama: string
  tipe: TipeDompet
  saldoAwal: number
  isRollover: boolean
}
