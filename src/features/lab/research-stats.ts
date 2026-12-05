import type { SleepDiaryEntry, BiWaveData } from "@/types";
import { calculateSleepMetrics } from "@/core/sleep-calculations";

export interface DescriptiveStats {
  n: number;
  mean: number;
  sd: number;
  median: number;
  min: number;
  max: number;
}

export interface CorrelationResult {
  n: number;
  r: number;
  pValueApprox: number;
  strengthLabel: string;
  points: { x: number; y: number; date: string }[];
}

export function computeDescriptiveStats(values: number[]): DescriptiveStats {
  if (values.length === 0) {
    return { n: 0, mean: 0, sd: 0, median: 0, min: 0, max: 0 };
  }
  const n = values.length;
  const sorted = [...values].sort((a, b) => a - b);
  const mean = values.reduce((a, b) => a + b, 0) / n;
  const variance = n > 1 ? values.reduce((acc, v) => acc + (v - mean) * (v - mean), 0) / (n - 1) : 0;
  const sd = Math.sqrt(variance);
  const median = n % 2 === 1 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  return {
    n,
    mean: Number(mean.toFixed(2)),
    sd: Number(sd.toFixed(2)),
    median: Number(median.toFixed(2)),
    min: Number(sorted[0].toFixed(2)),
    max: Number(sorted[n - 1].toFixed(2)),
  };
}

/**
 * Computes Pearson r and approximate two-tailed p-value using Student-t normal approximation.
 */
export function computePearsonCorrelation(
  xs: number[],
  ys: number[],
  dates: string[]
): CorrelationResult {
  const n = Math.min(xs.length, ys.length);
  const points = Array.from({ length: n }, (_, i) => ({ x: xs[i], y: ys[i], date: dates[i] ?? "" }));
  if (n < 3) {
    return { n, r: 0, pValueApprox: 1, strengthLabel: "Cần tối thiểu 3 đêm nhật ký", points };
  }

  const meanX = xs.slice(0, n).reduce((a, b) => a + b, 0) / n;
  const meanY = ys.slice(0, n).reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let denX = 0;
  let denY = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX;
    const dy = ys[i] - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }

  const r = denX > 0 && denY > 0 ? num / Math.sqrt(denX * denY) : 0;
  const rClamped = Math.max(-0.999, Math.min(0.999, r));
  const df = n - 2;
  const tStat = Math.abs(rClamped) * Math.sqrt(df / (1 - rClamped * rClamped));

  // Two-tailed p-value approximation via erfc(z / sqrt(2))
  const z = tStat * (1 - 1 / (4 * Math.max(1, df)));
  const pApprox = Math.min(1, Math.max(0.0001, Math.exp(-0.5 * z * z) * Math.sqrt(2 / Math.PI) / Math.max(0.45, z + 0.5)));

  const absR = Math.abs(r);
  const strengthLabel =
    absR >= 0.7 ? "Tương quan mạnh" : absR >= 0.4 ? "Tương quan trung bình" : absR >= 0.2 ? "Tương quan nhẹ" : "Tương quan rất yếu";

  return {
    n,
    r: Number(r.toFixed(3)),
    pValueApprox: Number(pApprox.toFixed(4)),
    strengthLabel,
    points,
  };
}

/** Deterministic A/B research arm assignment from anonymous study ID (e.g. HS01, HS02). */
export function assignResearchCohortArm(studyCode: string): "Intervention" | "Control" {
  const clean = studyCode.trim().toUpperCase();
  if (!clean) return "Intervention";
  let hash = 0;
  for (let i = 0; i < clean.length; i++) {
    hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
  }
  return hash % 2 === 0 ? "Intervention" : "Control";
}

export function buildAnonymizedResearchCsv(data: BiWaveData, studyCode: string): string {
  const arm = assignResearchCohortArm(studyCode);
  const header = [
    "Study_ID",
    "Cohort_Arm",
    "Date",
    "Day_Type",
    "TIB_min",
    "TST_min",
    "SOL_min",
    "WASO_min",
    "SE_pct",
    "Caffeine_After_Noon",
  ].join(",");

  const rows = data.diaryEntries.map((entry: SleepDiaryEntry) => {
    const m = calculateSleepMetrics(entry);
    return [
      studyCode || "ANON",
      arm,
      entry.date,
      entry.dayType,
      m.tibMinutes,
      m.tstMinutes,
      m.solMinutes,
      m.wasoMinutes,
      m.sleepEfficiency !== null ? m.sleepEfficiency.toFixed(1) : "",
      entry.caffeineAfterNoon ? 1 : 0,
    ].join(",");
  });

  return `\uFEFF${header}\n${rows.join("\n")}`;
}
