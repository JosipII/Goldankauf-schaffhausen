/**
 * Auswählbare Feinheiten im Altgoldrechner (Tausendstel).
 */
export const FINENESS_OPTIONS = [333, 375, 585, 750, 875, 900, 916, 986, 995, 999] as const

/**
 * Wert einer einzelnen Position.
 *
 * Basis ist immer der unter /admin manuell gesetzte Ankaufspreis pro Gramm
 * Feingold — derselbe Wert, aus dem auch die Karat-Tabelle berechnet wird.
 * Es gibt bewusst keinen Fallback-Preis im Code: ist kein Preis gesetzt,
 * wird nichts gerechnet.
 *
 *     Preis = Preis pro Gramm Feingold × (Feinheit / 1000) × Gewicht in Gramm
 */
export function positionValue(
  pricePerGram: number | null,
  fineness: number,
  grams: number,
): number {
  if (pricePerGram === null || !Number.isFinite(pricePerGram) || pricePerGram <= 0) return 0
  if (!fineness || !Number.isFinite(grams) || grams <= 0) return 0
  return pricePerGram * (fineness / 1000) * grams
}
