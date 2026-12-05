import type { ReactNode } from "react";

export function MetricCard({ label, value, unit, hint, icon, tone = "blue" }: { label: string; value: string; unit?: string; hint?: string; icon: ReactNode; tone?: "blue" | "violet" | "mint" | "amber" }) {
  return <div className="metric-card"><div className={`metric-icon ${tone}`}>{icon}</div><div className="metric-label">{label}</div><div className="metric-value">{value}<small>{unit}</small></div>{hint && <div className="metric-hint">{hint}</div>}</div>;
}
