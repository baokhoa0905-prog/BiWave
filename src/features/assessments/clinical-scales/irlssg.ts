import type { AssessmentRecord, ClinicalRiskLevel } from "@/types";

export const IRLSSG_ID = "irlssg-criteria-vi-academic";
export const IRLSSG_VERSION = "3.0.0-allen2014";
export const IRLSSG_CITATION =
  "Allen RP, Picchietti DL, Garcia-Borreguero D, et al. Restless legs syndrome/Willis-Ekbom disease diagnostic criteria: updated International Restless Legs Syndrome Study Group (IRLSSG) consensus criteria. Sleep Med. 2014;15(8):860-873. doi:10.1016/j.sleep.2014.03.025.";
export const IRLSSG_SOURCE_URL = "https://doi.org/10.1016/j.sleep.2014.03.025";

export interface IrlssgCriterion {
  id: "c1_urge" | "c2_rest" | "c3_relief" | "c4_circadian" | "c5_mimic_absent";
  code: string;
  prompt: string;
  description: string;
}

/**
 * IRLSSG 2014 5 Essential Criteria framed strictly as Symptom Recognition
 * & Specialist Referral Triage (NOT self-diagnosis), honoring Criterion 5
 * (clinical exclusion of RLS mimics by a physician).
 */
export const IRLSSG_CRITERIA: IrlssgCriterion[] = [
  {
    id: "c1_urge",
    code: "TC1",
    prompt: "Cảm giác thôi thúc khó cưỡng phải cử động đôi chân (thường kèm cảm giác khó chịu như kiến bò, râm ran, nhức sâu bên trong)",
    description: "Triệu chứng cốt lõi: muốn cử động chân để thoát khỏi cảm giác khó chịu sâu ở bắp chân hoặc đùi (đôi khi có thể lan lên tay).",
  },
  {
    id: "c2_rest",
    code: "TC2",
    prompt: "Cảm giác thôi thúc cử động chân bắt đầu hoặc nặng lên khi đang nghỉ ngơi hoặc bất động (nằm giường, ngồi học/làm việc lâu)",
    description: "Triệu chứng bùng phát rõ khi bạn ngồi yên hoặc nằm xuống chuẩn bị ngủ.",
  },
  {
    id: "c3_relief",
    code: "TC3",
    prompt: "Cảm giác khó chịu giảm đi một phần hoặc hết hẳn khi vận động (đi lại, co duỗi, xoa bóp chân) miễn là còn tiếp tục cử động",
    description: "Chỉ cần đứng dậy đi lại hoặc duỗi chân là thấy dễ chịu ngay, nhưng có thể quay lại khi nằm yên.",
  },
  {
    id: "c4_circadian",
    code: "TC4",
    prompt: "Triệu chứng chỉ xuất hiện hoặc rõ rệt hơn hẳn vào buổi tối / ban đêm so với ban ngày",
    description: "Đặc trưng nhịp sinh học rõ rệt của Hội chứng Chân không yên (RLS/WED).",
  },
  {
    id: "c5_mimic_absent",
    code: "TC5",
    prompt: "Các biểu hiện trên KHÔNG đơn thuần do chuột rút ban đêm, đau cơ/khớp, suy giãn tĩnh mạch, phù chân hay tư thế ngồi chèn ép",
    description: "Tiêu chí phân biệt bắt buộc (Criterion 5 — IRLSSG 2014): chỉ bác sĩ thăm khám lâm sàng mới có thể loại trừ chắc chắn các nguyên nhân giả RLS (RLS mimics).",
  },
];

export type IrlssgResponses = Partial<Record<IrlssgCriterion["id"], boolean>>;

export interface IrlssgScoreResult {
  answered: number;
  total: number;
  isComplete: boolean;
  coreCriteriaMetCount: number; // TC1..TC4
  allFiveMet: boolean;
  referralFlag: boolean;
  clinicalBand: string | null;
  clinicalRiskLevel: ClinicalRiskLevel;
  interpretation: string;
}

export function scoreIrlssg(responses: IrlssgResponses): IrlssgScoreResult {
  const answered = IRLSSG_CRITERIA.filter((c) => typeof responses[c.id] === "boolean").length;
  const coreKeys = ["c1_urge", "c2_rest", "c3_relief", "c4_circadian"] as const;
  const coreCriteriaMetCount = coreKeys.filter((k) => responses[k] === true).length;

  if (answered < IRLSSG_CRITERIA.length) {
    return {
      answered,
      total: IRLSSG_CRITERIA.length,
      isComplete: false,
      coreCriteriaMetCount,
      allFiveMet: false,
      referralFlag: false,
      clinicalBand: null,
      clinicalRiskLevel: "neutral",
      interpretation:
        "Trả lời đủ 5 tiêu chí nhận diện triệu chứng IRLSSG (2014). Đây là công cụ ghi nhận triệu chứng hỗ trợ bác sĩ, không phải bài tự chẩn đoán.",
    };
  }

  const allFourCore = coreCriteriaMetCount === 4;
  const mimicAbsent = responses.c5_mimic_absent === true;
  const allFiveMet = allFourCore && mimicAbsent;

  if (allFiveMet) {
    return {
      answered,
      total: 5,
      isComplete: true,
      coreCriteriaMetCount,
      allFiveMet: true,
      referralFlag: true,
      clinicalBand: "Gợi ý triệu chứng phù hợp 5/5 tiêu chí IRLSSG — Cần chuyên gia thăm khám",
      clinicalRiskLevel: "high",
      interpretation:
        "Bạn ghi nhận đủ 5/5 đặc điểm triệu chứng theo đồng thuận IRLSSG (2014). Khuyến nghị trao đổi với bác sĩ thần kinh hoặc chuyên khoa giấc ngủ để thăm khám loại trừ nguyên nhân giả RLS và kiểm tra chỉ số sắt/ferritin huyết thanh (CBT-I đơn thuần không đủ xử lý nguyên nhân thực thể này).",
    };
  }

  if (allFourCore && !mimicAbsent) {
    return {
      answered,
      total: 5,
      isComplete: true,
      coreCriteriaMetCount,
      allFiveMet: false,
      referralFlag: true,
      clinicalBand: "Đáp ứng 4/4 tiêu chí cốt lõi — Cần bác sĩ phân biệt nguyên nhân giả RLS (TC5)",
      clinicalRiskLevel: "moderate",
      interpretation:
        "Các triệu chứng cốt lõi (TC1–TC4) có xuất hiện nhưng có khả năng trùng lắp với chuột rút, đau cơ/khớp hoặc suy tĩnh mạch. Nên trao đổi với bác sĩ để chẩn đoán phân biệt chính xác.",
    };
  }

  return {
    answered,
    total: 5,
    isComplete: true,
    coreCriteriaMetCount,
    allFiveMet: false,
    referralFlag: false,
    clinicalBand: `Chưa đáp ứng đủ bộ tiêu chí cốt lõi IRLSSG (${coreCriteriaMetCount}/4 tiêu chí cốt lõi)`,
    clinicalRiskLevel: "low",
    interpretation:
      "Hiện chưa ghi nhận đầy đủ tổ hợp 4 đặc điểm cốt lõi của Hội chứng Chân không yên theo khung IRLSSG (2014).",
  };
}

export function downloadIrlssgCsv(records: AssessmentRecord[]): void {
  const filtered = records.filter((r) => r.instrumentId === IRLSSG_ID);
  const headers = [
    "record_id",
    "completed_at",
    ...IRLSSG_CRITERIA.map((c) => c.id),
    "core_met_count",
    "clinical_band",
  ];
  const rows = filtered.map((rec) =>
    [
      rec.id,
      rec.completedAt,
      ...IRLSSG_CRITERIA.map((c) => (rec.responses[c.id] ? 1 : 0)),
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
  a.download = `biwave-irlssg-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
