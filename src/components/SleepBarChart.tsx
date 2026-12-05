import type { SleepDiaryEntry } from "@/types";
import { calculateSleepMetrics, formatDuration } from "@/core/sleep-calculations";

export function SleepBarChart({ entries }: { entries: SleepDiaryEntry[] }) {
  const last = [...entries].sort((a, b) => a.date.localeCompare(b.date)).slice(-7);
  if (!last.length) return <div className="chart-empty">Ghi nhật ký để bắt đầu xem xu hướng theo tuần.</div>;
  const rows = last.map((entry) => ({ entry, metric: calculateSleepMetrics(entry) }));
  const max = Math.max(600, ...rows.map((row) => row.metric.tibMinutes));
  return <div className="bar-chart" role="img" aria-label="Biểu đồ thời lượng ngủ 7 lần ghi gần nhất">
    <div className="chart-y-labels"><span>12h</span><span>8h</span><span>4h</span><span>0h</span></div>
    <div className="chart-columns">{rows.map(({ entry, metric }) => <div className="chart-column" key={entry.id} title={`${entry.date}: ngủ ước tính ${formatDuration(metric.tstMinutes)}`}>
      <div className="bar-track"><div className="bar-fill" style={{ height: `${Math.max(2, metric.tstMinutes / max * 100)}%` }} /><div className="bar-tib" style={{ height: `${metric.tibMinutes / max * 100}%` }} /></div>
      <span>{new Date(`${entry.date}T12:00:00`).toLocaleDateString("vi-VN", { weekday: "short" })}</span>
    </div>)}</div>
    <div className="chart-legend"><span><i className="legend-tst"/> Thời gian ngủ ước tính</span><span><i className="legend-tib"/> Khoảng thời gian nằm giường</span></div>
  </div>;
}
