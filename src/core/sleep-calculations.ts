import type { SleepDiaryEntry, SleepMetrics } from "@/types";

const MINUTES_PER_DAY = 24 * 60;

function parseTime(value: string): number {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    throw new Error(`Invalid time value: ${value}`);
  }
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

/** Put a clock time on the first day where it is at or after the prior event. */
function rollForward(time: string, previous: number): number {
  let value = parseTime(time);
  while (value < previous) value += MINUTES_PER_DAY;
  return value;
}

/**
 * Deterministic calculations from self-reported diary fields.
 * TIB is defined here as get-into-bed -> out-of-bed.
 * WASO is a user-entered total awake-minutes after initial sleep onset.
 * These are diary estimates, not PSG measurements or diagnostic metrics.
 */
export function calculateSleepMetrics(entry: Pick<
  SleepDiaryEntry,
  "bedTime" | "attemptTime" | "sleepOnsetTime" | "awakeningsMinutes" | "finalAwakeningTime" | "outOfBedTime"
>): SleepMetrics {
  if (!Number.isFinite(entry.awakeningsMinutes) || entry.awakeningsMinutes < 0) {
    throw new Error("Awake minutes must be a non-negative number.");
  }

  const bed = parseTime(entry.bedTime);
  const attempt = rollForward(entry.attemptTime, bed);
  const onset = rollForward(entry.sleepOnsetTime, attempt);
  const finalAwake = rollForward(entry.finalAwakeningTime, onset);
  const outOfBed = rollForward(entry.outOfBedTime, finalAwake);

  const tibMinutes = outOfBed - bed;
  const preSleepAwakeMinutes = attempt - bed;
  const solMinutes = onset - attempt;
  const terminalWakeMinutes = outOfBed - finalAwake;
  const wasoMinutes = entry.awakeningsMinutes;

  if (tibMinutes <= 0 || tibMinutes > 24 * 60) {
    throw new Error("The sleep interval must be between 1 minute and 24 hours.");
  }
  if (preSleepAwakeMinutes + solMinutes + wasoMinutes + terminalWakeMinutes > tibMinutes) {
    throw new Error("Sleep components exceed the recorded time-in-bed interval. Please review the times.");
  }

  const tstMinutes = tibMinutes - preSleepAwakeMinutes - solMinutes - wasoMinutes - terminalWakeMinutes;
  const sleepEfficiency = tibMinutes > 0 ? (tstMinutes / tibMinutes) * 100 : null;
  const sleepMidpointMinutes = (onset + finalAwake) / 2 % MINUTES_PER_DAY;

  return {
    tibMinutes,
    solMinutes,
    preSleepAwakeMinutes,
    wasoMinutes,
    terminalWakeMinutes,
    tstMinutes,
    sleepEfficiency,
    sleepMidpointMinutes,
  };
}

export function formatDuration(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  return hours > 0 ? `${hours} giờ ${mins} phút` : `${mins} phút`;
}

export function mean(values: number[]): number | null {
  if (!values.length) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function summarizeDiary(entries: SleepDiaryEntry[]) {
  const metrics = entries.map((entry) => ({ entry, metrics: calculateSleepMetrics(entry) }));
  const totalTib = metrics.reduce((sum, row) => sum + row.metrics.tibMinutes, 0);
  const totalTst = metrics.reduce((sum, row) => sum + row.metrics.tstMinutes, 0);
  const sorted = [...metrics].sort((a, b) => a.entry.date.localeCompare(b.entry.date));

  return {
    nights: metrics.length,
    averageTst: mean(metrics.map((row) => row.metrics.tstMinutes)),
    averagePreSleepAwake: mean(metrics.map((row) => row.metrics.preSleepAwakeMinutes)),
    averageSol: mean(metrics.map((row) => row.metrics.solMinutes)),
    averageWaso: mean(metrics.map((row) => row.metrics.wasoMinutes)),
    averageTerminalWake: mean(metrics.map((row) => row.metrics.terminalWakeMinutes)),
    averageTib: mean(metrics.map((row) => row.metrics.tibMinutes)),
    overallSleepEfficiency: totalTib > 0 ? (totalTst / totalTib) * 100 : null,
    entries: sorted,
  };
}
