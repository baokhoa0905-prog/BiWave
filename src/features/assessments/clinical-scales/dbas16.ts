import type { AssessmentRecord, ClinicalRiskLevel } from "@/types";

export const DBAS16_ID = "dbas16-vi-academic";
export const DBAS16_VERSION = "3.0.0-morin2007";
export const DBAS16_CITATION =
  "Morin CM, Vallières A, Ivers H. Dysfunctional beliefs and attitudes about sleep (DBAS): validation of a brief version (DBAS-16). Sleep. 2007;30(11):1547-1554. doi:10.1093/sleep/30.11.1547.";
export const DBAS16_SOURCE_URL = "https://doi.org/10.1093/sleep/30.11.1547";

export type DbasSubscaleId =
  | "consequences"
  | "worry_helplessness"
  | "expectations"
  | "medication";

export const DBAS_SUBSCALES: Record<
  DbasSubscaleId,
  { label: string; englishLabel: string; description: string }
> = {
  consequences: {
    label: "Hậu quả của mất ngủ",
    englishLabel: "Perceived Consequences of Insomnia",
    description: "Mức độ tin rằng mất ngủ sẽ gây tác hại nặng nề lên sức khỏe, năng lượng và hoạt động ban ngày.",
  },
  worry_helplessness: {
    label: "Lo lắng & Bất lực",
    englishLabel: "Worry / Helplessness about Sleep",
    description: "Cảm giác mất kiểm soát, lo âu trước giấc ngủ và sợ mất ngủ kéo dài.",
  },
  expectations: {
    label: "Kỳ vọng về giấc ngủ",
    englishLabel: "Sleep Expectations",
    description: "Kỳ vọng cứng nhắc về số giờ ngủ cố định mỗi đêm hoặc nhu cầu bù ngủ.",
  },
  medication: {
    label: "Niềm tin về thuốc ngủ",
    englishLabel: "Medication Beliefs",
    description: "Quan niệm cho rằng thuốc ngủ là giải pháp cần thiết hoặc duy nhất để kiểm soát mất ngủ.",
  },
};

export interface DbasItem {
  id:
    | "dbas1"
    | "dbas2"
    | "dbas3"
    | "dbas4"
    | "dbas5"
    | "dbas6"
    | "dbas7"
    | "dbas8"
    | "dbas9"
    | "dbas10"
    | "dbas11"
    | "dbas12"
    | "dbas13"
    | "dbas14"
    | "dbas15"
    | "dbas16";
  number: number;
  subscale: DbasSubscaleId;
  prompt: string;
  description: string;
}

/**
 * Exact 16-item factor mapping following Morin, Vallières, & Ivers (2007), Sleep 30(11):1547–1554:
 * - Consequences: 5, 7, 9, 12, 16
 * - Worry / Helplessness: 3, 4, 8, 10, 11, 14
 * - Sleep Expectations: 1, 2
 * - Medication: 6, 13, 15
 */
export const DBAS16_ITEMS: DbasItem[] = [
  {
    id: "dbas1",
    number: 1,
    subscale: "expectations",
    prompt: "Tôi cần ngủ đủ 8 tiếng mỗi đêm để cảm thấy tỉnh táo và hoạt động tốt vào ban ngày.",
    description: "Đo lường kỳ vọng cứng nhắc về một con số giờ ngủ cố định (0 = Hoàn toàn không đồng ý → 10 = Hoàn toàn đồng ý).",
  },
  {
    id: "dbas2",
    number: 2,
    subscale: "expectations",
    prompt: "Khi không ngủ đủ số giờ cần thiết vào một đêm nào đó, tôi cần phải ngủ bù vào ngày hôm sau bằng cách ngủ trưa hoặc ngủ lâu hơn vào đêm kế tiếp.",
    description: "Phản ánh niềm tin về việc buộc phải 'ngủ bù' ngay lập tức sau một đêm ngủ ít.",
  },
  {
    id: "dbas3",
    number: 3,
    subscale: "worry_helplessness",
    prompt: "Tôi lo lắng rằng mất ngủ mạn tính có thể gây ra những hậu quả nghiêm trọng đối với sức khỏe thể chất của tôi.",
    description: "Mức độ lo âu về tác hại lâu dài của tình trạng khó ngủ đối với cơ thể.",
  },
  {
    id: "dbas4",
    number: 4,
    subscale: "worry_helplessness",
    prompt: "Tôi lo lắng rằng mình có thể mất kiểm soát khả năng tự ngủ của bản thân.",
    description: "Cảm giác bất lực hoặc sợ rằng hệ thống điều hòa giấc ngủ tự nhiên đã hỏng.",
  },
  {
    id: "dbas5",
    number: 5,
    subscale: "consequences",
    prompt: "Sau một đêm ngủ kém, tôi biết rằng nó sẽ cản trở các hoạt động thường ngày của tôi vào hôm sau.",
    description: "Niềm tin mang tính dự báo tiêu cực rằng một đêm ngủ kém chắc chắn làm hỏng ngày hôm sau.",
  },
  {
    id: "dbas6",
    number: 6,
    subscale: "medication",
    prompt: "Để tỉnh táo và hoạt động tốt vào ban ngày, tôi thà dùng thuốc hỗ trợ ngủ còn hơn là chịu một đêm ngủ kém.",
    description: "Đánh giá xu hướng ưu tiên giải pháp dược lý hơn là chịu đựng sự biến thiên tự nhiên của giấc ngủ.",
  },
  {
    id: "dbas7",
    number: 7,
    subscale: "consequences",
    prompt: "Khi cảm thấy cáu gắt, trầm lắng hoặc lo âu vào ban ngày, nguyên nhân chủ yếu là do đêm qua tôi ngủ không ngon.",
    description: "Xu hướng quy kết mọi biến động cảm xúc ban ngày cho chất lượng giấc ngủ đêm trước.",
  },
  {
    id: "dbas8",
    number: 8,
    subscale: "worry_helplessness",
    prompt: "Khi ngủ kém một đêm, tôi biết nó sẽ làm đảo lộn lịch ngủ của tôi trong cả tuần sau đó.",
    description: "Suy nghĩ thảm họa hóa chuỗi domino từ một đêm mất ngủ sang cả tuần.",
  },
  {
    id: "dbas9",
    number: 9,
    subscale: "consequences",
    prompt: "Nếu không có một giấc ngủ trọn vẹn, tôi gần như không thể hoạt động hiệu quả vào ngày hôm sau.",
    description: "Niềm tin cứng nhắc về mối quan hệ tuyệt đối giữa giấc ngủ hoàn hảo và hiệu suất ban ngày.",
  },
  {
    id: "dbas10",
    number: 10,
    subscale: "worry_helplessness",
    prompt: "Tôi không bao giờ có thể dự đoán trước được đêm nay mình sẽ ngủ ngon hay ngủ kém.",
    description: "Cảm giác giấc ngủ hoàn toàn thất thường và nằm ngoài tầm kiểm soát.",
  },
  {
    id: "dbas11",
    number: 11,
    subscale: "worry_helplessness",
    prompt: "Tôi có rất ít khả năng kiểm soát những hậu quả tiêu cực của việc ngủ kém đối với hoạt động hàng ngày.",
    description: "Cảm giác bất lực trong việc ứng phó với sự mệt mỏi ban ngày.",
  },
  {
    id: "dbas12",
    number: 12,
    subscale: "consequences",
    prompt: "Khi cảm thấy mệt mỏi, thiếu năng lượng hoặc hoạt động kém ban ngày, nhìn chung nguyên nhân là do đêm trước tôi không ngủ ngon.",
    description: "Quy kết trạng thái thiếu năng lượng ban ngày gần như hoàn toàn cho giấc ngủ.",
  },
  {
    id: "dbas13",
    number: 13,
    subscale: "medication",
    prompt: "Tôi tin rằng chứng mất ngủ về cơ bản là kết quả của sự mất cân bằng hóa chất trong não.",
    description: "Niềm tin sinh học đơn tuyến (cho rằng mất ngủ chỉ do hóa chất và khó cải thiện bằng hành vi/nhận thức).",
  },
  {
    id: "dbas14",
    number: 14,
    subscale: "worry_helplessness",
    prompt: "Tôi cảm thấy mất ngủ đang phá hủy khả năng tận hưởng cuộc sống của tôi và ngăn cản tôi làm những điều mình muốn.",
    description: "Mức độ cảm nhận mất ngủ chi phối toàn bộ chất lượng cuộc sống.",
  },
  {
    id: "dbas15",
    number: 15,
    subscale: "medication",
    prompt: "Thuốc hỗ trợ ngủ có lẽ là giải pháp duy nhất cho chứng mất ngủ.",
    description: "Niềm tin lệ thuộc vào thuốc thay vì các chiến lược nhận thức – hành vi (CBT-I).",
  },
  {
    id: "dbas16",
    number: 16,
    subscale: "consequences",
    prompt: "Tôi tránh hoặc hủy bỏ các nghĩa vụ/cuộc hẹn (xã hội, gia đình) sau một đêm ngủ kém.",
    description: "Hành vi né tránh an toàn dựa trên niềm tin về hậu quả nặng nề của mất ngủ.",
  },
];

export type Dbas16Responses = Partial<Record<DbasItem["id"], number>>;

export interface DbasSubscaleResult {
  id: DbasSubscaleId;
  label: string;
  englishLabel: string;
  answered: number;
  total: number;
  meanScore: number | null;
}

export interface Dbas16ScoreResult {
  answered: number;
  total: number;
  isComplete: boolean;
  meanScore: number | null;
  subscales: DbasSubscaleResult[];
  clinicalBand: string | null;
  clinicalRiskLevel: ClinicalRiskLevel;
  interpretation: string;
}

export function scoreDbas16(responses: Dbas16Responses): Dbas16ScoreResult {
  const isValid = (v: unknown): v is number =>
    typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 10;

  let answered = 0;
  let totalSum = 0;
  for (const item of DBAS16_ITEMS) {
    const val = responses[item.id];
    if (isValid(val)) {
      answered += 1;
      totalSum += val;
    }
  }

  const subscaleOrder: DbasSubscaleId[] = [
    "consequences",
    "worry_helplessness",
    "expectations",
    "medication",
  ];

  const subscales: DbasSubscaleResult[] = subscaleOrder.map((subId) => {
    const items = DBAS16_ITEMS.filter((i) => i.subscale === subId);
    const vals = items.map((i) => responses[i.id]).filter(isValid);
    const meanScore =
      vals.length === items.length
        ? Number((vals.reduce((a, b) => a + b, 0) / items.length).toFixed(2))
        : null;
    return {
      id: subId,
      label: DBAS_SUBSCALES[subId].label,
      englishLabel: DBAS_SUBSCALES[subId].englishLabel,
      answered: vals.length,
      total: items.length,
      meanScore,
    };
  });

  const isComplete = answered === DBAS16_ITEMS.length;
  if (!isComplete) {
    return {
      answered,
      total: DBAS16_ITEMS.length,
      isComplete: false,
      meanScore: null,
      subscales,
      clinicalBand: null,
      clinicalRiskLevel: "neutral",
      interpretation:
        "Hoàn thành đủ 16 mục DBAS-16 (thang 0–10) để tính điểm trung bình tổng và 4 trục niềm tin gốc theo Morin et al. (2007).",
    };
  }

  const meanScore = Number((totalSum / DBAS16_ITEMS.length).toFixed(2));
  let clinicalBand: string;
  let clinicalRiskLevel: ClinicalRiskLevel;
  let interpretation: string;

  if (meanScore <= 3.8) {
    clinicalBand = `Niềm tin giấc ngủ tương đối linh hoạt (${meanScore}/10)`;
    clinicalRiskLevel = "low";
    interpretation =
      "Điểm trung bình DBAS-16 ≤ 3.8 (ngưỡng tham chiếu Carney et al., 2010) gợi ý mức độ niềm tin sai lệch về giấc ngủ ở ngưỡng thấp.";
  } else if (meanScore <= 6.0) {
    clinicalBand = `Niềm tin chưa có lợi ở mức trung bình (${meanScore}/10)`;
    clinicalRiskLevel = "moderate";
    interpretation =
      "Điểm trung bình DBAS-16 > 3.8 gợi ý sự hiện diện của các niềm tin cứng nhắc hoặc lo âu xoay quanh giấc ngủ. Phù hợp khám phá mô-đun giáo dục Cognitive Reframing Observatory.";
  } else {
    clinicalBand = `Gánh nặng nhận thức về giấc ngủ mức cao (${meanScore}/10)`;
    clinicalRiskLevel = "high";
    interpretation =
      "Điểm trung bình DBAS-16 > 6.0 phản ánh mức độ đồng tình cao với các niềm tin gây căng thẳng về giấc ngủ. Nên kết hợp thực hành tái cấu trúc nhận thức và trao đổi với chuyên gia tâm lý CBT-I.";
  }

  return {
    answered,
    total: DBAS16_ITEMS.length,
    isComplete: true,
    meanScore,
    subscales,
    clinicalBand,
    clinicalRiskLevel,
    interpretation,
  };
}

export function downloadDbas16Csv(records: AssessmentRecord[]): void {
  const filtered = records.filter((r) => r.instrumentId === DBAS16_ID);
  const headers = [
    "record_id",
    "completed_at",
    ...DBAS16_ITEMS.map((i) => i.id),
    "sub_consequences",
    "sub_worry_helplessness",
    "sub_expectations",
    "sub_medication",
    "dbas16_mean",
    "clinical_band",
  ];
  const rows = filtered.map((rec) =>
    [
      rec.id,
      rec.completedAt,
      ...DBAS16_ITEMS.map((i) => rec.responses[i.id] ?? ""),
      rec.scoreBreakdown?.consequences ?? "",
      rec.scoreBreakdown?.worry_helplessness ?? "",
      rec.scoreBreakdown?.expectations ?? "",
      rec.scoreBreakdown?.medication ?? "",
      rec.score ?? "",
      rec.clinicalBand ?? "",
    ]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(","),
  );
  const blob = new Blob(["\uFEFF" + [headers.join(","), ...rows].join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `biwave-dbas16-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
