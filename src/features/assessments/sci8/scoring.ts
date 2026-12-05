import { SCI8_ITEMS, type Sci8Responses } from "./items";

export interface Sci8ScoreResult {
  answeredItems: number;
  totalItems: number;
  isComplete: boolean;
  rawScore: number | null;
  minimumRawScore: 0;
  maximumRawScore: 32;
  direction: "higher_is_more_favourable";
  note: string;
}

/**
 * Reproduces the original SCI-8 numeric direction (4 more favourable, 0 less
 * favourable), but deliberately does not apply the original clinical cut-off
 * to BiWave's unvalidated Vietnamese working translation.
 */
export function scoreSci8(responses: Sci8Responses): Sci8ScoreResult {
  const itemIds = new Set(SCI8_ITEMS.map((item) => item.id));

  for (const [itemId, value] of Object.entries(responses)) {
    if (value === undefined) continue;
    if (!itemIds.has(itemId)) {
      throw new Error(`Unknown SCI-8 item: ${itemId}`);
    }
    if (!Number.isInteger(value) || value < 0 || value > 4) {
      throw new Error(`Invalid SCI-8 response for ${itemId}; expected integer 0..4.`);
    }
  }

  const answeredItems = SCI8_ITEMS.filter((item) =>
    Number.isInteger(responses[item.id]),
  ).length;
  const isComplete = answeredItems === SCI8_ITEMS.length;
  const rawScore = isComplete
    ? SCI8_ITEMS.reduce((sum, item) => sum + (responses[item.id] as number), 0)
    : null;

  return {
    answeredItems,
    totalItems: SCI8_ITEMS.length,
    isComplete,
    rawScore,
    minimumRawScore: 0,
    maximumRawScore: 32,
    direction: "higher_is_more_favourable",
    note:
      "Đây là điểm thô của bản dịch làm việc tiếng Việt SCI-8 do BiWave thực hiện. Bản dịch chưa được kiểm định ngôn ngữ/tâm trắc học tại Việt Nam; không áp dụng ngưỡng sàng lọc hoặc diễn giải chẩn đoán của bản gốc.",
  };
}
