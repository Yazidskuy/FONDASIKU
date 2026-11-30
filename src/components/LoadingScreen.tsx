import { useEffect, useState } from 'react'

interface LoadingScreenProps {
  onComplete: () => void
}

const LOADING_STEPS = [
  'Menyiapkan baseplate...',
  'Menyusun brick fondasi...',
  'Memanggil Jojo ke Beranda...',
]

interface StudBrickProps {
  color: string
  studColor: string
  studCount: number
  className?: string
  label?: string
}

function StudBrick({ color, studColor, studCount, className = '', label }: StudBrickProps) {
  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      {/* Baris stud di atas brick */}
      <div className="flex w-full justify-evenly px-2 -mb-[2px] z-10">
        {Array.from({ length: studCount }).map((_, index) => (
          <div
            key={index}
            style={{ backgroundColor: studColor }}
            className="h-[7px] w-[14px] rounded-t-[4px] border border-b-0 border-black/15 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.45)]"
          />
        ))}
      </div>
      {/* Badan brick mengilap */}
      <div
        style={{ backgroundColor: color }}
        className="lego-gloss relative flex h-[28px] w-full items-center justify-center rounded-[7px] border border-black/15 border-b-[3px] border-b-black/25 shadow-[0_4px_10px_rgba(16,24,40,0.12)]"
      >
        {label && (
          <span className="relative z-10 text-[10px] font-extrabold tracking-[0.14em] text-white/95">
            {label}
          </span>
        )}
      </div>
    </div>
  )
}

/**
 * Loading Screen bertema LEGO: brick modular menyusun diri di atas baseplate ber-stud.
 */
export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [stepIndex, setStepIndex] = useState(0)
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    const step1 = window.setTimeout(() => setStepIndex(1), 650)
    const step2 = window.setTimeout(() => setStepIndex(2), 1350)
    const fadeTimer = window.setTimeout(() => setExiting(true), 2050)
    const doneTimer = window.setTimeout(() => onComplete(), 2380)

    return () => {
      window.clearTimeout(step1)
      window.clearTimeout(step2)
      window.clearTimeout(fadeTimer)
      window.clearTimeout(doneTimer)
    }
  }, [onComplete])

  return (
    <div
      role="status"
      aria-live="polite"
      className={`lego-baseplate-bg fixed inset-0 z-50 flex flex-col items-center justify-center px-6 transition-all duration-300 ${
        exiting ? 'opacity-0 scale-[1.02]' : 'opacity-100 scale-100'
      }`}
    >
      <div className="w-full max-w-[340px] rounded-[20px] border border-[var(--border)] bg-[var(--surface)]/95 p-7 shadow-[var(--shadow-brick)] backdrop-blur-sm">
        {/* Panggung susunan brick LEGO */}
        <div className="mx-auto flex w-[184px] flex-col items-center">
          {/* Lapisan puncak (merah 2-stud) */}
          <div className="animate-brick-drop-4 w-[92px] -mb-[1px] z-30">
            <StudBrick
              color="var(--brick-red)"
              studColor="#DE213E"
              studCount={2}
              label="BUILD"
            />
          </div>

          {/* Lapisan tengah (kuning 3-stud + oranye 1-stud) */}
          <div className="flex w-[152px] items-end gap-[4px] -mb-[1px] z-20">
            <div className="animate-brick-drop-2 flex-1">
              <StudBrick
                color="var(--brick-yellow)"
                studColor="#FFD65C"
                studCount={3}
              />
            </div>
            <div className="animate-brick-drop-3 w-[44px]">
              <StudBrick
                color="var(--brick-orange)"
                studColor="#F58524"
                studCount={1}
              />
            </div>
          </div>

          {/* Lapisan dasar (biru 4-stud + hijau 2-stud) */}
          <div className="flex w-full items-end gap-[4px] z-10">
            <div className="animate-brick-drop-1 flex-[2]">
              <StudBrick
                color="var(--brick-blue)"
                studColor="#1772BD"
                studCount={3}
              />
            </div>
            <div className="animate-brick-drop-2 flex-1">
              <StudBrick
                color="var(--brick-green)"
                studColor="#39923E"
                studCount={2}
              />
            </div>
          </div>

          {/* Baseplate landasan */}
          <div className="mt-[2px] h-[10px] w-[198px] rounded-[6px] border border-[var(--border)] bg-[#DCE3EC] shadow-[inset_0_2px_3px_rgba(255,255,255,0.7),0_2px_0_rgba(0,0,0,0.08)]" />
        </div>

        {/* Brand & Status */}
        <div className="mt-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--brick-red)]" />
            <span className="text-[11px] font-bold tracking-[0.12em] text-[var(--text-muted)]">
              MODULAR FINANCE
            </span>
          </div>

          <h1 className="mt-3 text-[24px] font-extrabold tracking-[-0.03em] text-[var(--text-strong)]">
            FONDASIKU
          </h1>
          <p className="mt-1 text-[13px] font-medium text-[var(--text-muted)]">
            {LOADING_STEPS[stepIndex]}
          </p>
        </div>

        {/* Indikator 4 stud berdenyut */}
        <div className="mt-5 flex items-center justify-center gap-2.5" aria-hidden="true">
          <span className="lego-stud animate-stud-pulse-1 bg-[var(--brick-red)]" />
          <span className="lego-stud animate-stud-pulse-2 bg-[var(--brick-yellow)]" />
          <span className="lego-stud animate-stud-pulse-3 bg-[var(--brick-blue)]" />
          <span className="lego-stud animate-stud-pulse-4 bg-[var(--brick-green)]" />
        </div>

        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={onComplete}
            className="lego-snap rounded-[12px] px-3 py-1 text-[12px] font-semibold text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text-strong)] cursor-pointer"
          >
            Lewati
          </button>
        </div>
      </div>
    </div>
  )
}
