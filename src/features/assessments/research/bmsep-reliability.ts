import { BMSEP_ITEMS, type BmsepDomainId } from "../monthly-profile/items";
import { calculateCronbachAlpha, type AlphaResult } from "./cronbach-alpha";

export interface BmsepResearchRow {
  [itemId: string]: number | null | undefined;
}

/**
 * Calculates preliminary alpha separately for the three prespecified
 * content domains. A total 12-item alpha is deliberately not computed here:
 * a higher-order/general factor must first be justified empirically.
 */
export function calculateBmsepDomainReliability(
  rows: BmsepResearchRow[],
): Record<BmsepDomainId, AlphaResult> {
  const domains: BmsepDomainId[] = [
    "sleep_initiation_continuity",
    "perceived_restoration",
    "daytime_function",
  ];

  return Object.fromEntries(
    domains.map((domainId) => {
      const itemIds = BMSEP_ITEMS.filter((item) => item.domain === domainId).map(
        (item) => item.id,
      );
      return [domainId, calculateCronbachAlpha(rows, itemIds)];
    }),
  ) as Record<BmsepDomainId, AlphaResult>;
}
