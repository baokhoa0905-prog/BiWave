/**
 * Research-only descriptive item analysis for ordered-category instruments.
 * These outputs support pre-specified psychometric review; they are not
 * clinical interpretations and do not establish validity.
 */

export interface OrdinalItemAnalysisOptions {
  minValue?: number;
  maxValue?: number;
}

export interface OrdinalItemDescriptive {
  itemId: string;
  nAnswered: number;
  nMissing: number;
  mean: number | null;
  sampleStandardDeviation: number | null;
  categoryCounts: Record<number, number>;
}

export interface CorrectedItemRestCorrelation {
  itemId: string;
  nCompleteCases: number;
  correlation: number | null;
}

function validateIds(itemIds: string[]): void {
  if (itemIds.length < 2) {
    throw new Error("Item analysis requires at least two item IDs.");
  }
  if (itemIds.some((id) => !id.trim()) || new Set(itemIds).size !== itemIds.length) {
    throw new Error("Item IDs must be non-empty and unique.");
  }
}

function resolveRange(options: OrdinalItemAnalysisOptions) {
  const minValue = options.minValue ?? 0;
  const maxValue = options.maxValue ?? 4;
  if (!Number.isInteger(minValue) || !Number.isInteger(maxValue) || minValue >= maxValue) {
    throw new Error("Ordinal score range must use integer minValue < maxValue.");
  }
  return { minValue, maxValue };
}

function validateObservedValues(
  rows: Array<Record<string, number | null | undefined>>,
  itemIds: string[],
  minValue: number,
  maxValue: number,
): void {
  for (const [rowIndex, row] of rows.entries()) {
    for (const itemId of itemIds) {
      const value = row[itemId];
      if (value === null || value === undefined) continue;
      if (!Number.isInteger(value) || value < minValue || value > maxValue) {
        throw new Error(
          `Ordinal response ${itemId} in row ${rowIndex + 1} must be an integer within ${minValue}..${maxValue}.`,
        );
      }
    }
  }
}

function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function sampleStandardDeviation(values: number[]): number | null {
  if (values.length < 2) return null;
  const average = mean(values)!;
  const variance = values.reduce((sum, value) => sum + (value - average) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance);
}

function pearsonCorrelation(x: number[], y: number[]): number | null {
  if (x.length !== y.length || x.length < 3) return null;
  const meanX = mean(x)!;
  const meanY = mean(y)!;
  const centeredX = x.map((value) => value - meanX);
  const centeredY = y.map((value) => value - meanY);
  const sumSquaresX = centeredX.reduce((sum, value) => sum + value * value, 0);
  const sumSquaresY = centeredY.reduce((sum, value) => sum + value * value, 0);
  if (sumSquaresX === 0 || sumSquaresY === 0) return null;
  const covarianceNumerator = centeredX.reduce(
    (sum, value, index) => sum + value * centeredY[index],
    0,
  );
  return covarianceNumerator / Math.sqrt(sumSquaresX * sumSquaresY);
}

/** Summarize category use, missingness, mean and sample SD for each item. */
export function summarizeOrdinalItems(
  rows: Array<Record<string, number | null | undefined>>,
  itemIds: string[],
  options: OrdinalItemAnalysisOptions = {},
): OrdinalItemDescriptive[] {
  validateIds(itemIds);
  const { minValue, maxValue } = resolveRange(options);
  validateObservedValues(rows, itemIds, minValue, maxValue);

  return itemIds.map((itemId) => {
    const observed = rows
      .map((row) => row[itemId])
      .filter((value): value is number => value !== null && value !== undefined);
    const categoryCounts: Record<number, number> = {};
    for (let category = minValue; category <= maxValue; category += 1) {
      categoryCounts[category] = observed.filter((value) => value === category).length;
    }
    return {
      itemId,
      nAnswered: observed.length,
      nMissing: rows.length - observed.length,
      mean: mean(observed),
      sampleStandardDeviation: sampleStandardDeviation(observed),
      categoryCounts,
    };
  });
}

/**
 * Pearson corrected item-rest correlations using listwise-complete cases.
 * Ordinal categories make these exploratory diagnostics; use methods such as
 * polychoric correlations/ordinal reliability where justified by the protocol.
 */
export function calculateCorrectedItemRestCorrelations(
  rows: Array<Record<string, number | null | undefined>>,
  itemIds: string[],
  options: OrdinalItemAnalysisOptions = {},
): CorrectedItemRestCorrelation[] {
  validateIds(itemIds);
  const { minValue, maxValue } = resolveRange(options);
  validateObservedValues(rows, itemIds, minValue, maxValue);
  const completeRows = rows.filter((row) =>
    itemIds.every((itemId) => row[itemId] !== null && row[itemId] !== undefined),
  );

  return itemIds.map((itemId) => {
    const itemValues = completeRows.map((row) => row[itemId] as number);
    const restValues = completeRows.map((row) =>
      itemIds.reduce((sum, otherId) => sum + (otherId === itemId ? 0 : (row[otherId] as number)), 0),
    );
    return {
      itemId,
      nCompleteCases: completeRows.length,
      correlation: pearsonCorrelation(itemValues, restValues),
    };
  });
}
