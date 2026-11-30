import {
  ClockCounterClockwiseIcon,
  HouseIcon,
  PiggyBankIcon,
  StackIcon,
  UserCircleIcon,
  WalletIcon,
} from '@phosphor-icons/react'

export type NavTabId =
  | 'beranda'
  | 'kewajiban'
  | 'dompet'
  | 'tabungan'
  | 'profil'
  | 'riwayat'

interface BottomNavProps {
  activeTab: NavTabId
  onChangeTab: (tab: NavTabId) => void
}

const NAV_ITEMS: Array<{
  id: NavTabId
  label: string
  Icon: typeof HouseIcon
}> = [
  { id: 'beranda', label: 'Beranda', Icon: HouseIcon },
  { id: 'kewajiban', label: 'Kewajiban', Icon: StackIcon },
  { id: 'dompet', label: 'Dompet', Icon: WalletIcon },
  { id: 'tabungan', label: 'Tabungan', Icon: PiggyBankIcon },
  { id: 'profil', label: 'Profil', Icon: UserCircleIcon },
  { id: 'riwayat', label: 'Riwayat', Icon: ClockCounterClockwiseIcon },
]

/**
 * Bottom navigation bar bergaya baseplate LEGO (ikon filled, tanpa tab AI terpisah).
 */
export function BottomNav({ activeTab, onChangeTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-0 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 px-3 pb-[max(12px,env(safe-area-inset-bottom))]"
    >
      <div className="rounded-[16px] border border-[var(--border)] bg-[var(--surface)]/95 p-1.5 shadow-[0_-2px_12px_rgba(16,24,40,0.06),0_4px_0_rgba(0,0,0,0.08)] backdrop-blur-md">
        <div className="grid grid-cols-6 gap-0.5">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const isActive = activeTab === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeTab(id)}
                aria-current={isActive ? 'page' : undefined}
                className={`lego-snap relative flex flex-col items-center justify-center gap-1 rounded-[12px] py-2 px-0.5 cursor-pointer transition-colors ${
                  isActive
                    ? 'lego-gloss bg-[var(--brick-blue)] text-white border-b-[2px] border-black/25 shadow-[0_2px_6px_rgba(11,95,165,0.28)]'
                    : 'text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text-strong)]'
                }`}
              >
                {/* Stud indikator di bagian atas tab aktif */}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-[5px] h-[5px] w-4 rounded-t-[3px] bg-[#1772BD] border border-b-0 border-black/15"
                  />
                )}
                <Icon weight="fill" size={20} className="relative z-10" />
                <span className="relative z-10 max-w-full truncate text-[10px] font-bold leading-none tracking-[-0.02em]">
                  {label}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
