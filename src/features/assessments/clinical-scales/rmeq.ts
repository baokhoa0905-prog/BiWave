import type { AssessmentRecord, ClinicalRiskLevel } from "@/types";

export const RMEQ_ID = "rmeq-vi-academic";
export const RMEQ_VERSION = "2.0.0-adan1991";
export const RMEQ_CITATION =
  "Adan A, Almirall H. Horne & Östberg morningness-eveningness questionnaire: A reduced scale. Pers Individ Dif. 1991;12(3):241-253. doi:10.1016/0191-8869(91)90110-W.";
export const RMEQ_SOURCE_URL = "https://doi.org/10.1016/0191-8869(91)90110-W";

export interface RmeqOption {
  value: number;
  label: string;
}

export interface RmeqItem {
  id: "rmeq1" | "rmeq2" | "rmeq3" | "rmeq4" | "rmeq5";
  prompt: string;
  description: string;
  options: RmeqOption[];
}

export const RMEQ_ITEMS: RmeqItem[] = [
  {
    id: "rmeq1",
    prompt: "Nếu bạn hoàn toàn tự do sắp xếp ngày của mình (không bị ràng buộc lịch học/làm việc), bạn muốn thức dậy vào khung giờ nào?",
    description: "Trả lời theo nhịp đồng hồ sinh học tự nhiên bạn cảm thấy dễ chịu nhất, không phải giờ bạn buộc phải dậy đi học/đi làm.",
    options: [
      { value: 5, label: "05:00 – 06:30" },
      { value: 4, label: "06:30 – 07:45" },
      { value: 3, label: "07:45 – 09:45" },
      { value: 2, label: "09:45 – 11:00" },
      { value: 1, label: "11:00 – 12:00" },
    ],
  },
  {
    id: "rmeq2",
    prompt: "Trong vòng 30 phút đầu tiên sau khi thức dậy vào buổi sáng, bạn cảm thấy mệt mỏi ở mức độ nào?",
    description: "Đánh giá quán tính giấc ngủ (sleep inertia) buổi sáng — độ nặng đầu, uể oải ngay sau khi rời giường.",
    options: [
      { value: 1, label: "Rất mệt mỏi" },
      { value: 2, label: "Khá mệt mỏi" },
      { value: 3, label: "Khá tỉnh táo" },
      { value: 4, label: "Rất tỉnh táo" },
    ],
  },
  {
    id: "rmeq3",
    prompt: "Vào buổi tối, khoảng mấy giờ bạn cảm thấy mệt và thực sự muốn đi ngủ?",
    description: "Thời điểm tự nhiên cơ thể phát tín hiệu buồn ngủ rõ rệt nếu không bị ép thức khuya hoặc dùng caffeine.",
    options: [
      { value: 5, label: "20:00 – 21:00" },
      { value: 4, label: "21:00 – 22:15" },
      { value: 3, label: "22:15 – 00:30" },
      { value: 2, label: "00:30 – 01:45" },
      { value: 1, label: "01:45 – 03:00" },
    ],
  },
  {
    id: "rmeq4",
    prompt: "Trong một ngày, khung giờ nào bạn cảm thấy đạt đỉnh phong độ tỉnh táo và hiệu suất cao nhất?",
    description: "Chọn khung giờ duy nhất mà trí não bạn minh mẫn và tập trung tốt nhất.",
    options: [
      { value: 5, label: "05:00 – 08:00 (Sáng sớm)" },
      { value: 4, label: "08:00 – 10:00 (Buổi sáng)" },
      { value: 3, label: "10:00 – 17:00 (Trưa – Chiều)" },
      { value: 2, label: "17:00 – 22:00 (Chiều tối)" },
      { value: 1, label: "22:00 – 05:00 (Đêm khuya)" },
    ],
  },
  {
    id: "rmeq5",
    prompt: "Người ta thường chia thành kiểu 'người buổi sáng' (chim sơn ca) và 'người buổi tối' (cú đêm). Bạn tự thấy mình thuộc kiểu nào?",
    description: "Tự đánh giá tổng thể xu hướng nhịp sinh học (chronotype) ổn định của bản thân.",
    options: [
      { value: 6, label: "Chắc chắn là kiểu buổi sáng" },
      { value: 4, label: "Thiên về buổi sáng hơn buổi tối" },
      { value: 2, label: "Thiên về buổi tối hơn buổi sáng" },
      { value: 0, label: "Chắc chắn là kiểu buổi tối" },
    ],
  },
];

export type RmeqResponses = Partial<Record<RmeqItem["id"], number>>;

export interface RmeqScoreResult {
  answered: number;
  total: number;
  isComplete: boolean;
  totalScore: number | null;
  chronotype: string | null;
  clinicalBand: string | null;
  clinicalRiskLevel: ClinicalRiskLevel;
  interpretation: string;
}

export function scoreRmeq(responses: RmeqResponses): RmeqScoreResult {
  let answered = 0;
  let sum = 0;
  for (const item of RMEQ_ITEMS) {
    const val = responses[item.id];
    const allowed = item.options.some((opt) => opt.value === val);
    if (typeof val === "number" && allowed) {
      answered += 1;
      sum += val;
    }
  }
  if (answered < RMEQ_ITEMS.length) {
    return {
      answered,
      total: RMEQ_ITEMS.length,
      isComplete: false,
      totalScore: null,
      chronotype: null,
      clinicalBand: null,
      clinicalRiskLevel: "neutral",
      interpretation: "Hoàn thành đủ 5 mục rMEQ để xác định kiểu nhịp sinh học (Chronotype, thang 4–25).",
    };
  }

  let chronotype: string;
  let interpretation: string;
  let clinicalRiskLevel: ClinicalRiskLevel = "low";

  if (sum <= 7) {
    chronotype = "Kiểu Tối rõ rệt (Definitely Evening · 4–7)";
    clinicalRiskLevel = "moderate";
    interpretation =
      "Nhịp sinh học thiên mạnh về đêm (Eveningness). Dễ gặp lệch nhịp xã hội (social jetlag) khi lịch học/làm việc bắt đầu sớm; tiếp xúc ánh sáng tự nhiên buổi sáng sớm có thể hỗ trợ dịch chuyển pha nhẹ nhàng.";
  } else if (sum <= 11) {
    chronotype = "Kiểu Tối vừa (Moderately Evening · 8–11)";
    interpretation =
      "Xu hướng hoạt động tốt hơn vào chiều tối. Nên hạn chế ánh sáng xanh muộn và giữ giờ thức cuối tuần không lệch quá 60–90 phút.";
  } else if (sum <= 17) {
    chronotype = "Kiểu Trung gian (Intermediate / Neither · 12–17)";
    interpretation =
      "Nhịp sinh học cân bằng, dễ thích nghi với hầu hết lịch trình học tập và làm việc chuẩn.";
  } else if (sum <= 21) {
    chronotype = "Kiểu Sáng vừa (Moderately Morning · 18–21)";
    interpretation =
      "Xu hướng tỉnh táo sớm vào buổi sáng và buồn ngủ sớm hơn vào buổi tối.";
  } else {
    chronotype = "Kiểu Sáng rõ rệt (Definitely Morning · 22–25)";
    interpretation =
      "Nhịp sinh học thiên mạnh về sáng sớm (Morningness). Nên bố trí công việc đòi hỏi tập trung cao vào buổi sáng.";
  }

  return {
    answered,
    total: RMEQ_ITEMS.length,
    isComplete: true,
    totalScore: sum,
    chronotype,
    clinicalBand: chronotype,
    clinicalRiskLevel,
    interpretation,
  };
}

export function downloadRmeqCsv(records: AssessmentRecord[]): void {
  const filtered = records.filter((r) => r.instrumentId === RMEQ_ID);
  const headers = ["record_id", "completed_at", "rmeq1", "rmeq2", "rmeq3", "rmeq4", "rmeq5", "rmeq_total", "chronotype"];
  const rows = filtered.map((rec) =>
    [rec.id, rec.completedAt, ...RMEQ_ITEMS.map((i) => rec.responses[i.id] ?? ""), rec.score ?? "", rec.clinicalBand ?? ""]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(","),
  );
  const blob = new Blob(["\uFEFF" + [headers.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `biwave-rmeq-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
