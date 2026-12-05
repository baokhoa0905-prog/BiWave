export interface PvtTrial {
  trialIndex: number;
  isiMs: number;
  rtMs: number;
  isLapse: boolean; // RT > 500 ms (microsleep marker)
  isFalseStart: boolean; // RT < 100 ms or premature press
}

export interface PvtSummary {
  totalTrials: number;
  validTrials: number;
  meanRtMs: number;
  medianRtMs: number;
  fastest10PctMs: number;
  slowest10PctMs: number;
  reciprocalSpeed: number; // mean(1000 / RT) — standard PVT-B primary metric
  lapsesCount: number;
  falseStartsCount: number;
  fatigueSlopeMsPerTrial: number; // positive = vigilance decay across test
  vigilanceTier: "optimal" | "mild_impairment" | "high_sleep_pressure";
  interpretation: string;
}

/**
 * Computes standard Psychomotor Vigilance Task (PVT-B) biobehavioral metrics
 * from high-resolution performance.now() reaction times.
 */
export function summarizePvtSession(trials: PvtTrial[], subjectiveSleepHours?: number | null): PvtSummary {
  const falseStarts = trials.filter((t) => t.isFalseStart || t.rtMs < 100);
  const valid = trials.filter((t) => !t.isFalseStart && t.rtMs >= 100);

  if (valid.length === 0) {
    return {
      totalTrials: trials.length,
      validTrials: 0,
      meanRtMs: 0,
      medianRtMs: 0,
      fastest10PctMs: 0,
      slowest10PctMs: 0,
      reciprocalSpeed: 0,
      lapsesCount: 0,
      falseStartsCount: falseStarts.length,
      fatigueSlopeMsPerTrial: 0,
      vigilanceTier: "optimal",
      interpretation: "Chưa có lượt phản hồi hợp lệ để phân tích PVT.",
    };
  }

  const rts = valid.map((t) => t.rtMs);
  const sorted = [...rts].sort((a, b) => a - b);
  const n = sorted.length;
  const meanRtMs = Number((rts.reduce((a, b) => a + b, 0) / n).toFixed(1));
  const medianRtMs = Number((n % 2 === 1 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2).toFixed(1));

  const k10 = Math.max(1, Math.round(n * 0.1));
  const fastest10PctMs = Number((sorted.slice(0, k10).reduce((a, b) => a + b, 0) / k10).toFixed(1));
  const slowest10PctMs = Number((sorted.slice(n - k10).reduce((a, b) => a + b, 0) / k10).toFixed(1));
  const reciprocalSpeed = Number((rts.reduce((acc, r) => acc + 1000 / r, 0) / n).toFixed(2));
  const lapsesCount = valid.filter((t) => t.rtMs > 500).length;

  // Linear regression slope of RT over trial index (vigilance decrement / time-on-task fatigue)
  const meanX = (n - 1) / 2;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    const dx = i - meanX;
    num += dx * (rts[i] - meanRtMs);
    den += dx * dx;
  }
  const fatigueSlopeMsPerTrial = den > 0 ? Number((num / den).toFixed(2)) : 0;

  let vigilanceTier: PvtSummary["vigilanceTier"] = "optimal";
  let interpretation = "Tốc độ phản xạ tỉnh táo ổn định, không ghi nhận dấu hiệu suy giảm chú ý đáng kể.";

  if (lapsesCount >= 3 || meanRtMs >= 380) {
    vigilanceTier = "high_sleep_pressure";
    interpretation = `Ghi nhận ${lapsesCount} lần Lapses (>500 ms) và RT trung bình ${meanRtMs} ms — chỉ dấu áp lực ngủ cao / vi giấc ngủ (microsleep).`;
    if (typeof subjectiveSleepHours === "number" && subjectiveSleepHours >= 7) {
      interpretation += ` Lưu ý lệch pha chủ quan–khách quan: bạn ghi nhận ngủ ${subjectiveSleepHours.toFixed(1)}h nhưng phản xạ PVT vẫn chậm, gợi ý chất lượng giấc ngủ bị phân mảnh.`;
    }
  } else if (lapsesCount >= 1 || meanRtMs >= 310) {
    vigilanceTier = "mild_impairment";
    interpretation = `Phản xạ chậm nhẹ (${meanRtMs} ms, ${lapsesCount} lapses) — phù hợp cân nhắc nghỉ ngắn hoặc kiểm tra lại nợ ngủ gần đây.`;
  }

  return {
    totalTrials: trials.length,
    validTrials: n,
    meanRtMs,
    medianRtMs,
    fastest10PctMs,
    slowest10PctMs,
    reciprocalSpeed,
    lapsesCount,
    falseStartsCount: falseStarts.length,
    fatigueSlopeMsPerTrial,
    vigilanceTier,
    interpretation,
  };
}

export interface StroopItem {
  word: string;
  inkColorHex: string;
  inkColorId: "red" | "blue" | "green" | "amber";
}

export const STROOP_COLORS: { id: StroopItem["inkColorId"]; label: string; hex: string }[] = [
  { id: "red", label: "Đỏ", hex: "#c83e37" },
  { id: "blue", label: "Xanh dương", hex: "#2d64a8" },
  { id: "green", label: "Xanh lá", hex: "#2f7d57" },
  { id: "amber", label: "Vàng cam", hex: "#c98520" },
];

export function generateStroopItem(): StroopItem {
  const wordObj = STROOP_COLORS[Math.floor(Math.random() * STROOP_COLORS.length)];
  const inkObj = STROOP_COLORS[Math.floor(Math.random() * STROOP_COLORS.length)];
  return {
    word: wordObj.label.toUpperCase(),
    inkColorHex: inkObj.hex,
    inkColorId: inkObj.id,
  };
}

export interface SleepInertiaResult {
  attempts: number;
  correct: number;
  accuracyPct: number;
  avgSpeedMs: number;
  inertiaIndex: number; // 0 (sharp/awake) to 100 (heavy morning brain fog)
  tierLabel: string;
}

export function evaluateSleepInertia(attempts: number, correct: number, totalMs: number, baselineMs = 950): SleepInertiaResult {
  if (attempts === 0) {
    return { attempts: 0, correct: 0, accuracyPct: 0, avgSpeedMs: 0, inertiaIndex: 0, tierLabel: "Chưa đo" };
  }
  const accuracyPct = Math.round((correct / attempts) * 100);
  const avgSpeedMs = Math.round(totalMs / attempts);
  const speedPenalty = Math.max(0, ((avgSpeedMs - baselineMs) / baselineMs) * 55);
  const errorPenalty = Math.max(0, (100 - accuracyPct) * 0.75);
  const inertiaIndex = Math.max(0, Math.min(100, Math.round(speedPenalty + errorPenalty)));

  const tierLabel =
    inertiaIndex < 25
      ? "Tỉnh táo nhanh (Ít quán tính giấc ngủ)"
      : inertiaIndex < 55
        ? "Quán tính trung bình (Sương mù não nhẹ)"
        : "Quán tính giấc ngủ cao (Có thể vừa bị đánh thức giữa N3)";

  return { attempts, correct, accuracyPct, avgSpeedMs, inertiaIndex, tierLabel };
}
