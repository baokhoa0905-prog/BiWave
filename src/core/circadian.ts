import type { SleepDiaryEntry } from "@/types";
import { calculateSleepMetrics, mean } from "./sleep-calculations";

const DAY = 1440;

function circularMeanMinutes(values: number[]): number | null {
  if (!values.length) return null;
  const x = values.reduce((sum, v) => sum + Math.cos((2 * Math.PI * v) / DAY), 0) / values.length;
  const y = values.reduce((sum, v) => sum + Math.sin((2 * Math.PI * v) / DAY), 0) / values.length;
  const angle = Math.atan2(y, x);
  return ((angle * DAY) / (2 * Math.PI) + DAY) % DAY;
}

function clockDifference(a: number, b: number): number {
  const raw = Math.abs(a - b) % DAY;
  return Math.min(raw, DAY - raw);
}

/** Raw workday/free-day midpoint difference; deliberately not labelled MSFsc. */
export function calculateRawSocialJetlag(entries: SleepDiaryEntry[]) {
  const rows = entries.map((entry) => ({ entry, metrics: calculateSleepMetrics(entry) }));
  const workMidpoints = rows.filter((r) => r.entry.dayType === "workday").map((r) => r.metrics.sleepMidpointMinutes).filter((v): v is number => v !== null);
  const freeMidpoints = rows.filter((r) => r.entry.dayType === "freeDay").map((r) => r.metrics.sleepMidpointMinutes).filter((v): v is number => v !== null);
  const work = circularMeanMinutes(workMidpoints);
  const free = circularMeanMinutes(freeMidpoints);
  const sufficientData = workMidpoints.length >= 2 && freeMidpoints.length >= 1;
  return {
    workdayMidpoint: work,
    freeDayMidpoint: free,
    rawDifferenceMinutes: sufficientData && work !== null && free !== null ? clockDifference(work, free) : null,
    sufficientData,
    workdayN: workMidpoints.length,
    freeDayN: freeMidpoints.length,
  };
}

export function formatClockMinute(value: number | null): string {
  if (value === null) return "Chưa đủ dữ liệu";
  const rounded = Math.round(value) % DAY;
  const hours = Math.floor(rounded / 60).toString().padStart(2, "0");
  const minutes = (rounded % 60).toString().padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function standardDeviation(values: number[]): number | null {
  if (values.length < 2) return null;
  const avg = mean(values)!;
  const variance = values.reduce((sum, v) => sum + (v - avg) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance);
}
