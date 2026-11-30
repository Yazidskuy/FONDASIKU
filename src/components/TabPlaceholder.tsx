import { CubeIcon, HouseIcon } from '@phosphor-icons/react'
import type { NavTabId } from './BottomNav'
import { BrickButton, BrickCard } from './lego/LegoPrimitives'

interface TabPlaceholderProps {
  tab: Exclude<NavTabId, 'beranda' | 'profil'>
  onBackHome: () => void
}

const TAB_COPY: Record<
  Exclude<NavTabId, 'beranda' | 'profil'>,
  { title: string; subtitle: string }
> = {
  kewajiban: {
    title: 'Modul Kewajiban & Tabungan',
    subtitle: 'Kerangka tab sudah siap di bottom-nav. Logika cicilan, tenor, dan tabungan akan dibangun di tahap berikutnya.',
  },
  dompet: {
    title: 'Modul Multi Dompet',
    subtitle: 'Kerangka tab sudah siap di bottom-nav. Manajemen akun bank/e-wallet dan rollover akan dibangun di tahap berikutnya.',
  },
  riwayat: {
    title: 'Modul Riwayat & Ekspor',
    subtitle: 'Kerangka tab sudah siap di bottom-nav. Daftar mutasi, filter, ekspor Excel/CSV, dan backup JSON menyusul berikutnya.',
  },
}

/**
 * Tampilan placeholder untuk tab selain Beranda selama fase kerangka UI awal.
 */
export function TabPlaceholder({ tab, onBackHome }: TabPlaceholderProps) {
  const copy = TAB_COPY[tab]

  return (
    <div className="pt-4">
      <BrickCard tone="surface" studs={3} className="p-5 pt-3 text-center">
        <div className="mx-auto mt-2 flex h-14 w-14 items-center justify-center rounded-[14px] bg-[var(--brick-yellow)]/20 text-[var(--brick-orange)]">
          <CubeIcon weight="fill" size={30} />
        </div>
        <h2 className="mt-3 text-[18px] font-extrabold text-[var(--text-strong)]">
          {copy.title}
        </h2>
        <p className="mt-1.5 text-[13px] font-medium leading-relaxed text-[var(--text-muted)]">
          {copy.subtitle}
        </p>
        <div className="mt-5 flex justify-center">
          <BrickButton variant="secondary" onClick={onBackHome}>
            <HouseIcon weight="fill" size={18} />
            <span>Kembali ke Beranda</span>
          </BrickButton>
        </div>
      </BrickCard>
    </div>
  )
}
