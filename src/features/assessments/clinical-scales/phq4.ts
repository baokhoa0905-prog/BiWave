import type { AssessmentRecord, ClinicalRiskLevel } from "@/types";

export const PHQ4_ID = "phq4-vi-academic";
export const PHQ4_VERSION = "2.0.0-kroenke2009";
export const PHQ4_RECALL_DAYS = 14;
export const PHQ4_CITATION =
  "Kroenke K, Spitzer RL, Williams JB, Löwe B. An ultra-brief screening scale for anxiety and depression: the PHQ-4. Psychosomatics. 2009;50(6):613-621. doi:10.1016/S0033-3182(09)70864-3.";
export const PHQ4_SOURCE_URL = "https://doi.org/10.1016/S0033-3182(09)70864-3";

export type Phq4Value = 0 | 1 | 2 | 3;

export const PHQ4_OPTIONS: { value: Phq4Value; label: string; detail: string }[] = [
  { value: 0, label: "Không lần nào", detail: "0 điểm" },
  { value: 1, label: "Vài ngày", detail: "1 điểm" },
  { value: 2, label: "Hơn nửa số ngày", detail: "2 điểm" },
  { value: 3, label: "Gần như mỗi ngày", detail: "3 điểm" },
];

export interface Phq4Item {
  id: "phq4_1" | "phq4_2" | "phq4_3" | "phq4_4";
  subscale: "GAD-2" | "PHQ-2";
  prompt: string;
  description: string;
}

export const PHQ4_ITEMS: Phq4Item[] = [
  {
    id: "phq4_1",
    subscale: "GAD-2",
    prompt: "Cảm thấy bồn chồn, lo lắng hoặc căng thẳng tột độ",
    description: "Thuộc tiểu thang đo Lo âu (GAD-2). Đánh giá tần suất xuất hiện trong 2 tuần vừa qua.",
  },
  {
    id: "phq4_2",
    subscale: "GAD-2",
    prompt: "Không thể ngừng lo lắng hoặc không kiểm soát được sự lo lắng",
    description: "Thuộc tiểu thang đo Lo âu (GAD-2). Cảm giác dòng suy nghĩ lo âu cứ lặp đi lặp lại khó dừng lại.",
  },
  {
    id: "phq4_3",
    subscale: "PHQ-2",
    prompt: "Ít hứng thú hoặc ít cảm thấy vui thích khi làm các công việc thường ngày",
    description: "Thuộc tiểu thang đo Trầm cảm (PHQ-2). Giảm động lực hoặc mất cảm giác thích thú (anhedonia).",
  },
  {
    id: "phq4_4",
    subscale: "PHQ-2",
    prompt: "Cảm thấy buồn bã, chán nản hoặc tuyệt vọng",
    description: "Thuộc tiểu thang đo Trầm cảm (PHQ-2). Khí sắc trầm kéo dài trong 2 tuần vừa qua.",
  },
];

export type Phq4Responses = Partial<Record<Phq4Item["id"], Phq4Value>>;

export interface Phq4ScoreResult {
  answered: number;
  total: number;
  isComplete: boolean;
  gad2Score: number | null;
  phq2Score: number | null;
  totalScore: number | null;
  anxietyPositiveScreen: boolean;
  depressionPositiveScreen: boolean;
  clinicalBand: string | null;
  clinicalRiskLevel: ClinicalRiskLevel;
  interpretation: string;
}

export function scorePhq4(responses: Phq4Responses): Phq4ScoreResult {
  const valid = (v: unknown): v is Phq4Value =>
    typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 3;

  const answered = PHQ4_ITEMS.filter((i) => valid(responses[i.id])).length;
  const gad2Score =
    valid(responses.phq4_1) && valid(responses.phq4_2)
      ? responses.phq4_1 + responses.phq4_2
      : null;
  const phq2Score =
    valid(responses.phq4_3) && valid(responses.phq4_4)
      ? responses.phq4_3 + responses.phq4_4
      : null;

  if (gad2Score === null || phq2Score === null) {
    return {
      answered,
      total: 4,
      isComplete: false,
      gad2Score,
      phq2Score,
      totalScore: null,
      anxietyPositiveScreen: false,
      depressionPositiveScreen: false,
      clinicalBand: null,
      clinicalRiskLevel: "neutral",
      interpretation: "Hoàn thành đủ 4 mục PHQ-4 (2 tuần vừa qua) để tính điểm tổng và 2 tiểu thang GAD-2 / PHQ-2.",
    };
  }

  const totalScore = gad2Score + phq2Score;
  const anxietyPositiveScreen = gad2Score >= 3;
  const depressionPositiveScreen = phq2Score >= 3;

  let clinicalBand: string;
  let clinicalRiskLevel: ClinicalRiskLevel;
  let interpretation: string;

  if (totalScore <= 2) {
    clinicalBand = "Bình thường (0–2)";
    clinicalRiskLevel = "low";
    interpretation = "Mức độ căng thẳng tâm lý (lo âu / khí sắc trầm) trong giới hạn bình thường theo sàng lọc PHQ-4.";
  } else if (totalScore <= 5) {
    clinicalBand = "Mức độ nhẹ (3–5)";
    clinicalRiskLevel = "moderate";
    interpretation = "Có dấu hiệu căng thẳng tâm lý mức độ nhẹ. Lưu ý mối liên hệ hai chiều giữa lo âu/tâm trạng và chất lượng giấc ngủ.";
  } else if (totalScore <= 8) {
    clinicalBand = "Mức độ trung bình (6–8)";
    clinicalRiskLevel = "high";
    interpretation = "Sàng lọc ghi nhận gánh nặng lo âu/trầm cảm mức độ trung bình. Khuyến nghị trao đổi với chuyên gia tâm lý hoặc bác sĩ để đánh giá toàn diện hơn (ví dụ GAD-7/PHQ-9).";
  } else {
    clinicalBand = "Mức độ nặng (9–12)";
    clinicalRiskLevel = "severe";
    interpretation = "Sàng lọc ghi nhận mức độ căng thẳng tâm lý cao (9–12). Hãy chia sẻ sớm với chuyên gia y tế, bác sĩ hoặc người thân đáng tin cậy để nhận hỗ trợ kịp thời.";
  }

  return {
    answered,
    total: 4,
    isComplete: true,
    gad2Score,
    phq2Score,
    totalScore,
    anxietyPositiveScreen,
    depressionPositiveScreen,
    clinicalBand,
    clinicalRiskLevel,
    interpretation,
  };
}

export function downloadPhq4Csv(records: AssessmentRecord[]): void {
  const filtered = records.filter((r) => r.instrumentId === PHQ4_ID);
  const headers = ["record_id", "completed_at", "phq4_1", "phq4_2", "phq4_3", "phq4_4", "gad2", "phq2", "phq4_total", "clinical_band"];
  const rows = filtered.map((rec) =>
    [
      rec.id,
      rec.completedAt,
      rec.responses.phq4_1 ?? "",
      rec.responses.phq4_2 ?? "",
      rec.responses.phq4_3 ?? "",
      rec.responses.phq4_4 ?? "",
      rec.scoreBreakdown?.gad2 ?? "",
      rec.scoreBreakdown?.phq2 ?? "",
      rec.score ?? "",
      rec.clinicalBand ?? "",
    ]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(","),
  );
  const blob = new Blob(["\uFEFF" + [headers.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `biwave-phq4-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
