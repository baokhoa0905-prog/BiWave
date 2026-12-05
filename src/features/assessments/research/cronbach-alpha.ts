/**
 * Exploratory Cronbach's alpha for complete-case numeric item matrices.
 * For 5-category ordinal items, Pearson-based alpha is only a preliminary
 * statistic; consider ordinal alpha (polychoric correlations) and omega in
 * a prespecified psychometric analysis. Alpha does not prove validity.
 */
export interface AlphaResult {
  alpha: number | null;
  nCompleteCases: number;
  nItems: number;
  excludedIncompleteCases: number;
  note: string;
}

function sampleVariance(values: number[]): number {
  if (values.length < 2) return 0;
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  return values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (values.length - 1);
}

export function calculateCronbachAlpha(
  rows: Array<Record<string, number | null | undefined>>,
  itemIds: string[],
): AlphaResult {
  if (itemIds.length < 2) {
    throw new Error("Cronbach's alpha requires at least two items.");
  }
  if (itemIds.some((id) => !id.trim()) || new Set(itemIds).size !== itemIds.length) {
    throw new Error("Item IDs must be non-empty and unique.");
  }

  // Reject malformed observed values instead of silently treating them as missing.
  // Only null/undefined count as missing responses.
  for (const [rowIndex, row] of rows.entries()) {
    for (const id of itemIds) {
      const value = row[id];
      if (value === null || value === undefined) continue;
      if (!Number.isInteger(value) || value < 0 || value > 4) {
        throw new Error(`Ordinal response ${id} in row ${rowIndex + 1} must be an integer within 0..4.`);
      }
    }
  }

  const completeRows = rows.filter((row) =>
    itemIds.every((id) => row[id] !== null && row[id] !== undefined),
  );

  const n = completeRows.length;
  const note =
    "Alpha Pearson-based is exploratory for ordinal responses; inspect dimensionality, item distributions and assumptions. It is not evidence of validity and should not be used as a stand-alone acceptance criterion.";

  if (n < 2) {
    return {
      alpha: null,
      nCompleteCases: n,
      nItems: itemIds.length,
      excludedIncompleteCases: rows.length - n,
      note: `${note} At least two complete cases are required for a numerical estimate.`,
    };
  }

  const itemColumns = itemIds.map((id) =>
    completeRows.map((row) => row[id] as number),
  );
  const totalScores = completeRows.map((row) =>
    itemIds.reduce((sum, id) => sum + (row[id] as number), 0),
  );
  const totalVariance = sampleVariance(totalScores);
  const itemVarianceSum = itemColumns.reduce(
    (sum, column) => sum + sampleVariance(column),
    0,
  );

  const alpha = totalVariance > 0
    ? (itemIds.length / (itemIds.length - 1)) * (1 - itemVarianceSum / totalVariance)
    : null;

  return {
    alpha: alpha !== null && Number.isFinite(alpha) ? alpha : null,
    nCompleteCases: n,
    nItems: itemIds.length,
    excludedIncompleteCases: rows.length - n,
    note,
  };
}
