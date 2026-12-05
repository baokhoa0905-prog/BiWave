import type { AssessmentRecord } from "../../../types";
import { SCI8_ID, SCI8_ITEMS, SCI8_VERSION } from "./items";

function csvCell(value: unknown): string {
  const text = value === null || value === undefined ? "" : String(value);
  // Prevent spreadsheet formula execution for user-controlled string fields.
  const safe = /^[\s]*[=+@-]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildSci8Csv(records: AssessmentRecord[]): string {
  const sciRecords = records.filter((record) => record.instrumentId === SCI8_ID);
  const columns = [
    "record_id",
    "completed_at",
    "instrument_id",
    "instrument_version",
    "recall_period_days_metadata_approximation",
    "recall_period_label",
    "translation_status",
    "license",
    ...SCI8_ITEMS.map((item) => item.id),
    "raw_score_0_32_unvalidated_translation",
    "completion_status",
  ];

  const rows = sciRecords.map((record) => [
    record.id,
    record.completedAt,
    record.instrumentId,
    record.instrumentVersion ?? SCI8_VERSION,
    record.recallPeriodDays ?? 30,
    record.recallPeriodLabel ?? "Items 1-7: previous month; item 8: duration of sleep concern",
    record.translationStatus ?? "working_translation; not validated",
    "CC BY-NC 4.0; attribution required; non-commercial only",
    ...SCI8_ITEMS.map((item) => record.responses[item.id] ?? ""),
    record.score ?? "",
    record.completionStatus ?? "unknown",
  ]);

  return [columns, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
}

export function downloadSci8Csv(records: AssessmentRecord[]): void {
  const blob = new Blob(["\uFEFF", buildSci8Csv(records)], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `biwave-sci8-working-translation-${new Date().toISOString().slice(0, 10)}.csv`;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
