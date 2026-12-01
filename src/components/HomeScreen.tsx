import { useEffect, useState } from 'react'
import {
  ArrowsClockwiseIcon,
  ChatCircleDotsIcon,
  CubeIcon,
  PaperPlaneTiltIcon,
  PlusCircleIcon,
  ReceiptIcon,
  ShieldCheckIcon,
  SparkleIcon,
  WalletIcon,
} from '@phosphor-icons/react'
import { JojoCharacter, JojoMiniAvatar } from './JojoCharacter'
import { formatRupiah } from '../utils/financeCycle'
import { BrickButton, BrickCard, BrickChip } from './lego/LegoPrimitives'

interface HomeScreenProps {
  onReplayIntro: () => void
  onShowNotice: (message: string) => void
}

const JOJO_QUIPS = [
  'Yo! Jojo siap nemenin. Tenang, kepingan keuangan kita susun pelan-pelan biar kokoh!',
  'Beanie Neo Gulp udah rapih, kacamata udah ON. Baseplate beranda kelihatan mantap nih!',
  'Eh, jangan cuma dicolek dong. Nanti kalau modul dompet udah nyala, kita atur rapi semua posnya!',
  'Satu brick tiap hari lebih kuat daripada niat doang tapi nggak dipasang. Gas terus!',
]

function formatIndonesianDate(date: Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

/**
 * UI‑only component – all styling stays untouched.
 * Only the Gemini API call and chat handling logic are changed.
 */
export function HomeScreen({ onReplayIntro, onShowNotice }: HomeScreenProps) {
  const [jojoMessage, setJojoMessage] = useState(JOJO_QUIPS[0])
  const [quipIndex, setQuipIndex] = useState(0)
  const [reacting, setReacting] = useState(false)
  const [waving, setWaving] = useState(false)
  const [draftChat, setDraftChat] = useState('')
  const [totalSaldo, setTotalSaldo] = useState(0)

  // Hitung Total Saldo dari localStorage 'fondasiku_wallets'
  useEffect(() => {
    const calculateTotalSaldo = () => {
      if (typeof window === 'undefined' || !window.localStorage) return
      try {
        const raw = window.localStorage.getItem('fondasiku_wallets')
        if (!raw) {
          setTotalSaldo(0)
          return
        }
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) {
          const sum = parsed.reduce((acc, w) => {
            const saldo = Number(w?.saldoAwal ?? 0)
            return acc + (Number.isFinite(saldo) ? saldo : 0)
          }, 0)
          setTotalSaldo(sum)
        }
      } catch {
        setTotalSaldo(0)
      }
    }

    calculateTotalSaldo()

    const handleStorageChange = () => {
      calculateTotalSaldo()
    }
    window.addEventListener('storage', handleStorageChange)
    // Custom event dispatcher from Riwayat
    window.addEventListener('focus', handleStorageChange)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('focus', handleStorageChange)
    }
  }, [])

  // Chat message history
  const [messages, setMessages] = useState<
    Array<{ role: 'user' | 'jojo'; content: string }>
  >([])

  // System prompt defining Jojo personality
  const JOJO_SYSTEM_PROMPT =
    "Kamu adalah Jojo, asisten AI yang ramah, lucu, tengil, namun sangat peduli dengan kondisi keuangan user. Bisa menjawab pertanyaan seputar keuangan, memberi saran hemat, atau sekadar curhat."

  // -------------------------------------------------------------------------
  // Async function to call Gemini API (reads key from localStorage) with fallback
  // -------------------------------------------------------------------------
  async function callGeminiAPI(userPrompt: string): Promise<string> {
    // Retrieve API key from localStorage (set via Profil page)
    const apiKey = localStorage.getItem('fondasiku_gemini_key')?.trim()
    if (!apiKey) {
      return 'Wah, API Key belum dimasukkan nih. Buka halaman Profil dan masukkan API Key Gemini kamu ya biar Jojo bisa ngobrol pintar!'
    }

    // Helper to query a specific Gemini model
    const queryModel = async (model: string) => {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`
      return fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { role: 'system', parts: [{ text: JOJO_SYSTEM_PROMPT }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        }),
      })
    }

    try {
      // 1️⃣ Try the cheap flash model first
      let response = await queryModel('gemini-3.5-flash')
      // 2️⃣ If the flash model is not available (404), fall back to the regular model
      if (response.status === 404) {
        response = await queryModel('gemini-pro')
      }
      const data = await response.json()
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text
      if (reply) return reply.trim()
      return 'Maaf, saya tidak menemukan jawaban yang tepat.'
    } catch (e) {
      console.error('Gemini API error:', e)
      return 'Maaf, terjadi kesalahan saat menghubungi layanan AI. Saya tetap ada untuk membantu!'
    }
  }


  const todayLabel = formatIndonesianDate(new Date())

  const triggerJojoReaction = (customMessage?: string) => {
    const nextIndex = (quipIndex + 1) % JOJO_QUIPS.length
    setQuipIndex(nextIndex)
    setJojoMessage(customMessage ?? JOJO_QUIPS[nextIndex])
    setReacting(true)
    setWaving(true)
    window.setTimeout(() => setReacting(false), 440)
    window.setTimeout(() => setWaving(false), 1100)
  }

  // ---------------------------------------------------------------
  // 📧 handleChatSubmit – updated per your request
  // ---------------------------------------------------------------
  const handleChatSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = draftChat.trim()

    // Empty → friendly quip
    if (!trimmed) {
      triggerJojoReaction('Ketik sesuatu dulu dong, masa ngajak ngobrol angin?')
      return
    }

    // 1️⃣ Add user message
    setMessages((prev) => [...prev, { role: 'user', content: trimmed }])
    // 2️⃣ Clear the text field
    setDraftChat('')
    // 3️⃣ Show loading state on Jojo
    setJojoMessage('Jojo sedang berpikir...')

    // 4️⃣ Call Gemini and handle the reply
    callGeminiAPI(trimmed)
      .then((reply) => {
        // Append Jojo’s answer and update bubble
        setMessages((prev) => [...prev, { role: 'jojo', content: reply }])
        setJojoMessage(reply)
      })
      .catch((e) => {
        const fallback = 'Maaf, terjadi kesalahan saat menghubungi layanan AI.'
        setMessages((prev) => [...prev, { role: 'jojo', content: fallback }])
        setJojoMessage(fallback)
        console.error(e)
      })
  }

  return (
    <>
      {/* Chat messages */}
      <div className="space-y-2 mb-3 max-h-48 overflow-y-auto">
        {messages.map((msg, idx) => (
          <div key={idx} className={msg.role === 'jojo' ? 'text-left' : 'text-right'}>
            <BrickCard tone={msg.role === 'jojo' ? 'surface' : 'blue'} studs={1} className="p-2 text-[13px]">
              <p className="text-[var(--text-strong)]">{msg.content}</p>
            </BrickCard>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        {/* ================================================================
            1. HEADER IDENTITAS USER + AVATAR JOJO-STYLE
            ================================================================ */}
        <header className="flex items-center justify-between gap-3 pt-1">
          <div className="flex min-w-0 items-center gap-3">
            <div className="shrink-0 rounded-full shadow-[var(--shadow-brick)]">
              <JojoMiniAvatar className="h-11 w-11" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-semibold text-[var(--text-muted)]">{todayLabel}</p>
              <h1 className="truncate text-[20px] font-extrabold tracking-[-0.02em] text-[var(--text-strong)]">FONDASIKU</h1>
            </div>
          </div>

          <button
            type="button"
            onClick={onReplayIntro}
            title="Putar ulang animasi loading LEGO"
            className="lego-snap inline-flex shrink-0 items-center gap-1.5 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[12px] font-bold text-[var(--text-strong)] shadow-[0_2px_0_rgba(0,0,0,0.08)] cursor-pointer"
          >
            <ArrowsClockwiseIcon weight="fill" size={16} className="text-[var(--brick-red)]" />
            <span>Intro</span>
          </button>
        </header>

        {/* ================================================================
            2. KARTU SALDO UTAMA (KERANGKA VISUAL LEGO FINTECH)
            ================================================================ */}
        <BrickCard tone="blue" studs={4} className="p-4 pt-2.5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-white/95">
                <ShieldCheckIcon weight="fill" size={14} className="text-[var(--brick-yellow)]" />
                KERANGKA BERANDA
              </span>
              <p className="mt-2.5 text-[12px] font-semibold text-white/80">Total Saldo</p>
              <p className="tabular-nums mt-0.5 text-[28px] font-extrabold leading-tight tracking-[-0.02em] text-white">{formatRupiah(totalSaldo)}</p>
            </div>

            <div className="rounded-[12px] border border-white/15 bg-white/10 px-2.5 py-1.5 text-right">
              <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-white/75">Status</p>
              <p className="text-[12px] font-bold text-[var(--brick-yellow)]">UI Siap</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <BrickButton
              variant="primary"
              onClick={() => onShowNotice('Modul pencatatan akan dibuat pada tahap fitur keuangan.')}
              className="w-full py-2 text-[13px]"
            >
              <PlusCircleIcon weight="fill" size={18} />
              <span>Catat</span>
            </BrickButton>

            <BrickButton
              variant="yellow"
              onClick={() => onShowNotice('Modul dompet akan dibuat pada tahap fitur keuangan.')}
              className="w-full py-2 text-[13px]"
            >
              <WalletIcon weight="fill" size={18} />
              <span>Dompet</span>
            </BrickButton>
          </div>
        </BrickCard>

        {/* ================================================================
            3. Jojo character + speech bubble
            ================================================================ */}
        <BrickCard tone="surface" studs={3} className="p-4 pt-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-[8px] bg-[var(--brick-yellow)] text-[var(--text-strong)]">
                <SparkleIcon weight="fill" size={15} />
              </span>
              <div>
                <h2 className="text-[15px] font-extrabold leading-tight text-[var(--text-strong)]">Jojo</h2>
                <p className="text-[11px] font-semibold text-[var(--text-muted)]">Asisten Modular Beranda</p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-bold text-[var(--brick-green)]">
              <span className="h-2 w-2 rounded-full bg-[var(--brick-green)]" />
              Aktif
            </span>
          </div>

          {/* Jojo mini‑figure + bubble */}
          <div className="mt-3 rounded-[14px] border border-[var(--border)] bg-[var(--surface-2)] p-3">
            <div className="flex items-center gap-2.5">
              {/* Mini‑figure */}
              <div className="shrink-0">
                <JojoCharacter reacting={reacting} waving={waving} onTap={() => triggerJojoReaction()} />
              </div>

              {/* Dialog bubble */}
              <div className="min-w-0 flex-1">
                <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[0_2px_0_rgba(0,0,0,0.06)]">
                  <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-[var(--brick-blue)]">
                    <ChatCircleDotsIcon weight="fill" size={14} />
                    <span>Jojo bilang:</span>
                  </div>
                  <p className="text-[13px] font-medium leading-[1.45] text-[var(--text-strong)]">{jojoMessage}</p>
                </div>
                <p className="mt-1.5 pl-1 text-[11px] font-medium text-[var(--text-muted)]">
                  Tap Jojo untuk lihat reaksinya
                </p>
              </div>
            </div>
          </div>

          {/* Quick‑reaction chips */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            <BrickChip onClick={() => triggerJojoReaction('Halo Bos! Baseplate beranda udah mulus, tinggal isi brick keuangan nanti.')}>Sapa Jojo</BrickChip>
            <BrickChip onClick={() => triggerJojoReaction('Cek gaya dulu: beanie Neo Gulp, dada ACW, sepatu merah. Siap tempur!')}>Cek Gaya</BrickChip>
            <BrickChip onClick={() => triggerJojoReaction('Mantap! Desain LEGO udah nge‑snap rapi di 360px tanpa berantakan.')}>Tes Snap</BrickChip>
          </div>

          {/* -----------------------------------------------------------------
              Chat input (preview – tanpa Gemini UI)
           ----------------------------------------------------------------- */}
          <form onSubmit={handleChatSubmit} className="mt-3 flex items-center gap-2">
            <input
              type="text"
              value={draftChat}
              onChange={(e) => setDraftChat(e.target.value)}
              placeholder="Ngobrol sama Jojo (preview UI)..."
              aria-label="Ngobrol sama Jojo"
              className="min-w-0 flex-1 rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2.5 text-[14px] font-medium text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:border-[var(--brick-blue)] focus:bg-[var(--surface)] focus:outline-none"
            />
            <BrickButton
              type="submit"
              variant="secondary"
              className="shrink-0 px-3.5 py-2.5"
              aria-label="Kirim pesan ke Jojo"
            >
              <PaperPlaneTiltIcon weight="fill" size={18} />
            </BrickButton>
          </form>
        </BrickCard>

        {/* -----------------------------------------------------------------
            Placeholder for next modules
         ----------------------------------------------------------------- */}
        <section aria-label="Ringkasan kerangka modul">
          <div className="mb-2 flex items-center justify-between px-0.5">
            <h2 className="text-[14px] font-extrabold text-[var(--text-strong)]">Blok Modul Berikutnya</h2>
            <span className="text-[11px] font-semibold text-[var(--text-muted)]">Preview Tata Letak</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <BrickCard tone="surface" studs={2} className="p-3.5 pt-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-[var(--brick-red)]/12 text-[var(--brick-red)]">
                  <ReceiptIcon weight="fill" size={18} />
                </span>
                <span className="text-[12px] font-bold text-[var(--text-strong)]">Kewajiban</span>
              </div>
              <p className="tabular-nums mt-2.5 text-[18px] font-extrabold text-[var(--text-strong)]">Rp0</p>
              <p className="mt-0.5 text-[11px] font-medium text-[var(--text-muted)]">Cicilan &amp; tabungan menyusul</p>
            </BrickCard>

            <BrickCard tone="surface" studs={2} className="p-3.5 pt-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-[var(--brick-green)]/12 text-[var(--brick-green)]">
                  <CubeIcon weight="fill" size={18} />
                </span>
                <span className="text-[12px] font-bold text-[var(--text-strong)]">Alokasi</span>
              </div>
              <p className="tabular-nums mt-2.5 text-[18px] font-extrabold text-[var(--text-strong)]">0 Pos</p>
              <p className="mt-0.5 text-[11px] font-medium text-[var(--text-muted)]">Siap dirakit di fase 2</p>
            </BrickCard>
          </div>
        </section>
      </div>
    </>
  )
}
