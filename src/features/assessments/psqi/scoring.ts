import type { ClinicalRiskLevel } from "@/types";
import type { PsqiResponses } from "./items";

const MINUTES_PER_DAY = 24 * 60;

export interface PsqiComponentScore {
  id: "C1" | "C2" | "C3" | "C4" | "C5" | "C6" | "C7";
  name: string;
  englishName: string;
  score: number | null;
  detail: string;
}

export interface PsqiScoreResult {
  answeredCoreItems: number;
  totalCoreItems: number;
  isComplete: boolean;
  timeInBedHours: number | null;
  habitualSleepEfficiencyPercent: number | null;
  sleepExceedsTibWarning: boolean;
  components: PsqiComponentScore[];
  globalScore: number | null;
  clinicalBand: string | null;
  clinicalRiskLevel: ClinicalRiskLevel;
  interpretation: string;
}

function parseClockToMinutes(time?: string): number | null {
  if (!time || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function isValidLikert(value: unknown): value is 0 | 1 | 2 | 3 {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 3;
}

/**
 * Exact 7-component Pittsburgh Sleep Quality Index (PSQI) scoring algorithm
 * following Buysse et al. (1989), Psychiatry Research 28(2):193-213.
 */
export function scorePsqi(responses: PsqiResponses): PsqiScoreResult {
  const bedMin = parseClockToMinutes(responses.q1_bedTime);
  const wakeMin = parseClockToMinutes(responses.q3_wakeTime);
  const q2Valid =
    typeof responses.q2_latencyMinutes === "number" &&
    Number.isFinite(responses.q2_latencyMinutes) &&
    responses.q2_latencyMinutes >= 0 &&
    responses.q2_latencyMinutes <= 600;
  const q4Valid =
    typeof responses.q4_sleepHours === "number" &&
    Number.isFinite(responses.q4_sleepHours) &&
    responses.q4_sleepHours >= 0 &&
    responses.q4_sleepHours <= 24;

  const requiredLikertKeys = [
    "q5a",
    "q5b",
    "q5c",
    "q5d",
    "q5e",
    "q5f",
    "q5g",
    "q5h",
    "q5i",
    "q6_quality",
    "q7_medication",
    "q8_stayAwake",
    "q9_enthusiasm",
  ] as const;

  let answeredCoreItems = 0;
  if (bedMin !== null) answeredCoreItems += 1;
  if (q2Valid) answeredCoreItems += 1;
  if (wakeMin !== null) answeredCoreItems += 1;
  if (q4Valid) answeredCoreItems += 1;
  for (const key of requiredLikertKeys) {
    if (isValidLikert(responses[key])) answeredCoreItems += 1;
  }

  const totalCoreItems = 17; // Q1-Q4 (4) + Q5a-Q5i (9) + Q6-Q9 (4); Q5j is optional (defaults to 0)

  // C1: Subjective Sleep Quality (Q6)
  const c1 = isValidLikert(responses.q6_quality) ? responses.q6_quality : null;

  // C2: Sleep Latency (Q2 + Q5a)
  let c2: number | null = null;
  if (q2Valid && isValidLikert(responses.q5a)) {
    const mins = responses.q2_latencyMinutes as number;
    const q2Score = mins <= 15 ? 0 : mins <= 30 ? 1 : mins <= 60 ? 2 : 3;
    const sum = q2Score + responses.q5a;
    c2 = sum === 0 ? 0 : sum <= 2 ? 1 : sum <= 4 ? 2 : 3;
  }

  // C3: Sleep Duration (Q4)
  let c3: number | null = null;
  if (q4Valid) {
    const hrs = responses.q4_sleepHours as number;
    c3 = hrs > 7 ? 0 : hrs >= 6 ? 1 : hrs >= 5 ? 2 : 3;
  }

  // C4: Habitual Sleep Efficiency = (Q4 / TIB_hours) * 100
  let timeInBedHours: number | null = null;
  let habitualSleepEfficiencyPercent: number | null = null;
  let sleepExceedsTibWarning = false;
  let c4: number | null = null;
  if (bedMin !== null && wakeMin !== null) {
    let diffMin = wakeMin - bedMin;
    if (diffMin <= 0) diffMin += MINUTES_PER_DAY;
    timeInBedHours = Number((diffMin / 60).toFixed(2));
    if (q4Valid && timeInBedHours > 0) {
      const hrs = responses.q4_sleepHours as number;
      if (hrs > timeInBedHours) {
        sleepExceedsTibWarning = true;
      }
      const rawEff = (hrs / timeInBedHours) * 100;
      habitualSleepEfficiencyPercent = Number(Math.min(100, Math.max(0, rawEff)).toFixed(1));
      c4 =
        habitualSleepEfficiencyPercent >= 85
          ? 0
          : habitualSleepEfficiencyPercent >= 75
            ? 1
            : habitualSleepEfficiencyPercent >= 65
              ? 2
              : 3;
    }
  }

  // C5: Sleep Disturbances (sum of Q5b..Q5j)
  const c5Keys = ["q5b", "q5c", "q5d", "q5e", "q5f", "q5g", "q5h", "q5i"] as const;
  let c5: number | null = null;
  if (c5Keys.every((key) => isValidLikert(responses[key]))) {
    const baseSum = c5Keys.reduce((acc, key) => acc + (responses[key] as number), 0);
    const q5jVal = isValidLikert(responses.q5j) ? responses.q5j : 0;
    const totalDist = baseSum + q5jVal;
    c5 = totalDist === 0 ? 0 : totalDist <= 9 ? 1 : totalDist <= 18 ? 2 : 3;
  }

  // C6: Use of Sleeping Medication (Q7)
  const c6 = isValidLikert(responses.q7_medication) ? responses.q7_medication : null;

  // C7: Daytime Dysfunction (Q8 + Q9)
  let c7: number | null = null;
  if (isValidLikert(responses.q8_stayAwake) && isValidLikert(responses.q9_enthusiasm)) {
    const sum = responses.q8_stayAwake + responses.q9_enthusiasm;
    c7 = sum === 0 ? 0 : sum <= 2 ? 1 : sum <= 4 ? 2 : 3;
  }

  const components: PsqiComponentScore[] = [
    {
      id: "C1",
      name: "Chất lượng giấc ngủ chủ quan",
      englishName: "Subjective Sleep Quality",
      score: c1,
      detail: c1 !== null ? `Từ mục 6 (${c1}/3)` : "Chưa đủ dữ liệu mục 6",
    },
    {
      id: "C2",
      name: "Thời gian đi vào giấc ngủ",
      englishName: "Sleep Latency",
      score: c2,
      detail:
        c2 !== null
          ? `Từ mục 2 (${responses.q2_latencyMinutes} phút) + mục 5a`
          : "Cần mục 2 và mục 5a",
    },
    {
      id: "C3",
      name: "Thời lượng ngủ thực tế",
      englishName: "Sleep Duration",
      score: c3,
      detail: c3 !== null ? `Ngủ thực tế ${responses.q4_sleepHours} giờ/đêm` : "Cần mục 4",
    },
    {
      id: "C4",
      name: "Hiệu suất giấc ngủ thường nhật",
      englishName: "Habitual Sleep Efficiency",
      score: c4,
      detail:
        habitualSleepEfficiencyPercent !== null && timeInBedHours !== null
          ? `HSE ${habitualSleepEfficiencyPercent}% (TIB ${timeInBedHours} giờ)`
          : "Cần mục 1, 3 và 4",
    },
    {
      id: "C5",
      name: "Rối loạn / gián đoạn giấc ngủ",
      englishName: "Sleep Disturbances",
      score: c5,
      detail: c5 !== null ? "Tổng hợp các mục 5b – 5j" : "Cần các mục 5b – 5i",
    },
    {
      id: "C6",
      name: "Sử dụng thuốc hỗ trợ ngủ",
      englishName: "Use of Sleeping Medication",
      score: c6,
      detail: c6 !== null ? `Từ mục 7 (${c6}/3)` : "Cần mục 7",
    },
    {
      id: "C7",
      name: "Rối loạn chức năng ban ngày",
      englishName: "Daytime Dysfunction",
      score: c7,
      detail: c7 !== null ? "Tổng hợp mục 8 + mục 9" : "Cần mục 8 và mục 9",
    },
  ];

  const allScored = components.every((comp) => comp.score !== null);
  const globalScore = allScored
    ? components.reduce((sum, comp) => sum + (comp.score ?? 0), 0)
    : null;

  let clinicalBand: string | null = null;
  let clinicalRiskLevel: ClinicalRiskLevel = "neutral";
  let interpretation =
    "Hoàn thành đầy đủ các mục bắt buộc (1–9, gồm 5a–5i) để tính điểm tổng hợp PSQI (0–21) theo thuật toán 7 thành phần của Buysse et al. (1989).";

  if (globalScore !== null) {
    if (globalScore <= 5) {
      clinicalBand = "Chất lượng giấc ngủ tốt (PSQI ≤ 5)";
      clinicalRiskLevel = "low";
      interpretation =
        "Tổng điểm PSQI ≤ 5 nằm trong ngưỡng tham chiếu chất lượng giấc ngủ tốt theo Buysse et al. (1989). Tiếp tục duy trì vệ sinh giấc ngủ và nhịp sinh học ổn định.";
    } else if (globalScore <= 10) {
      clinicalBand = "Chất lượng giấc ngủ kém (PSQI 6–10)";
      clinicalRiskLevel = "moderate";
      interpretation =
        "Tổng điểm PSQI > 5 vượt ngưỡng sàng lọc chất lượng giấc ngủ kém (độ nhạy 89.6%, độ đặc hiệu 86.5% ở nghiên cứu gốc). Nên xem các thành phần C1–C7 có điểm ≥ 2 để xác định nguyên nhân nổi bật và kết hợp theo dõi nhật ký giấc ngủ.";
    } else {
      clinicalBand = "Suy giảm chất lượng giấc ngủ rõ rệt (PSQI ≥ 11)";
      clinicalRiskLevel = "high";
      interpretation =
        "Tổng điểm PSQI ≥ 11 phản ánh mức độ rối loạn chất lượng giấc ngủ đáng kể trong tháng vừa qua. Khuyến nghị mang hồ sơ BiWave Sleep Profile trao đổi với bác sĩ chuyên khoa giấc ngủ hoặc chuyên gia y tế.";
    }
  }

  return {
    answeredCoreItems,
    totalCoreItems,
    isComplete: allScored,
    timeInBedHours,
    habitualSleepEfficiencyPercent,
    sleepExceedsTibWarning,
    components,
    globalScore,
    clinicalBand,
    clinicalRiskLevel,
    interpretation,
  };
}
