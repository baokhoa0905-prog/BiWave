import type { AssessmentRecord, BiWaveData, ClinicalRiskLevel } from "@/types";
import { summarizeDiary } from "@/core/sleep-calculations";
import { calculateRawSocialJetlag } from "@/core/circadian";
import { PSQI_ID } from "./psqi/items";
import { ISI_ID } from "./clinical-scales/isi";
import { ESS_ID } from "./clinical-scales/ess";
import { STOP_BANG_ID } from "./clinical-scales/stop-bang";
import { PHQ4_ID } from "./clinical-scales/phq4";
import { RMEQ_ID } from "./clinical-scales/rmeq";
import { KSS_ID } from "./clinical-scales/kss";
import { DBAS16_ID } from "./clinical-scales/dbas16";
import { IRLSSG_ID } from "./clinical-scales/irlssg";
import { SCI8_ID } from "./sci8/items";
import { BMSEP_ID } from "./monthly-profile/items";

export interface DomainSynthesis {
  id: string;
  domain: string;
  status: ClinicalRiskLevel;
  summary: string;
  metricsUsed: string[];
  actionableNote: string;
}

export interface ClinicalSynthesisReport {
  completedInstrumentsCount: number;
  latestByInstrument: Record<string, AssessmentRecord | undefined>;
  domains: DomainSynthesis[];
  overallFlagCount: {
    elevatedOrHigh: number;
    moderate: number;
    low: number;
    unassessed: number;
  };
  clinicianDiscussionPoints: string[];
}

function latestRecord(records: AssessmentRecord[], instrumentId: string): AssessmentRecord | undefined {
  return records
    .filter((r) => r.instrumentId === instrumentId)
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt))[0];
}

export function buildClinicalSynthesis(data: BiWaveData): ClinicalSynthesisReport {
  const diary = summarizeDiary(data.diaryEntries);
  const jetlag = calculateRawSocialJetlag(data.diaryEntries);

  const trackedIds = [
    PSQI_ID,
    ISI_ID,
    DBAS16_ID,
    ESS_ID,
    STOP_BANG_ID,
    IRLSSG_ID,
    PHQ4_ID,
    RMEQ_ID,
    KSS_ID,
    SCI8_ID,
    BMSEP_ID,
  ];

  const latestByInstrument: Record<string, AssessmentRecord | undefined> = {};
  for (const id of trackedIds) {
    latestByInstrument[id] = latestRecord(data.assessmentRecords, id);
  }

  const completedInstrumentsCount = trackedIds.filter((id) => Boolean(latestByInstrument[id])).length;

  const psqi = latestByInstrument[PSQI_ID];
  const isi = latestByInstrument[ISI_ID];
  const dbas = latestByInstrument[DBAS16_ID];
  const ess = latestByInstrument[ESS_ID];
  const stopBang = latestByInstrument[STOP_BANG_ID];
  const irlssg = latestByInstrument[IRLSSG_ID];
  const phq4 = latestByInstrument[PHQ4_ID];
  const rmeq = latestByInstrument[RMEQ_ID];
  const kss = latestByInstrument[KSS_ID];
  const sci8 = latestByInstrument[SCI8_ID];

  const domains: DomainSynthesis[] = [];
  const clinicianDiscussionPoints: string[] = [];

  // 1. Sleep Quality & Continuity
  const qualityMetrics: string[] = [];
  let qualityStatus: ClinicalRiskLevel = "neutral";
  if (psqi?.score !== undefined) qualityMetrics.push(`PSQI ${psqi.score}/21`);
  if (diary.overallSleepEfficiency !== null) {
    qualityMetrics.push(`SE nhật ký ${diary.overallSleepEfficiency.toFixed(1)}% (${diary.nights} đêm)`);
  }
  if (psqi?.score !== undefined || diary.overallSleepEfficiency !== null) {
    const psqiPoor = (psqi?.score ?? 0) > 5;
    const psqiSevere = (psqi?.score ?? 0) >= 11;
    const seLow = diary.overallSleepEfficiency !== null && diary.overallSleepEfficiency < 85;
    if (psqiSevere || (psqiPoor && seLow)) {
      qualityStatus = "high";
      clinicianDiscussionPoints.push(
        `Chất lượng giấc ngủ suy giảm nổi bật (${qualityMetrics.join(", ")}). Cần rà soát các thành phần PSQI ≥ 2 và cấu trúc nằm giường.`,
      );
    } else if (psqiPoor || seLow) {
      qualityStatus = "moderate";
    } else {
      qualityStatus = "low";
    }
  }
  domains.push({
    id: "quality",
    domain: "1. Chất lượng & Hiệu suất Giấc ngủ",
    status: qualityStatus,
    summary: qualityMetrics.length ? qualityMetrics.join(" · ") : "Chưa có dữ liệu PSQI hoặc Nhật ký.",
    metricsUsed: qualityMetrics,
    actionableNote:
      qualityStatus === "high"
        ? "Ưu tiên đánh giá chuyên sâu cấu trúc giấc ngủ và duy trì nhật ký 14 đêm."
        : qualityStatus === "moderate"
          ? "Chú ý giảm thời gian thức trên giường (SOL/WASO) và chuẩn hóa giờ thức dậy."
          : qualityStatus === "low"
            ? "Các chỉ số chất lượng và hiệu suất ngủ đang trong ngưỡng thuận lợi."
            : "Thực hiện PSQI (T4) và ghi nhật ký ít nhất 7 đêm.",
  });

  // 2. Insomnia & Cognitive Beliefs (ISI + DBAS-16 + SCI-8)
  const insomniaMetrics: string[] = [];
  let insomniaStatus: ClinicalRiskLevel = "neutral";
  if (isi?.score !== undefined) insomniaMetrics.push(`ISI ${isi.score}/28`);
  if (dbas?.score !== undefined) insomniaMetrics.push(`DBAS-16 TB ${dbas.score}/10`);
  if (sci8?.score !== undefined) insomniaMetrics.push(`SCI-8 thô ${sci8.score}/32`);
  if (isi?.score !== undefined || dbas?.score !== undefined) {
    if ((isi?.score ?? 0) >= 22) {
      insomniaStatus = "severe";
      clinicianDiscussionPoints.push(`Gánh nặng mất ngủ nặng theo ISI (${isi?.score}/28). Khuyến nghị thăm khám chuyên khoa giấc ngủ.`);
    } else if ((isi?.score ?? 0) >= 15 || (dbas?.score ?? 0) > 6.0) {
      insomniaStatus = "high";
      clinicianDiscussionPoints.push(`Triệu chứng mất ngủ / niềm tin sai lệch mức đáng chú ý (${insomniaMetrics.join(", ")}). Phù hợp khám phá CBT-I có hướng dẫn.`);
    } else if ((isi?.score ?? 0) >= 8 || (dbas?.score ?? 0) > 3.8) {
      insomniaStatus = "moderate";
    } else {
      insomniaStatus = "low";
    }
  }
  domains.push({
    id: "insomnia",
    domain: "2. Mất ngủ & Nhận thức (CBT-I Core)",
    status: insomniaStatus,
    summary: insomniaMetrics.length ? insomniaMetrics.join(" · ") : "Chưa có dữ liệu ISI hoặc DBAS-16.",
    metricsUsed: insomniaMetrics,
    actionableNote:
      insomniaStatus === "severe" || insomniaStatus === "high"
        ? "Kết hợp Phòng 3 (Cognitive Observatory) và tham vấn chuyên gia CBT-I."
        : insomniaStatus === "moderate"
          ? "Theo dõi diễn tiến mất ngủ dưới ngưỡng và rà soát 4 trục niềm tin DBAS-16."
          : insomniaStatus === "low"
            ? "Không ghi nhận mất ngủ lâm sàng hoặc niềm tin giấc ngủ cứng nhắc."
            : "Hoàn thành ISI và DBAS-16 (T3).",
  });

  // 3. Daytime Sleepiness & Vigilance (ESS + KSS)
  const sleepinessMetrics: string[] = [];
  let sleepinessStatus: ClinicalRiskLevel = "neutral";
  if (ess?.score !== undefined) sleepinessMetrics.push(`ESS ${ess.score}/24`);
  if (kss?.score !== undefined) sleepinessMetrics.push(`KSS tức thời ${kss.score}/9`);
  if (ess?.score !== undefined || kss?.score !== undefined) {
    if ((ess?.score ?? 0) >= 16 || (kss?.score ?? 0) >= 8) {
      sleepinessStatus = "severe";
      clinicianDiscussionPoints.push(`Cảnh báo buồn ngủ ban ngày mức cao (${sleepinessMetrics.join(", ")}). Cần đánh giá chuyên khoa và thận trọng khi tham gia giao thông.`);
    } else if ((ess?.score ?? 0) >= 13 || (kss?.score ?? 0) >= 7) {
      sleepinessStatus = "high";
    } else if ((ess?.score ?? 0) >= 11) {
      sleepinessStatus = "moderate";
    } else {
      sleepinessStatus = "low";
    }
  }
  domains.push({
    id: "sleepiness",
    domain: "3. Buồn ngủ Ban ngày & Tỉnh táo",
    status: sleepinessStatus,
    summary: sleepinessMetrics.length ? sleepinessMetrics.join(" · ") : "Chưa có dữ liệu ESS hoặc KSS.",
    metricsUsed: sleepinessMetrics,
    actionableNote:
      sleepinessStatus === "severe" || sleepinessStatus === "high"
        ? "Cần sàng lọc thêm STOP-Bang và tránh lái xe khi buồn ngủ."
        : sleepinessStatus === "moderate"
          ? "Kiểm tra nợ ngủ tích lũy (TST) và thời lượng ngủ trưa."
          : sleepinessStatus === "low"
            ? "Độ tỉnh táo ban ngày nằm trong giới hạn bình thường."
            : "Thực hiện ESS (T2) và KSS (T1).",
  });

  // 4. OSA Risk (STOP-Bang)
  const osaMetrics: string[] = [];
  let osaStatus: ClinicalRiskLevel = "neutral";
  if (stopBang?.score !== undefined) {
    osaMetrics.push(`STOP-Bang ${stopBang.score}/8 (${stopBang.clinicalBand ?? ""})`);
    osaStatus = stopBang.clinicalRiskLevel ?? "neutral";
    if (osaStatus === "high") {
      clinicianDiscussionPoints.push(
        "Clinical Safety Gatekeeper — STOP-Bang nguy cơ CAO mắc OSA: CBT-I đơn thuần không đủ; cần bác sĩ xem xét đo đa ký giấc ngủ (PSG).",
      );
    }
  }
  domains.push({
    id: "osa",
    domain: "4. Nguy cơ Ngưng thở khi ngủ (OSA)",
    status: osaStatus,
    summary: osaMetrics.length ? osaMetrics.join(" · ") : "Chưa thực hiện STOP-Bang (T5).",
    metricsUsed: osaMetrics,
    actionableNote:
      osaStatus === "high"
        ? "Ưu tiên tham vấn bác sĩ hô hấp / y học giấc ngủ để đánh giá PSG."
        : osaStatus === "moderate"
          ? "Theo dõi ngáy to, mệt mỏi sáng sớm và chỉ số ESS."
          : osaStatus === "low"
            ? "Nguy cơ OSA mức trung bình–nặng hiện ở mức thấp."
            : "Hoàn thành STOP-Bang (T5) để sàng lọc loại trừ OSA.",
  });

  // 5. IRLSSG Restless Legs Triage
  const rlsMetrics: string[] = [];
  let rlsStatus: ClinicalRiskLevel = "neutral";
  if (irlssg?.score !== undefined) {
    rlsMetrics.push(`IRLSSG ${irlssg.score}/4 tiêu chí cốt lõi`);
    rlsStatus = irlssg.clinicalRiskLevel ?? "neutral";
    if (rlsStatus === "high" || rlsStatus === "moderate") {
      clinicianDiscussionPoints.push(
        "Clinical Safety Gatekeeper — IRLSSG ghi nhận đủ 4/4 tiêu chí triệu chứng cốt lõi RLS: cần bác sĩ loại trừ nguyên nhân giả RLS (TC5) và kiểm tra sắt/ferritin.",
      );
    }
  }
  domains.push({
    id: "rls",
    domain: "5. Sàng lọc Hội chứng Chân không yên (IRLSSG)",
    status: rlsStatus,
    summary: rlsMetrics.length ? rlsMetrics.join(" · ") : "Chưa thực hiện sàng lọc IRLSSG (T5).",
    metricsUsed: rlsMetrics,
    actionableNote:
      rlsStatus === "high" || rlsStatus === "moderate"
        ? "Cần bác sĩ thần kinh/giấc ngủ thăm khám phân biệt thay vì chỉ áp dụng CBT-I."
        : rlsStatus === "low"
          ? "Chưa ghi nhận tổ hợp triệu chứng điển hình của RLS."
          : "Thực hiện 5 tiêu chí nhận diện triệu chứng IRLSSG (T5).",
  });

  // 6. Circadian Alignment
  const circMetrics: string[] = [];
  let circStatus: ClinicalRiskLevel = "neutral";
  if (rmeq?.score !== undefined) circMetrics.push(`rMEQ ${rmeq.score}/25`);
  if (jetlag.rawDifferenceMinutes !== null) {
    circMetrics.push(`Lệch trung điểm thô ${Math.round(jetlag.rawDifferenceMinutes)} phút`);
  }
  if (circMetrics.length) {
    const sjlMin = jetlag.rawDifferenceMinutes ?? 0;
    if (sjlMin >= 120) {
      circStatus = "high";
      clinicianDiscussionPoints.push(`Chênh lệch trung điểm ngủ thô lớn (${Math.round(sjlMin)} phút ≥ 2 giờ), gợi ý lệch nhịp xã hội rõ rệt.`);
    } else if (sjlMin >= 60 || (rmeq?.score !== undefined && rmeq.score <= 7)) {
      circStatus = "moderate";
    } else {
      circStatus = "low";
    }
  }
  domains.push({
    id: "circadian",
    domain: "6. Nhịp sinh học & Lệch nhịp xã hội",
    status: circStatus,
    summary: circMetrics.length ? circMetrics.join(" · ") : "Chưa có rMEQ hoặc đủ ngày làm việc/ngày tự do.",
    metricsUsed: circMetrics,
    actionableNote:
      circStatus === "high" || circStatus === "moderate"
        ? "Ổn định giờ thức dậy cố định và tăng tiếp xúc ánh sáng tự nhiên buổi sáng."
        : circStatus === "low"
          ? "Lịch ngủ và Chronotype tương đối đồng bộ."
          : "Thực hiện rMEQ (T2) và ghi nhật ký cả ngày thường lẫn cuối tuần.",
  });

  // 7. Mood Comorbidity (PHQ-4)
  const moodMetrics: string[] = [];
  let moodStatus: ClinicalRiskLevel = "neutral";
  if (phq4?.score !== undefined) {
    const gad2 = phq4.scoreBreakdown?.gad2 ?? null;
    const phq2 = phq4.scoreBreakdown?.phq2 ?? null;
    moodMetrics.push(`PHQ-4 ${phq4.score}/12 (GAD-2: ${gad2 ?? "—"}/6, PHQ-2: ${phq2 ?? "—"}/6)`);
    moodStatus = phq4.clinicalRiskLevel ?? "neutral";
    if (moodStatus === "high" || moodStatus === "severe" || (gad2 ?? 0) >= 3 || (phq2 ?? 0) >= 3) {
      clinicianDiscussionPoints.push(`PHQ-4 ghi nhận tín hiệu lo âu/khí sắc trầm cần lưu ý (${moodMetrics[0]}). Khuyến nghị trao đổi chuyên gia sức khỏe tâm thần.`);
    }
  }
  domains.push({
    id: "mood",
    domain: "7. Đồng mắc Tâm lý (Lo âu & Khí sắc)",
    status: moodStatus,
    summary: moodMetrics.length ? moodMetrics.join(" · ") : "Chưa thực hiện PHQ-4 (T3).",
    metricsUsed: moodMetrics,
    actionableNote:
      moodStatus === "high" || moodStatus === "severe"
        ? "Nên đánh giá chuyên sâu (GAD-7/PHQ-9) cùng chuyên gia y tế/tâm lý."
        : moodStatus === "moderate"
          ? "Theo dõi căng thẳng tâm lý và thực hành Phòng 2 (Liminal Down-Regulation)."
          : moodStatus === "low"
            ? "Không ghi nhận dấu hiệu lo âu hoặc khí sắc trầm đáng kể."
            : "Hoàn thành PHQ-4 (T3).",
  });

  const overallFlagCount = {
    elevatedOrHigh: domains.filter((d) => d.status === "high" || d.status === "severe").length,
    moderate: domains.filter((d) => d.status === "moderate").length,
    low: domains.filter((d) => d.status === "low").length,
    unassessed: domains.filter((d) => d.status === "neutral").length,
  };

  if (clinicianDiscussionPoints.length === 0 && completedInstrumentsCount > 0) {
    clinicianDiscussionPoints.push(
      "Chưa ghi nhận cờ cảnh báo đỏ trên các thang đo đã hoàn thành. Tiếp tục duy trì nhật ký giấc ngủ đều đặn.",
    );
  }

  return {
    completedInstrumentsCount,
    latestByInstrument,
    domains,
    overallFlagCount,
    clinicianDiscussionPoints,
  };
}
