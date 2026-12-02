import { useCallback, useEffect, useState } from 'react'
import { CheckCircleIcon } from '@phosphor-icons/react'
import { BottomNav, type NavTabId } from './components/BottomNav'
import { HomeScreen } from './components/HomeScreen'
import { LoadingScreen } from './components/LoadingScreen'
import { ProfileScreen } from './components/ProfileScreen'
import { WalletScreen } from './components/WalletScreen'
import { Cicilan } from './pages/Cicilan'
import { Riwayat } from './pages/Riwayat'
import { Tabungan } from './pages/Tabungan'
import type { ProfilKeuangan } from './types/finance'
import type { Dompet } from './types/wallet'
import { loadProfilKeuangan, saveProfilKeuangan } from './utils/storage'
import { loadWallets, saveWallets } from './utils/walletStorage'

export function App() {
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<NavTabId>('beranda')
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [profil, setProfil] = useState<ProfilKeuangan>(() => loadProfilKeuangan())
  const [wallets, setWallets] = useState<Dompet[]>(() => loadWallets())

  useEffect(() => {
    saveProfilKeuangan(profil)
  }, [profil])

  useEffect(() => {
    saveWallets(wallets)
  }, [wallets])

  useEffect(() => {
    const syncWalletsFromStorage = () => {
      setWallets(loadWallets())
    }
    window.addEventListener('storage', syncWalletsFromStorage)
    return () => window.removeEventListener('storage', syncWalletsFromStorage)
  }, [])

  const handleLoadingDone = useCallback(() => {
    setIsLoading(false)
  }, [])

  const showNotice = useCallback((message: string) => {
    setToastMessage(message)
    window.setTimeout(() => {
      setToastMessage((current) => (current === message ? null : current))
    }, 2600)
  }, [])

  return (
    <div className="lego-baseplate-bg min-h-dvh w-full">
      {isLoading && <LoadingScreen onComplete={handleLoadingDone} />}

      {/* Frame mobile-first terpusat di desktop, penuh di mobile 360px+ */}
      <div className="mx-auto min-h-dvh w-full max-w-[430px] px-4 pt-3 pb-28">
        <main>
          {activeTab === 'beranda' ? (
            <HomeScreen
              onReplayIntro={() => setIsLoading(true)}
              onShowNotice={showNotice}
            />
          ) : activeTab === 'profil' ? (
            <ProfileScreen
              profil={profil}
              onUpdateProfil={setProfil}
              onShowNotice={showNotice}
            />
          ) : activeTab === 'dompet' ? (
            <WalletScreen
              wallets={wallets}
              onUpdateWallets={setWallets}
              onShowNotice={showNotice}
            />
          ) : activeTab === 'kewajiban' ? (
            <Cicilan />
          ) : activeTab === 'tabungan' ? (
            <Tabungan />
          ) : (
            <Riwayat wallets={wallets} />
          )}
        </main>
      </div>

      {/* Toast LEGO ringan */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 z-40 w-[calc(100%-32px)] max-w-[398px] -translate-x-1/2"
        >
          <div className="lego-gloss flex items-center gap-2.5 rounded-[12px] border border-black/15 bg-[var(--text-strong)] px-3.5 py-2.5 text-[13px] font-semibold text-white shadow-[var(--shadow-brick)]">
            <CheckCircleIcon weight="fill" size={18} className="shrink-0 text-[var(--brick-yellow)]" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      <BottomNav activeTab={activeTab} onChangeTab={setActiveTab} />
    </div>
  )
}

export default App
