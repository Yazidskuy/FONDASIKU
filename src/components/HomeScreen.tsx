import { useState } from 'react'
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
 * Kerangka UI Beranda mobile-first dengan kartu saldo visual dan karakter Jojo terpadu.
 * Catatan: Belum memuat logika fitur keuangan atau API Gemini (sesuai scope awal).
 */
export function HomeScreen({ onReplayIntro, onShowNotice }: HomeScreenProps) {
  const [jojoMessage, setJojoMessage] = useState(JOJO_QUIPS[0])
  const [quipIndex, setQuipIndex] = useState(0)
  const [reacting, setReacting] = useState(false)
  const [waving, setWaving] = useState(false)
  const [draftChat, setDraftChat] = useState('')
  // Chat message history
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'jojo'; content: string }>>([])
  // System prompt defining Jojo personality
  const JOJO_SYSTEM_PROMPT = "Kamu adalah Jojo, asisten AI yang ramah, lucu, tengil, namun sangat peduli dengan kondisi keuangan user. Bisa menjawab pertanyaan seputar keuangan, memberi saran hemat, atau sekadar curhat."

  // Async function to call Gemini API
  async function callGeminiAPI(userPrompt: string): Promise<string> {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim()
    if (!apiKey) {
      return "Maaf, saya tidak dapat terhubung ke server AI sekarang. Tapi tetap semangat mengatur keuangan!"
    }
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { role: 'system', parts: [{ text: JOJO_SYSTEM_PROMPT }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        }),
      })
      const data = await response.json()
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text
      if (reply) return reply.trim()
      return "Maaf, saya tidak menemukan jawaban yang tepat."
    } catch (e) {
      console.error('Gemini API error:', e)
      return "Maaf, terjadi kesalahan saat menghubungi layanan AI. Saya tetap ada untuk membantu!"
    }
  }

  async function processUserMessage(message: string) {
    // Add user message immediately
    setMessages((prev) => [...prev, { role: 'user', content: message }])
    const reply = await callGeminiAPI(message)
    setMessages((prev) => [...prev, { role: 'jojo', content: reply }])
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

  const handleChatSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = draftChat.trim()
    if (!trimmed) {
      triggerJojoReaction('Ketik sesuatu dulu dong, masa ngajak ngobrol angin?')
      return
    }
    triggerJojoReaction(
      `Diterima: "${trimmed}". Fitur obrolan cerdas Jojo belum diaktifkan di tahap kerangka UI ini ya!`,
    </>)
    setDraftChat('')
  }

  return (<>
      {/* Chat messages */}
      <div className="space-y-2 mb-3 max-h-48 overflow-y-auto">
        {messages.map((msg, idx) => (
          <div key={idx} className={msg.role === 'jojo' ? 'text-left' : 'text-right'}>
            <BrickCard
              tone={msg.role === 'jojo' ? 'surface' : 'primary'}
              studs={1}
              className="p-2 text-[13px]"
            >
              <p className="text-[var(--text-strong)]">{msg.content}</p>
            </BrickCard>
          </div>
        </>))}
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
            <p className="truncate text-[12px] font-semibold text-[var(--text-muted)]">
              {todayLabel}
            </p>
            <h1 className="truncate text-[20px] font-extrabold tracking-[-0.02em] text-[var(--text-strong)]">
              FONDASIKU
            </h1>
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
            <p className="mt-2.5 text-[12px] font-semibold text-white/80">
              Total Saldo Preview
            </p>
            <p className="tabular-nums mt-0.5 text-[28px] font-extrabold leading-tight tracking-[-0.02em] text-white">
              Rp0
            </p>
          </div>

          <div className="rounded-[12px] border border-white/15 bg-white/10 px-2.5 py-1.5 text-right">
            <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-white/75">
              Status
            </p>
            <p className="text-[12px] font-bold text-[var(--brick-yellow)]">
              UI Siap
            </p>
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
          3. KARAKTER JOJO TERPADU LANGSUNG DI BERANDA
         ================================================================ */}
      <BrickCard tone="surface" studs={3} className="p-4 pt-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-[8px] bg-[var(--brick-yellow)] text-[var(--text-strong)]">
              <SparkleIcon weight="fill" size={15} />
            </span>
            <div>
              <h2 className="text-[15px] font-extrabold leading-tight text-[var(--text-strong)]">
                Jojo
              </h2>
              <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                Asisten Modular Beranda
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-bold text-[var(--brick-green)]">
            <span className="h-2 w-2 rounded-full bg-[var(--brick-green)]" />
            Aktif
          </span>
        </div>

        {/* Panggung minifigure Jojo + balon ucapan */}
        <div className="mt-3 rounded-[14px] border border-[var(--border)] bg-[var(--surface-2)] p-3">
          <div className="flex items-center gap-2.5">
            {/* Minifigure Jojo */}
            <div className="shrink-0">
              <JojoCharacter
                reacting={reacting}
                waving={waving}
                onTap={() => triggerJojoReaction()}
              />
            </div>

            {/* Balon dialog Jojo */}
            <div className="min-w-0 flex-1">
              <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[0_2px_0_rgba(0,0,0,0.06)]">
                <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-[var(--brick-blue)]">
                  <ChatCircleDotsIcon weight="fill" size={14} />
                  <span>Jojo bilang:</span>
                </div>
                <p className="text-[13px] font-medium leading-[1.45] text-[var(--text-strong)]">
                  {jojoMessage}
                </p>
              </div>
              <p className="mt-1.5 pl-1 text-[11px] font-medium text-[var(--text-muted)]">
                Tap Jojo untuk lihat reaksinya
              </p>
            </div>
          </div>

          {/* Chip reaksi cepat (visual/interaksi lokal saja) */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            <BrickChip
              onClick={() =>
                triggerJojoReaction('Halo Bos! Baseplate beranda udah mulus, tinggal isi brick keuangan nanti.')
              }
            >
              Sapa Jojo
            </BrickChip>
            <BrickChip
              onClick={() =>
                triggerJojoReaction('Cek gaya dulu: beanie Neo Gulp, dada ACW, sepatu merah. Siap tempur!')
              }
            >
              Cek Gaya
            </BrickChip>
            <BrickChip
              onClick={() =>
                triggerJojoReaction('Mantap! Desain LEGO udah nge-snap rapi di 360px tanpa berantakan.')
              }
            >
              Tes Snap
            </BrickChip>
          </div>
        </div>

        {/* Input chat visual placeholder (tanpa Gemini API) */}
        <form onSubmit={handleChatSubmit} className="mt-3 flex items-center gap-2">
          <input
            type="text"
            value={draftChat}
            onChange={(e) => setDraftChat(e.target.value)}
            placeholder="Ngobrol sama Jojo (preview UI)..."
            aria-label="Ngobrol sama Jojo"
            className="min-w-0 flex-1 rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2.5 text-[14px] font-medium text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:border-[var(--brick-blue)] focus:bg-[var(--surface)] focus:outline-none"
          />
          <BrickButton type="submit" variant="secondary" className="shrink-0 px-3.5 py-2.5" aria-label="Kirim pesan ke Jojo">
            <PaperPlaneTiltIcon weight="fill" size={18} />
          </BrickButton>
        </form>
      </BrickCard>

      {/* ================================================================
          4. RINGKASAN MODULAR PLACEHOLDER (VISUAL SAJA)
         ================================================================ */}
      <section aria-label="Ringkasan kerangka modul">
        <div className="mb-2 flex items-center justify-between px-0.5">
          <h2 className="text-[14px] font-extrabold text-[var(--text-strong)]">
            Blok Modul Berikutnya
          </h2>
          <span className="text-[11px] font-semibold text-[var(--text-muted)]">
            Preview Tata Letak
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <BrickCard tone="surface" studs={2} className="p-3.5 pt-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-[var(--brick-red)]/12 text-[var(--brick-red)]">
                <ReceiptIcon weight="fill" size={18} />
              </span>
              <span className="text-[12px] font-bold text-[var(--text-strong)]">
                Kewajiban
              </span>
            </div>
            <p className="tabular-nums mt-2.5 text-[18px] font-extrabold text-[var(--text-strong)]">
              Rp0
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-[var(--text-muted)]">
              Cicilan & tabungan menyusul
            </p>
          </BrickCard>

          <BrickCard tone="surface" studs={2} className="p-3.5 pt-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-[var(--brick-green)]/12 text-[var(--brick-green)]">
                <CubeIcon weight="fill" size={18} />
              </span>
              <span className="text-[12px] font-bold text-[var(--text-strong)]">
                Alokasi
              </span>
            </div>
            <p className="tabular-nums mt-2.5 text-[18px] font-extrabold text-[var(--text-strong)]">
              0 Pos
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-[var(--text-muted)]">
              Siap dirakit di fase 2
            </p>
          </BrickCard>
        </div>
      </section>
    </div>
  </>)
}
