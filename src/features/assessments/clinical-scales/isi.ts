import type { AssessmentRecord, ClinicalRiskLevel } from "@/types";

export const ISI_ID = "isi-vi-academic";
export const ISI_VERSION = "2.0.0-bastien2001";
export const ISI_RECALL_DAYS = 14;
export const ISI_CITATION =
  "Bastien CH, Vallières A, Morin CM. Validation of the Insomnia Severity Index as an outcome measure for insomnia research. Sleep Med. 2001;2(4):297-307. doi:10.1016/S1389-9457(00)00065-4.";
export const ISI_SOURCE_URL = "https://doi.org/10.1016/S1389-9457(00)00065-4";

export interface IsiOption {
  value: 0 | 1 | 2 | 3 | 4;
  label: string;
}

export interface IsiItem {
  id: "isi1" | "isi2" | "isi3" | "isi4" | "isi5" | "isi6" | "isi7";
  code: string;
  prompt: string;
  description: string;
  options: IsiOption[];
}

const SEVERITY_OPTIONS: IsiOption[] = [
  { value: 0, label: "Không có" },
  { value: 1, label: "Nhẹ" },
  { value: 2, label: "Trung bình" },
  { value: 3, label: "Nặng" },
  { value: 4, label: "Rất nặng" },
];

export const ISI_ITEMS: IsiItem[] = [
  {
    id: "isi1",
    code: "1a",
    prompt: "Khó đi vào giấc ngủ (khởi phát giấc ngủ)",
    description:
      "Mức độ khó khăn khi bạn cố gắng thiếp đi sau khi đã lên giường tắt đèn trong 2 tuần vừa qua.",
    options: SEVERITY_OPTIONS,
  },
  {
    id: "isi2",
    code: "1b",
    prompt: "Khó duy trì giấc ngủ (thức giấc giữa đêm)",
    description:
      "Tình trạng hay tỉnh giấc giữa đêm và gặp khó khăn khi quay lại giấc ngủ trong 2 tuần vừa qua.",
    options: SEVERITY_OPTIONS,
  },
  {
    id: "isi3",
    code: "1c",
    prompt: "Thức dậy quá sớm vào buổi sáng",
    description:
      "Tỉnh dậy sớm hơn nhiều so với giờ dự định và không thể ngủ lại được nữa.",
    options: SEVERITY_OPTIONS,
  },
  {
    id: "isi4",
    code: "2",
    prompt: "Bạn hài lòng hoặc không hài lòng ở mức nào với kiểu ngủ hiện tại của mình?",
    description:
      "Đánh giá mức độ thỏa mãn chung với giấc ngủ của bạn trong 2 tuần qua (điểm cao hơn = càng không hài lòng).",
    options: [
      { value: 0, label: "Rất hài lòng" },
      { value: 1, label: "Hài lòng" },
      { value: 2, label: "Trung bình" },
      { value: 3, label: "Không hài lòng" },
      { value: 4, label: "Rất không hài lòng" },
    ],
  },
  {
    id: "isi5",
    code: "3",
    prompt: "Vấn đề giấc ngủ của bạn có thể hiện rõ ra bên ngoài khiến người khác nhận thấy ảnh hưởng đến chất lượng cuộc sống của bạn ở mức nào?",
    description:
      "Người thân, bạn bè hoặc đồng nghiệp có nhận ra bạn mệt mỏi, kém tập trung hoặc suy giảm chất lượng sống vì mất ngủ không?",
    options: [
      { value: 0, label: "Hoàn toàn không rõ" },
      { value: 1, label: "Hơi rõ một chút" },
      { value: 2, label: "Rõ ở mức độ vừa" },
      { value: 3, label: "Khá rõ rệt" },
      { value: 4, label: "Rất rõ rệt" },
    ],
  },
  {
    id: "isi6",
    code: "4",
    prompt: "Bạn cảm thấy lo lắng hoặc bận tâm ở mức nào về vấn đề giấc ngủ hiện tại?",
    description:
      "Mức độ căng thẳng, bứt rứt hoặc suy nghĩ thường trực về việc mình không ngủ được.",
    options: [
      { value: 0, label: "Hoàn toàn không lo" },
      { value: 1, label: "Hơi lo một chút" },
      { value: 2, label: "Lo lắng mức độ vừa" },
      { value: 3, label: "Khá lo lắng" },
      { value: 4, label: "Rất lo lắng" },
    ],
  },
  {
    id: "isi7",
    code: "5",
    prompt: "Vấn đề giấc ngủ của bạn gây cản trở các hoạt động ban ngày ở mức độ nào?",
    description:
      "Ảnh hưởng đến mệt mỏi ban ngày, khả năng học tập/làm việc, trí nhớ, sự tập trung và tâm trạng.",
    options: [
      { value: 0, label: "Không cản trở" },
      { value: 1, label: "Cản trở nhẹ" },
      { value: 2, label: "Cản trở mức độ vừa" },
      { value: 3, label: "Cản trở nhiều" },
      { value: 4, label: "Cản trở rất nhiều" },
    ],
  },
];

export type IsiResponses = Partial<Record<IsiItem["id"], 0 | 1 | 2 | 3 | 4>>;

export interface IsiScoreResult {
  answered: number;
  total: number;
  isComplete: boolean;
  totalScore: number | null;
  clinicalBand: string | null;
  clinicalRiskLevel: ClinicalRiskLevel;
  interpretation: string;
}

export function scoreIsi(responses: IsiResponses): IsiScoreResult {
  let answered = 0;
  let sum = 0;
  for (const item of ISI_ITEMS) {
    const val = responses[item.id];
    if (typeof val === "number" && Number.isInteger(val) && val >= 0 && val <= 4) {
      answered += 1;
      sum += val;
    }
  }
  const isComplete = answered === ISI_ITEMS.length;
  if (!isComplete) {
    return {
      answered,
      total: ISI_ITEMS.length,
      isComplete: false,
      totalScore: null,
      clinicalBand: null,
      clinicalRiskLevel: "neutral",
      interpretation: "Hoàn thành đủ 7 mục ISI (hồi tưởng 2 tuần) để tính điểm mức độ mất ngủ (0–28).",
    };
  }

  let clinicalBand: string;
  let clinicalRiskLevel: ClinicalRiskLevel;
  let interpretation: string;

  if (sum <= 7) {
    clinicalBand = "Không có mất ngủ có ý nghĩa lâm sàng (0–7)";
    clinicalRiskLevel = "low";
    interpretation =
      "Điểm ISI 0–7 cho thấy không có biểu hiện mất ngủ đáng kể trên lâm sàng trong 2 tuần vừa qua.";
  } else if (sum <= 14) {
    clinicalBand = "Mất ngủ dưới ngưỡng (8–14)";
    clinicalRiskLevel = "moderate";
    interpretation =
      "Điểm ISI 8–14 tương ứng mất ngủ dưới ngưỡng (subthreshold insomnia). Nên áp dụng kiểm soát kích thích, giữ giờ thức cố định và theo dõi nhật ký 14 ngày.";
  } else if (sum <= 21) {
    clinicalBand = "Mất ngủ lâm sàng mức độ trung bình (15–21)";
    clinicalRiskLevel = "high";
    interpretation =
      "Điểm ISI 15–21 phản ánh gánh nặng mất ngủ mức độ trung bình. Nên trao đổi với bác sĩ hoặc chuyên gia tâm lý lâm sàng về liệu pháp CBT-I có hướng dẫn.";
  } else {
    clinicalBand = "Mất ngủ lâm sàng mức độ nặng (22–28)";
    clinicalRiskLevel = "severe";
    interpretation =
      "Điểm ISI 22–28 phản ánh triệu chứng mất ngủ mức độ nặng, ảnh hưởng rõ rệt đến hoạt động ban ngày. Khuyến nghị thăm khám chuyên khoa giấc ngủ sớm.";
  }

  return {
    answered,
    total: ISI_ITEMS.length,
    isComplete: true,
    totalScore: sum,
    clinicalBand,
    clinicalRiskLevel,
    interpretation,
  };
}

export function downloadIsiCsv(records: AssessmentRecord[]): void {
  const filtered = records.filter((r) => r.instrumentId === ISI_ID);
  const headers = ["record_id", "completed_at", ...ISI_ITEMS.map((i) => i.id), "isi_total", "clinical_band"];
  const rows = filtered.map((rec) =>
    [rec.id, rec.completedAt, ...ISI_ITEMS.map((i) => rec.responses[i.id] ?? ""), rec.score ?? "", rec.clinicalBand ?? ""]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(","),
  );
  const blob = new Blob(["\uFEFF" + [headers.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `biwave-isi-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
