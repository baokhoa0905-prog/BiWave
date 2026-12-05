import {
  BMSEP_DOMAINS,
  BMSEP_ITEMS,
  type BmsepDomainId,
  type BmsepResponses,
} from "./items";

export interface BmsepDomainScore {
  domainId: BmsepDomainId;
  label: string;
  answered: number;
  itemCount: number;
  rawScore: number | null;
  maximumRawScore: number;
}

export interface BmsepScoreResult {
  answeredItems: number;
  totalItems: number;
  isComplete: boolean;
  totalRawScore: number | null;
  maximumTotalRawScore: number;
  domains: BmsepDomainScore[];
  interpretation: string;
}

/**
 * Scores only complete domains. No imputation, clinical cut-off, diagnostic
 * category, percentile or treatment recommendation is generated.
 * Higher raw values mean more frequently self-reported difficulties.
 */
export function scoreBmsep(responses: BmsepResponses): BmsepScoreResult {
  for (const [itemId, value] of Object.entries(responses)) {
    if (value === undefined) continue;
    if (!BMSEP_ITEMS.some((item) => item.id === itemId)) {
      throw new Error(`Unknown BMSEP item: ${itemId}`);
    }
    if (!Number.isInteger(value) || value < 0 || value > 4) {
      throw new Error(`Invalid response for ${itemId}; expected integer 0..4.`);
    }
  }

  const answeredItems = BMSEP_ITEMS.filter(
    (item) => Number.isInteger(responses[item.id]),
  ).length;

  const domains = (Object.keys(BMSEP_DOMAINS) as BmsepDomainId[]).map(
    (domainId): BmsepDomainScore => {
      const items = BMSEP_ITEMS.filter((item) => item.domain === domainId);
      const answered = items.filter((item) => Number.isInteger(responses[item.id]));
      const complete = answered.length === items.length;
      return {
        domainId,
        label: BMSEP_DOMAINS[domainId].label,
        answered: answered.length,
        itemCount: items.length,
        rawScore: complete
          ? items.reduce((sum, item) => sum + (responses[item.id] as number), 0)
          : null,
        maximumRawScore: items.length * 4,
      };
    },
  );

  const isComplete = answeredItems === BMSEP_ITEMS.length;
  const totalRawScore = isComplete
    ? BMSEP_ITEMS.reduce((sum, item) => sum + (responses[item.id] as number), 0)
    : null;

  return {
    answeredItems,
    totalItems: BMSEP_ITEMS.length,
    isComplete,
    totalRawScore,
    maximumTotalRawScore: BMSEP_ITEMS.length * 4,
    domains,
    interpretation:
      "BMSEP-12 là bộ câu hỏi thử nghiệm do BiWave phát triển, chưa được kiểm định tâm trắc học. Điểm thô chỉ mô tả tần suất tự báo cáo; không có ngưỡng phân loại, không dùng để chẩn đoán hoặc quyết định điều trị.",
  };
}
