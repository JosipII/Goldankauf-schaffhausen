'use client'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLang } from '@/lib/lang-context'
import styles from './FinenessInfo.module.css'

/** Gängige Goldstempel und ihr Karat-Äquivalent. */
const STAMPS = [
  { fineness: 333, karat: 8 },
  { fineness: 375, karat: 9 },
  { fineness: 585, karat: 14 },
  { fineness: 750, karat: 18 },
  { fineness: 916, karat: 22 },
  { fineness: 999, karat: 24 },
] as const

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

export default function FinenessInfo() {
  const { t } = useLang()
  const titleId = useId()
  const [open, setOpen] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const [moreBelow, setMoreBelow] = useState(false)

  const close = useCallback(() => {
    setOpen(false)
    triggerRef.current?.focus()
  }, [])

  // Escape schliesst, Tab bleibt im Dialog gefangen.
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); close(); return }
      if (e.key !== 'Tab') return
      const items = dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE)
      if (!items || items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, close])

  // Seite hinter dem Dialog nicht mitscrollen lassen — ohne Layout-Sprung.
  useEffect(() => {
    if (!open) return
    const { body, documentElement } = document
    const gap = window.innerWidth - documentElement.clientWidth
    const prevOverflow = body.style.overflow
    const prevPadding = body.style.paddingRight
    body.style.overflow = 'hidden'
    if (gap > 0) body.style.paddingRight = `${gap}px`
    return () => { body.style.overflow = prevOverflow; body.style.paddingRight = prevPadding }
  }, [open])

  useEffect(() => {
    if (open) dialogRef.current?.focus()
  }, [open])

  // Verlaufskante nur zeigen, solange unterhalb noch Inhalt liegt.
  useEffect(() => {
    if (!open) return
    const el = scrollRef.current
    if (!el) return
    const sync = () => setMoreBelow(el.scrollHeight - el.scrollTop - el.clientHeight > 8)
    sync()
    el.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    return () => { el.removeEventListener('scroll', sync); window.removeEventListener('resize', sync) }
  }, [open])

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={styles.dot}
        aria-label={t.calcInfoAria}
        aria-haspopup="dialog"
        title={t.calcInfoAria}
        onClick={() => setOpen(true)}
      >
        i
      </button>

      {open && createPortal(
        <div className={styles.overlay} onMouseDown={e => { if (e.target === e.currentTarget) close() }}>
          <div
            ref={dialogRef}
            className={styles.dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
          >
            <button type="button" className={styles.close} aria-label={t.calcInfoClose} onClick={close}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>

            <div className={styles.scroll} ref={scrollRef}>
              <h3 id={titleId} className={styles.title}>{t.calcInfoTitle}</h3>
              <p className={styles.body}>{t.calcInfoP1}</p>

              <Hallmark />

              <p className={styles.body}>{t.calcInfoP2}</p>

              <div className={styles.stampsLabel}>{t.calcInfoStamps}</div>
              <ul className={styles.stamps}>
                {STAMPS.map(({ fineness, karat }) => (
                  <li key={fineness} className={styles.stamp}>
                    <span className={styles.stampNum}>{fineness}</span>
                    <span className={styles.stampKarat}>
                      {fineness === 999 ? `${t.calcInfoFine} · ` : ''}{karat} {t.calcInfoKarat}
                    </span>
                  </li>
                ))}
              </ul>

              <p className={styles.hint}>{t.calcInfoHint}</p>
            </div>

            <div className={`${styles.footer} ${moreBelow ? styles.footerFade : ''}`}>
              <button type="button" className={styles.back} onClick={close}>{t.calcInfoBack}</button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}

/** Ring mit vergrössertem 750er-Stempel auf der Innenseite. */
function Hallmark() {
  return (
    <svg className={styles.figure} viewBox="0 0 320 110" role="img" aria-hidden="true" focusable="false">
      {/* Ringband */}
      <circle cx="62" cy="55" r="34.5" fill="none" stroke="var(--gold-pale)" strokeWidth="15" />
      <circle cx="62" cy="55" r="42" fill="none" stroke="var(--gold)" strokeWidth="1.1" strokeOpacity="0.65" />
      <circle cx="62" cy="55" r="27" fill="none" stroke="var(--gold)" strokeWidth="1.1" strokeOpacity="0.65" />
      {/* Punze auf dem unteren Band */}
      <rect x="47" y="83.5" width="30" height="10" rx="1.5" fill="#fff" stroke="var(--border)" strokeWidth="0.9" />
      <text x="62" y="91" textAnchor="middle" className={styles.figureStampSmall}>750</text>
      {/* Lupenkegel */}
      <g stroke="var(--gold-light)" strokeWidth="1" strokeDasharray="3 3">
        <path d="M80 88 L248 103" />
        <path d="M80 88 L230 12" />
      </g>
      {/* Lupe */}
      <circle cx="252" cy="55" r="48" fill="var(--gold-pale)" stroke="var(--gold)" strokeWidth="1.4" />
      <rect x="210" y="41" width="84" height="28" rx="3" fill="#fff" stroke="var(--border)" strokeWidth="1" />
      <text x="252" y="61" textAnchor="middle" className={styles.figureStamp}>750</text>
    </svg>
  )
}
