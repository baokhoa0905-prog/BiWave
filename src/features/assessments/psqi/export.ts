import type { AssessmentRecord } from "@/types";
import { PSQI_ID } from "./items";

function csvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return "";
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function buildPsqiCsv(records: AssessmentRecord[]): string {
  const psqiRecords = records.filter((r) => r.instrumentId === PSQI_ID);
  const headers = [
    "record_id",
    "completed_at",
    "instrument_version",
    "q1_bedTime",
    "q2_latencyMinutes",
    "q3_wakeTime",
    "q4_sleepHours",
    "q5a",
    "q5b",
    "q5c",
    "q5d",
    "q5e",
    "q5f",
    "q5g",
    "q5h",
    "q5i",
    "q5j",
    "q6_quality",
    "q7_medication",
    "q8_stayAwake",
    "q9_enthusiasm",
    "C1_quality",
    "C2_latency",
    "C3_duration",
    "C4_efficiency",
    "C5_disturbances",
    "C6_medication",
    "C7_daytime",
    "hse_percent",
    "psqi_global_score",
    "clinical_band",
  ];

  const rows = psqiRecords.map((record) => {
    const r = record.responses;
    const b = record.scoreBreakdown ?? {};
    return [
      record.id,
      record.completedAt,
      record.instrumentVersion ?? "",
      r.q1_bedTime,
      r.q2_latencyMinutes,
      r.q3_wakeTime,
      r.q4_sleepHours,
      r.q5a,
      r.q5b,
      r.q5c,
      r.q5d,
      r.q5e,
      r.q5f,
      r.q5g,
      r.q5h,
      r.q5i,
      r.q5j ?? 0,
      r.q6_quality,
      r.q7_medication,
      r.q8_stayAwake,
      r.q9_enthusiasm,
      b.C1,
      b.C2,
      b.C3,
      b.C4,
      b.C5,
      b.C6,
      b.C7,
      b.hsePercent,
      record.score,
      record.clinicalBand ?? "",
    ]
      .map(csvCell)
      .join(",");
  });

  return [headers.join(","), ...rows].join("\n");
}

export function downloadPsqiCsv(records: AssessmentRecord[]): void {
  const csv = buildPsqiCsv(records);
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `biwave-psqi-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
