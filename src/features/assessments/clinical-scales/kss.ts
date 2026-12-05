import type { AssessmentRecord, ClinicalRiskLevel } from "@/types";

export const KSS_ID = "kss-vi-academic";
export const KSS_VERSION = "2.0.0-akerstedt1990";
export const KSS_CITATION =
  "Åkerstedt T, Gillberg M. Subjective and objective sleepiness in the active individual. Int J Neurosci. 1990;52(1-2):29-37. doi:10.3109/00207459008994241.";
export const KSS_SOURCE_URL = "https://doi.org/10.3109/00207459008994241";

export interface KssLevel {
  value: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  label: string;
  description: string;
}

export const KSS_LEVELS: KssLevel[] = [
  { value: 1, label: "1 · Cực kỳ tỉnh táo", description: "Trí óc hoàn toàn minh mẫn, phản xạ nhanh, không có bất kỳ dấu hiệu buồn ngủ nào." },
  { value: 2, label: "2 · Rất tỉnh táo", description: "Tỉnh táo cao, tập trung tốt." },
  { value: 3, label: "3 · Tỉnh táo", description: "Tỉnh táo bình thường, làm việc/học tập thuận lợi." },
  { value: 4, label: "4 · Khá tỉnh táo", description: "Vẫn tỉnh táo nhưng năng lượng hơi dịu xuống." },
  { value: 5, label: "5 · Không tỉnh táo cũng không buồn ngủ", description: "Trạng thái trung tính, chưa có cơn buồn ngủ rõ." },
  { value: 6, label: "6 · Có vài dấu hiệu buồn ngủ", description: "Bắt đầu ngáp, hơi mỏi mắt hoặc giảm nhẹ độ tập trung." },
  { value: 7, label: "7 · Buồn ngủ nhưng không phải gắng sức để thức", description: "Cảm nhận buồn ngủ rõ rệt; ngưỡng tham chiếu bắt đầu tăng sai sót chú ý." },
  { value: 8, label: "8 · Buồn ngủ, phải gắng sức nhất định để giữ tỉnh táo", description: "Khó duy trì tập trung, có nguy cơ vi giấc ngủ (microsleep) nếu làm việc đơn điệu." },
  { value: 9, label: "9 · Rất buồn ngủ, phải đấu tranh để không ngủ gật", description: "Nguy cơ ngủ gật tức thì rất cao; tuyệt đối không nên lái xe hoặc vận hành máy móc." },
];

export interface KssScoreResult {
  score: number | null;
  clinicalBand: string | null;
  clinicalRiskLevel: ClinicalRiskLevel;
  interpretation: string;
}

export function scoreKss(value: number | null | undefined): KssScoreResult {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > 9) {
    return {
      score: null,
      clinicalBand: null,
      clinicalRiskLevel: "neutral",
      interpretation: "Chọn mức từ 1 đến 9 phản ánh đúng trạng thái tỉnh táo/buồn ngủ của bạn trong 5 phút vừa qua.",
    };
  }
  if (value <= 4) {
    return {
      score: value,
      clinicalBand: `Tỉnh táo tốt (KSS ${value}/9)`,
      clinicalRiskLevel: "low",
      interpretation: "Trạng thái tỉnh táo sinh lý tốt tại thời điểm ghi nhận.",
    };
  }
  if (value <= 6) {
    return {
      score: value,
      clinicalBand: `Trung tính / chớm buồn ngủ nhẹ (KSS ${value}/9)`,
      clinicalRiskLevel: "moderate",
      interpretation: "Độ tỉnh táo giảm nhẹ. Có thể nghỉ ngắn, vận động nhẹ hoặc tiếp xúc ánh sáng tự nhiên nếu đang cần làm việc.",
    };
  }
  return {
    score: value,
    clinicalBand: `Buồn ngủ sinh lý mức cao (KSS ${value}/9 · ≥ 7)`,
    clinicalRiskLevel: value >= 8 ? "severe" : "high",
    interpretation:
      "Điểm KSS ≥ 7 là ngưỡng tham chiếu buồn ngủ sinh lý cao (liên quan tăng hoạt động sóng alpha/theta trên EEG và nguy cơ vi giấc ngủ). Tránh lái xe hoặc công việc đòi hỏi an toàn cao lúc này.",
  };
}

export function downloadKssCsv(records: AssessmentRecord[]): void {
  const filtered = records.filter((r) => r.instrumentId === KSS_ID);
  const headers = ["record_id", "completed_at", "kss_score", "clinical_band"];
  const rows = filtered.map((rec) =>
    [rec.id, rec.completedAt, rec.score ?? "", rec.clinicalBand ?? ""]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(","),
  );
  const blob = new Blob(["\uFEFF" + [headers.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `biwave-kss-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
