import type { AssessmentRecord } from "../../../types";
import { BMSEP_ID, BMSEP_ITEMS, BMSEP_VERSION } from "./items";

function csvCell(value: unknown): string {
  const text = value === null || value === undefined ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

/** Export only BMSEP records; caller is responsible for consent/ethics controls. */
export function buildBmsepCsv(records: AssessmentRecord[]): string {
  const bmsepRecords = records.filter((record) => record.instrumentId === BMSEP_ID);
  const columns = [
    "record_id",
    "completed_at",
    "instrument_version",
    "recall_period_days",
    ...BMSEP_ITEMS.map((item) => item.id),
    "domain_sleep_initiation_continuity_raw",
    "domain_perceived_restoration_raw",
    "domain_daytime_function_raw",
    "total_raw_descriptive_only",
    "completion_status",
  ];

  const rows = bmsepRecords.map((record) => {
    const breakdown = record.scoreBreakdown ?? {};
    return [
      record.id,
      record.completedAt,
      record.instrumentVersion ?? BMSEP_VERSION,
      record.recallPeriodDays ?? 28,
      ...BMSEP_ITEMS.map((item) => record.responses[item.id] ?? ""),
      breakdown.sleep_initiation_continuity ?? "",
      breakdown.perceived_restoration ?? "",
      breakdown.daytime_function ?? "",
      record.score ?? "",
      record.completionStatus ?? "unknown",
    ];
  });

  return [columns, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
}

export function downloadBmsepCsv(records: AssessmentRecord[]): void {
  const csv = buildBmsepCsv(records);
  const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `biwave-bmsep-${new Date().toISOString().slice(0, 10)}.csv`;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
