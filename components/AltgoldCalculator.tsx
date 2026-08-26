'use client'
import { useId, useRef, useState } from 'react'
import { useLang } from '@/lib/lang-context'
import { FINENESS_OPTIONS, positionValue } from '@/lib/altgold-rates'
import FinenessInfo from './FinenessInfo'
import styles from './AltgoldCalculator.module.css'

interface Row {
  id: number
  fineness: string
  grams: string
}

const emptyRow = (id: number): Row => ({ id, fineness: '', grams: '' })

function fmt(val: number): string {
  return val.toLocaleString('de-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

/** Erlaubt nur Ziffern und ein einzelnes Dezimaltrennzeichen (Komma wird zu Punkt). */
function sanitizeGrams(raw: string): string {
  const cleaned = raw.replace(',', '.').replace(/[^\d.]/g, '')
  const [head, ...rest] = cleaned.split('.')
  return rest.length ? `${head}.${rest.join('').slice(0, 2)}` : head
}

interface AltgoldCalculatorProps {
  /** Manuell unter /admin gesetzter Ankaufspreis pro Gramm Feingold. */
  pricePerGram: number | null
}

export default function AltgoldCalculator({ pricePerGram }: AltgoldCalculatorProps) {
  const { t } = useLang()
  const uid = useId()
  // Zähler pro Instanz — module-level wäre auf dem Server über Requests hinweg
  // hochgezählt und würde beim Hydrieren abweichende ids erzeugen.
  const nextId = useRef(2)
  const [rows, setRows] = useState<Row[]>(() => [emptyRow(0), emptyRow(1)])

  const update = (id: number, patch: Partial<Row>) =>
    setRows(rs => rs.map(r => (r.id === id ? { ...r, ...patch } : r)))

  const remove = (id: number) =>
    setRows(rs => (rs.length > 1 ? rs.filter(r => r.id !== id) : rs))

  const hasPrice = pricePerGram !== null && Number.isFinite(pricePerGram) && pricePerGram > 0
  const total = rows.reduce(
    (sum, r) => sum + positionValue(pricePerGram, Number(r.fineness), parseFloat(r.grams)),
    0,
  )

  return (
    <div className={styles.panel}>
      <div className={styles.rows}>
        {rows.map((row, i) => (
          <div className={styles.row} key={row.id}>
            <div className={styles.field}>
              {i === 0 && (
                <div className={styles.fieldLabel}>
                  <label className={styles.fieldLabelText} htmlFor={`${uid}-f-${row.id}`}>
                    <span className={styles.step}>1</span>{t.calcFineness}
                  </label>
                  <FinenessInfo />
                </div>
              )}
              <select
                id={`${uid}-f-${row.id}`}
                aria-label={t.calcFineness}
                className={`${styles.control} ${styles.select} ${row.fineness ? '' : styles.controlEmpty}`}
                value={row.fineness}
                onChange={e => update(row.id, { fineness: e.target.value })}
              >
                <option value="">{t.calcFinenessPh}</option>
                {FINENESS_OPTIONS.map(f => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>

            <div className={styles.field}>
              {i === 0 && (
                <label className={styles.fieldLabel} htmlFor={`${uid}-g-${row.id}`}>
                  <span className={styles.step}>2</span>{t.calcWeight}
                </label>
              )}
              <div className={styles.inputWrap}>
                <input
                  id={`${uid}-g-${row.id}`}
                  aria-label={t.calcWeight}
                  className={`${styles.control} ${styles.input}`}
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="0"
                  value={row.grams}
                  onChange={e => update(row.id, { grams: sanitizeGrams(e.target.value) })}
                />
                <span className={styles.unit}>g</span>
              </div>
            </div>

            <button
              type="button"
              className={styles.remove}
              aria-label={t.calcRemove}
              title={t.calcRemove}
              onClick={() => remove(row.id)}
              disabled={rows.length === 1}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16M10 7V5h4v2M6 7l1 13h10l1-13M10 11v6M14 11v6" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      <button type="button" className={styles.add} onClick={() => setRows(rs => [...rs, emptyRow(nextId.current++)])}>
        <span className={styles.addIcon} aria-hidden="true">+</span>{t.calcAdd}
      </button>

      <div className={styles.totalBox}>
        <div className={styles.totalLabel}>{t.calcEstimate}</div>
        <div className={styles.totalRow}>
          <span className={styles.totalName}>{t.calcTotal}</span>
          <span className={styles.totalValue}>{hasPrice ? `${fmt(total)} CHF` : '—'}</span>
        </div>
        {hasPrice && (
          <div className={styles.basis}>
            {t.calcBasis} · {fmt(pricePerGram)} {t.calcBasisUnit}
          </div>
        )}
        <a className={styles.cta} href="#kontakt">{t.calcCta}</a>
      </div>

      <p className={styles.note}>{t.calcNote}</p>
    </div>
  )
}
