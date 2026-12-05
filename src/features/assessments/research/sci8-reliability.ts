import { SCI8_ITEMS } from "../sci8/items";
import { calculateCronbachAlpha, type AlphaResult } from "./cronbach-alpha";

export type Sci8ResearchRow = Record<string, number | null | undefined>;

/**
 * Exploratory Pearson-based alpha for the eight item scores of the SCI-8
 * Vietnamese working translation. This helper is for a prespecified research
 * analysis only; it must not be run as a clinical feature or used to validate
 * the translation by itself. Ordinal methods and dimensionality checks remain
 * necessary.
 */
export function calculateSci8Reliability(rows: Sci8ResearchRow[]): AlphaResult {
  const itemIds = SCI8_ITEMS.map((item) => item.id);
  const result = calculateCronbachAlpha(rows, itemIds);
  return {
    ...result,
    note:
      `${result.note} SCI-8-VI is a working translation; this statistic is exploratory and does not establish translation validity, screening accuracy or equivalence to the source instrument.`,
  };
}
