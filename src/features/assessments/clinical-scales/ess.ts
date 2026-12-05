import type { AssessmentRecord, ClinicalRiskLevel } from "@/types";

export const ESS_ID = "ess-vi-academic";
export const ESS_VERSION = "2.0.0-johns1991";
export const ESS_CITATION =
  "Johns MW. A new method for measuring daytime sleepiness: the Epworth sleepiness scale. Sleep. 1991;14(6):540-545. doi:10.1093/sleep/14.6.540.";
export const ESS_SOURCE_URL = "https://doi.org/10.1093/sleep/14.6.540";

export type EssValue = 0 | 1 | 2 | 3;

export const ESS_OPTIONS: { value: EssValue; label: string; detail: string }[] = [
  { value: 0, label: "Không bao giờ", detail: "0 điểm · Không có khả năng ngủ gật" },
  { value: 1, label: "Khả năng thấp", detail: "1 điểm · Thỉnh thoảng có thể thiu thiu" },
  { value: 2, label: "Khả năng vừa", detail: "2 điểm · Thường dễ ngủ gật" },
  { value: 3, label: "Khả năng cao", detail: "3 điểm · Rất dễ ngủ gật" },
];

export interface EssItem {
  id: "ess1" | "ess2" | "ess3" | "ess4" | "ess5" | "ess6" | "ess7" | "ess8";
  prompt: string;
  description: string;
}

export const ESS_ITEMS: EssItem[] = [
  {
    id: "ess1",
    prompt: "Ngồi đọc sách, báo hoặc tài liệu học tập",
    description: "Khả năng bạn thực sự ngủ gật/thiu thiu ngủ (dozing off), không chỉ là cảm giác mỏi mắt hay mệt mỏi.",
  },
  {
    id: "ess2",
    prompt: "Xem ti-vi hoặc màn hình giải trí thụ động",
    description: "Ngồi yên xem chương trình mà không tương tác chủ động.",
  },
  {
    id: "ess3",
    prompt: "Ngồi yên thụ động tại nơi công cộng (ví dụ: phòng học, hội trường, rạp chiếu phim, cuộc họp)",
    description: "Tình huống bạn chỉ ngồi nghe mà không phải phát biểu hay di chuyển.",
  },
  {
    id: "ess4",
    prompt: "Ngồi làm hành khách trên ô tô / xe buýt chạy liên tục 1 giờ không nghỉ",
    description: "Khi bạn không phải người cầm lái; nếu gần đây ít đi xe, hãy ước lượng phản ứng có thể xảy ra.",
  },
  {
    id: "ess5",
    prompt: "Nằm nghỉ vào buổi chiều khi điều kiện cho phép",
    description: "Khi có thời gian và không gian yên tĩnh để nằm nghỉ buổi trưa/chiều.",
  },
  {
    id: "ess6",
    prompt: "Ngồi nói chuyện với người khác",
    description: "Khả năng ngủ gật ngay trong lúc đang trò chuyện trực tiếp.",
  },
  {
    id: "ess7",
    prompt: "Ngồi yên tĩnh sau bữa ăn trưa (không sử dụng rượu bia)",
    description: "Trạng thái buồn ngủ sinh lý sau ăn trưa khi không có tác động của đồ uống có cồn.",
  },
  {
    id: "ess8",
    prompt: "Đang ngồi trên xe (ô tô hoặc xe máy) khi dừng vài phút vì kẹt xe / đèn đỏ",
    description: "Tình huống đòi hỏi sự tỉnh táo cao độ trong giao thông; điểm ≥ 2 ở mục này cần đặc biệt lưu ý an toàn.",
  },
];

export type EssResponses = Partial<Record<EssItem["id"], EssValue>>;

export interface EssScoreResult {
  answered: number;
  total: number;
  isComplete: boolean;
  totalScore: number | null;
  clinicalBand: string | null;
  clinicalRiskLevel: ClinicalRiskLevel;
  trafficSafetyAlert: boolean;
  interpretation: string;
}

export function scoreEss(responses: EssResponses): EssScoreResult {
  let answered = 0;
  let sum = 0;
  for (const item of ESS_ITEMS) {
    const val = responses[item.id];
    if (typeof val === "number" && Number.isInteger(val) && val >= 0 && val <= 3) {
      answered += 1;
      sum += val;
    }
  }
  const trafficSafetyAlert = (responses.ess8 ?? 0) >= 2;
  if (answered < ESS_ITEMS.length) {
    return {
      answered,
      total: ESS_ITEMS.length,
      isComplete: false,
      totalScore: null,
      clinicalBand: null,
      clinicalRiskLevel: "neutral",
      trafficSafetyAlert,
      interpretation: "Hoàn thành đủ 8 tình huống ESS để tính tổng điểm buồn ngủ ban ngày (0–24).",
    };
  }

  let clinicalBand: string;
  let clinicalRiskLevel: ClinicalRiskLevel;
  let interpretation: string;

  if (sum <= 5) {
    clinicalBand = "Buồn ngủ ban ngày bình thường mức thấp (0–5)";
    clinicalRiskLevel = "low";
    interpretation = "Khuynh hướng buồn ngủ ban ngày ở mức thấp, nằm trong giới hạn sinh lý bình thường.";
  } else if (sum <= 10) {
    clinicalBand = "Buồn ngủ ban ngày bình thường mức cao (6–10)";
    clinicalRiskLevel = "low";
    interpretation = "Vẫn trong giới hạn bình thường (≤ 10), nhưng nên chú ý nợ ngủ tích lũy nếu điểm tiệm cận 9–10.";
  } else if (sum <= 12) {
    clinicalBand = "Buồn ngủ ban ngày quá mức mức độ nhẹ (11–12)";
    clinicalRiskLevel = "moderate";
    interpretation = "Vượt ngưỡng buồn ngủ ban ngày quá mức (EDS > 10). Cần kiểm tra thiếu ngủ mạn tính, lệch nhịp sinh học hoặc chất lượng giấc ngủ ban đêm.";
  } else if (sum <= 15) {
    clinicalBand = "Buồn ngủ ban ngày quá mức mức độ trung bình (13–15)";
    clinicalRiskLevel = "high";
    interpretation = "Buồn ngủ ban ngày quá mức mức độ trung bình. Khuyến nghị sàng lọc thêm STOP-Bang (ngưng thở khi ngủ) và trao đổi với chuyên gia y tế.";
  } else {
    clinicalBand = "Buồn ngủ ban ngày quá mức mức độ nặng (16–24)";
    clinicalRiskLevel = "severe";
    interpretation = "Buồn ngủ ban ngày quá mức mức độ nặng (≥ 16). Cần đánh giá chuyên khoa giấc ngủ sớm và hết sức thận trọng khi điều khiển phương tiện giao thông.";
  }

  return {
    answered,
    total: ESS_ITEMS.length,
    isComplete: true,
    totalScore: sum,
    clinicalBand,
    clinicalRiskLevel,
    trafficSafetyAlert,
    interpretation,
  };
}

export function downloadEssCsv(records: AssessmentRecord[]): void {
  const filtered = records.filter((r) => r.instrumentId === ESS_ID);
  const headers = ["record_id", "completed_at", ...ESS_ITEMS.map((i) => i.id), "ess_total", "clinical_band"];
  const rows = filtered.map((rec) =>
    [rec.id, rec.completedAt, ...ESS_ITEMS.map((i) => rec.responses[i.id] ?? ""), rec.score ?? "", rec.clinicalBand ?? ""]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(","),
  );
  const blob = new Blob(["\uFEFF" + [headers.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `biwave-ess-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
