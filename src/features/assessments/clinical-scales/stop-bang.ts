import type { AssessmentRecord, ClinicalRiskLevel } from "@/types";

export const STOP_BANG_ID = "stop-bang-vi-academic";
export const STOP_BANG_VERSION = "2.0.0-chung2012";
export const STOP_BANG_CITATION =
  "Chung F, Abdullah HR, Liao P. STOP-Bang Questionnaire: A Practical Approach to Screen for Obstructive Sleep Apnea. Chest. 2016;149(3):631-638. doi:10.1378/chest.15-0903.";
export const STOP_BANG_SOURCE_URL = "https://doi.org/10.1378/chest.15-0903";

export interface StopBangItem {
  id: "S" | "T" | "O" | "P" | "B" | "A" | "N" | "G";
  letter: string;
  group: "STOP" | "BANG";
  prompt: string;
  description: string;
}

export const STOP_BANG_ITEMS: StopBangItem[] = [
  {
    id: "S",
    letter: "S",
    group: "STOP",
    prompt: "Ngáy to (Snoring)",
    description: "Bạn có ngáy to hơn tiếng nói chuyện bình thường, hoặc đủ to để có thể nghe thấy qua cửa phòng đóng kín không?",
  },
  {
    id: "T",
    letter: "T",
    group: "STOP",
    prompt: "Mệt mỏi ban ngày (Tired)",
    description: "Bạn có thường xuyên cảm thấy mệt mỏi, uể oải hoặc buồn ngủ vào ban ngày không?",
  },
  {
    id: "O",
    letter: "O",
    group: "STOP",
    prompt: "Ngưng thở được chứng kiến (Observed)",
    description: "Có ai từng nhìn thấy bạn ngừng thở, thở hổn hển hoặc nghẹn thở trong lúc đang ngủ không?",
  },
  {
    id: "P",
    letter: "P",
    group: "STOP",
    prompt: "Tăng huyết áp (Pressure)",
    description: "Bạn có đang bị tăng huyết áp hoặc đang dùng thuốc điều trị tăng huyết áp không?",
  },
  {
    id: "B",
    letter: "B",
    group: "BANG",
    prompt: "Chỉ số khối cơ thể BMI > 35 kg/m² (Body Mass Index)",
    description: "BMI = Cân nặng (kg) / [Chiều cao (m)]². Bạn có thể nhập chiều cao và cân nặng ở ô hỗ trợ bên trên để tính tự động.",
  },
  {
    id: "A",
    letter: "A",
    group: "BANG",
    prompt: "Tuổi trên 50 (Age > 50)",
    description: "Người được đánh giá có độ tuổi lớn hơn 50 tuổi hay không.",
  },
  {
    id: "N",
    letter: "N",
    group: "BANG",
    prompt: "Chu vi vòng cổ > 40 cm (Neck circumference)",
    description: "Đo quanh cổ tại vị trí ngang sụn giáp (yết hầu); ngưỡng tiêu chuẩn gốc > 40 cm (≈ 15.7 inch).",
  },
  {
    id: "G",
    letter: "G",
    group: "BANG",
    prompt: "Giới tính sinh học Nam (Gender: Male)",
    description: "Nam giới có tỷ lệ mắc ngưng thở tắc nghẽn khi ngủ (OSA) cao hơn về mặt dịch tễ học.",
  },
];

export type StopBangResponses = Partial<Record<StopBangItem["id"], boolean>>;

export interface StopBangScoreResult {
  answered: number;
  total: number;
  isComplete: boolean;
  stopScore: number;
  bangScore: number;
  totalScore: number | null;
  riskTier: "low" | "intermediate" | "high" | null;
  twoStepHighRiskTriggered: boolean;
  clinicalBand: string | null;
  clinicalRiskLevel: ClinicalRiskLevel;
  interpretation: string;
}

/**
 * Official 2-Step STOP-Bang OSA Risk Stratification Algorithm (Chung et al., 2012 / 2016):
 * - High Risk: Total >= 5 OR (STOP >= 2 AND [Male OR BMI > 35 OR Neck > 40cm])
 * - Intermediate Risk: Total 3-4 (without meeting 2-step High Risk rule)
 * - Low Risk: Total 0-2
 */
export function scoreStopBang(responses: StopBangResponses): StopBangScoreResult {
  const stopKeys = ["S", "T", "O", "P"] as const;
  const bangKeys = ["B", "A", "N", "G"] as const;

  let answered = 0;
  let stopScore = 0;
  let bangScore = 0;

  for (const k of stopKeys) {
    if (typeof responses[k] === "boolean") {
      answered += 1;
      if (responses[k]) stopScore += 1;
    }
  }
  for (const k of bangKeys) {
    if (typeof responses[k] === "boolean") {
      answered += 1;
      if (responses[k]) bangScore += 1;
    }
  }

  if (answered < 8) {
    return {
      answered,
      total: 8,
      isComplete: false,
      stopScore,
      bangScore,
      totalScore: null,
      riskTier: null,
      twoStepHighRiskTriggered: false,
      clinicalBand: null,
      clinicalRiskLevel: "neutral",
      interpretation: "Trả lời đủ 8 tiêu chí Có/Không để chạy thuật toán phân tầng nguy cơ OSA 2 bước (Chung et al., 2016).",
    };
  }

  const totalScore = stopScore + bangScore;
  const twoStepHighRiskTriggered =
    totalScore < 5 &&
    stopScore >= 2 &&
    Boolean(responses.G || responses.B || responses.N);

  if (totalScore >= 5 || twoStepHighRiskTriggered) {
    return {
      answered,
      total: 8,
      isComplete: true,
      stopScore,
      bangScore,
      totalScore,
      riskTier: "high",
      twoStepHighRiskTriggered,
      clinicalBand: twoStepHighRiskTriggered
        ? `Nguy cơ CAO mắc OSA (Quy tắc 2 bước: STOP = ${stopScore} + yếu tố nhân trắc/giới)`
        : `Nguy cơ CAO mắc OSA (${totalScore}/8 điểm)`,
      clinicalRiskLevel: "high",
      interpretation:
        "Phân tầng nguy cơ CAO mắc Hội chứng Ngưng thở Tắc nghẽn khi ngủ (OSA) mức độ trung bình–nặng. Đây là kết quả sàng lọc, không phải chẩn đoán xác định; khuyến nghị tham vấn bác sĩ hô hấp/giấc ngủ để cân nhắc đo đa ký hô hấp hoặc đa ký giấc ngủ (PSG).",
    };
  }

  if (totalScore >= 3) {
    return {
      answered,
      total: 8,
      isComplete: true,
      stopScore,
      bangScore,
      totalScore,
      riskTier: "intermediate",
      twoStepHighRiskTriggered: false,
      clinicalBand: `Nguy cơ TRUNG BÌNH mắc OSA (${totalScore}/8 điểm)`,
      clinicalRiskLevel: "moderate",
      interpretation:
        "Phân tầng nguy cơ TRUNG BÌNH mắc OSA. Nên theo dõi thêm triệu chứng buồn ngủ ban ngày (ESS) và trao đổi với bác sĩ nếu có ngáy to hoặc mệt mỏi kéo dài.",
    };
  }

  return {
    answered,
    total: 8,
    isComplete: true,
    stopScore,
    bangScore,
    totalScore,
    riskTier: "low",
    twoStepHighRiskTriggered: false,
    clinicalBand: `Nguy cơ THẤP mắc OSA (${totalScore}/8 điểm)`,
    clinicalRiskLevel: "low",
    interpretation:
      "Phân tầng nguy cơ THẤP mắc OSA mức độ trung bình–nặng theo thang STOP-Bang.",
  };
}

export function downloadStopBangCsv(records: AssessmentRecord[]): void {
  const filtered = records.filter((r) => r.instrumentId === STOP_BANG_ID);
  const headers = ["record_id", "completed_at", "S", "T", "O", "P", "B", "A", "N", "G", "total_score", "clinical_band"];
  const rows = filtered.map((rec) =>
    [rec.id, rec.completedAt, ...STOP_BANG_ITEMS.map((i) => (rec.responses[i.id] ? 1 : 0)), rec.score ?? "", rec.clinicalBand ?? ""]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(","),
  );
  const blob = new Blob(["\uFEFF" + [headers.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `biwave-stop-bang-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
