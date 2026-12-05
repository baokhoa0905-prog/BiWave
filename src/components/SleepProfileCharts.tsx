"use client";

import type { AssessmentRecord, SomaticMarker } from "@/types";
import { formatClockMinute } from "@/core/circadian";

export interface SevenAxisInput {
  psqiScore?: number;
  solMinutes: number | null;
  tstMinutes: number | null;
  sePercent: number | null;
  wasoMinutes: number | null;
  essScore?: number;
  dbasMean?: number;
}

/**
 * Chart A: 7-Axis Sleep Component Profile (Pure SVG, zero external dependencies).
 * Visualizes normalized burden/health indices while preserving original raw values
 * in labels — never merging heterogeneous scales into a single diagnostic score.
 */
export function SevenAxisRadarChart({ input }: { input: SevenAxisInput }) {
  const axes = [
    {
      label: "PSQI",
      raw: input.psqiScore !== undefined ? `${input.psqiScore}/21` : "—",
      // Higher % on radar = better sleep health (0..100)
      pct: input.psqiScore !== undefined ? Math.max(0, 100 - (input.psqiScore / 21) * 100) : 0,
    },
    {
      label: "SOL",
      raw: input.solMinutes !== null ? `${Math.round(input.solMinutes)}p` : "—",
      pct: input.solMinutes !== null ? Math.max(0, 100 - Math.min(90, input.solMinutes) / 0.9) : 0,
    },
    {
      label: "TST",
      raw: input.tstMinutes !== null ? `${(input.tstMinutes / 60).toFixed(1)}g` : "—",
      pct: input.tstMinutes !== null ? Math.min(100, (input.tstMinutes / 480) * 100) : 0,
    },
    {
      label: "SE%",
      raw: input.sePercent !== null ? `${input.sePercent.toFixed(0)}%` : "—",
      pct: input.sePercent !== null ? Math.min(100, Math.max(0, input.sePercent)) : 0,
    },
    {
      label: "WASO",
      raw: input.wasoMinutes !== null ? `${Math.round(input.wasoMinutes)}p` : "—",
      pct: input.wasoMinutes !== null ? Math.max(0, 100 - Math.min(90, input.wasoMinutes) / 0.9) : 0,
    },
    {
      label: "ESS",
      raw: input.essScore !== undefined ? `${input.essScore}/24` : "—",
      pct: input.essScore !== undefined ? Math.max(0, 100 - (input.essScore / 24) * 100) : 0,
    },
    {
      label: "DBAS-16",
      raw: input.dbasMean !== undefined ? `${input.dbasMean}/10` : "—",
      pct: input.dbasMean !== undefined ? Math.max(0, 100 - (input.dbasMean / 10) * 100) : 0,
    },
  ];

  const cx = 175;
  const cy = 140;
  const r = 92;
  const n = axes.length;
  const angle = (i: number) => (i * 2 * Math.PI) / n - Math.PI / 2;

  const polygonPoints = axes
    .map((a, i) => {
      const dist = (a.pct / 100) * r;
      return `${cx + dist * Math.cos(angle(i))},${cy + dist * Math.sin(angle(i))}`;
    })
    .join(" ");

  return (
    <div className="chart-svg-wrap">
      <svg viewBox="0 0 350 280" width="100%" style={{ maxWidth: 360 }} role="img" aria-label="Biểu đồ Radar 7 trục hồ sơ giấc ngủ">
        {[0.25, 0.5, 0.75, 1].map((lv) => (
          <polygon
            key={lv}
            points={axes.map((_, i) => `${cx + r * lv * Math.cos(angle(i))},${cy + r * lv * Math.sin(angle(i))}`).join(" ")}
            fill="none"
            stroke="#e2ebf4"
            strokeWidth="1"
          />
        ))}
        {axes.map((_, i) => (
          <line key={i} x1={cx} y1={cy} x2={cx + r * Math.cos(angle(i))} y2={cy + r * Math.sin(angle(i))} stroke="#d5e1ee" strokeWidth="1" />
        ))}
        <polygon points={polygonPoints} fill="rgba(59,110,165,0.22)" stroke="#3b6ea5" strokeWidth="2.2" />
        {axes.map((a, i) => {
          const dist = (a.pct / 100) * r;
          const px = cx + dist * Math.cos(angle(i));
          const py = cy + dist * Math.sin(angle(i));
          const lx = cx + (r + 28) * Math.cos(angle(i));
          const ly = cy + (r + 20) * Math.sin(angle(i));
          return (
            <g key={a.label}>
              <circle cx={px} cy={py} r="3.5" fill="#3b6ea5" />
              <text x={lx} y={ly} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#2c4460">
                {a.label}
              </text>
              <text x={lx} y={ly + 11} textAnchor="middle" fontSize="8.5" fill="#6f8297">
                {a.raw}
              </text>
            </g>
          );
        })}
      </svg>
      <small className="method-small">
        Mỗi trục chuẩn hóa hướng ra ngoài = thuận lợi hơn (0–100%), luôn hiển thị kèm giá trị gốc từng thang đo; không gộp thành một điểm chẩn đoán chung.
      </small>
    </div>
  );
}

/**
 * Chart B: Circadian Phase & Raw Social Jetlag Comparison (Workday vs Free-day).
 */
export function CircadianPhaseChart({
  workdayMidpoint,
  freeDayMidpoint,
  rawDiffMinutes,
  rmeqRecord,
}: {
  workdayMidpoint: number | null;
  freeDayMidpoint: number | null;
  rawDiffMinutes: number | null;
  rmeqRecord?: AssessmentRecord;
}) {
  // Map 21:00 (1260) -> 12:00 next day (2160) onto 0..100%
  const toPct = (min: number | null) => {
    if (min === null) return null;
    const shifted = min < 720 ? min + 1440 : min; // roll early AM after midnight
    const clamped = Math.max(1260, Math.min(2160, shifted));
    return ((clamped - 1260) / 900) * 100;
  };
  const wPct = toPct(workdayMidpoint);
  const fPct = toPct(freeDayMidpoint);

  return (
    <div className="circadian-phase-box">
      <div className="phase-axis-labels">
        <span>21:00</span><span>00:00</span><span>03:00</span><span>06:00</span><span>09:00</span><span>12:00</span>
      </div>
      <div className="phase-row">
        <small>Ngày lịch cố định</small>
        <div className="phase-track">
          {wPct !== null && <div className="phase-marker work" style={{ left: `${wPct}%` }} title={formatClockMinute(workdayMidpoint)} />}
        </div>
        <b>{formatClockMinute(workdayMidpoint)}</b>
      </div>
      <div className="phase-row">
        <small>Ngày tự do</small>
        <div className="phase-track">
          {fPct !== null && <div className="phase-marker free" style={{ left: `${fPct}%` }} title={formatClockMinute(freeDayMidpoint)} />}
        </div>
        <b>{formatClockMinute(freeDayMidpoint)}</b>
      </div>
      <div className="phase-summary-strip">
        <span>Lệch trung điểm thô: <b>{rawDiffMinutes !== null ? `${Math.round(rawDiffMinutes)} phút` : "Chưa đủ dữ liệu"}</b></span>
        <span>rMEQ Chronotype: <b>{rmeqRecord?.clinicalBand ?? "Chưa đánh giá"}</b></span>
      </div>
    </div>
  );
}

/**
 * Chart D: 2x2 Arousal & Sleep Pattern Matrix (Educational / Non-Diagnostic).
 * X-axis: Cognitive Load (DBAS-16 / ISI) | Y-axis: Somatic Arousal Load (Somatic Map / WASO).
 */
export function TwoByTwoPatternMatrix({
  dbasMean,
  isiScore,
  somaticMarkers,
  averageWaso,
}: {
  dbasMean?: number;
  isiScore?: number;
  somaticMarkers: SomaticMarker[];
  averageWaso: number | null;
}) {
  // X: Cognitive load 0..100
  const cogScore =
    dbasMean !== undefined
      ? Math.min(100, (dbasMean / 10) * 100)
      : isiScore !== undefined
        ? Math.min(100, (isiScore / 28) * 100)
        : 30;

  // Y: Somatic arousal load 0..100
  const markerLoad = Math.min(100, somaticMarkers.reduce((s, m) => s + m.intensity * 12, 0));
  const wasoLoad = averageWaso !== null ? Math.min(100, (averageWaso / 60) * 100) : 0;
  const somScore = somaticMarkers.length > 0 ? Math.max(markerLoad, wasoLoad) : wasoLoad || 25;

  const highCog = cogScore >= 50;
  const highSom = somScore >= 50;

  const recommendedRoom =
    highCog && highSom
      ? "Ưu tiên kết hợp Phòng 2 (Liminal Down-Regulation) + Phòng 3 (Cognitive Observatory)"
      : highCog
        ? "Gợi ý khám phá trước: Phòng 3 · Cognitive Reframing Observatory"
        : highSom
          ? "Gợi ý khám phá trước: Phòng 2 · Liminal Down-Regulation Chamber (PMR & Thở nhịp)"
          : "Gợi ý khám phá trước: Phòng 1 · Stimulus Control Room (Duy trì môi trường ngủ tối ưu)";

  const px = 36 + (cogScore / 100) * 208;
  const py = 204 - (somScore / 100) * 168;

  return (
    <div className="matrix-wrap">
      <svg viewBox="0 0 280 236" width="100%" style={{ maxWidth: 320 }} role="img" aria-label="Ma trận 2x2 Kích hoạt Nhận thức và Cơ thể">
        <rect x="36" y="36" width="104" height="84" fill="#eef6fc" stroke="#d5e3f0" />
        <rect x="140" y="36" width="104" height="84" fill="#fff2eb" stroke="#f0d6c8" />
        <rect x="36" y="120" width="104" height="84" fill="#edf8f2" stroke="#cde8d8" />
        <rect x="140" y="120" width="104" height="84" fill="#fff8ea" stroke="#eedcb8" />
        <text x="88" y="54" textAnchor="middle" fontSize="8" fontWeight="700" fill="#3a6088">Ưu thế Cơ thể</text>
        <text x="192" y="54" textAnchor="middle" fontSize="8" fontWeight="700" fill="#a84928">Kích hoạt Kép</text>
        <text x="88" y="196" textAnchor="middle" fontSize="8" fontWeight="700" fill="#236b4b">Ổn định / Hành vi</text>
        <text x="192" y="196" textAnchor="middle" fontSize="8" fontWeight="700" fill="#8f631f">Ưu thế Nhận thức</text>
        <circle cx={px} cy={py} r="7" fill="#2e5887" stroke="#fff" strokeWidth="2" />
        <text x="140" y="224" textAnchor="middle" fontSize="9" fontWeight="700" fill="#465e78">Trục hoành: Gánh nặng Nhận thức (DBAS-16 / ISI) →</text>
        <text x="14" y="120" textAnchor="middle" fontSize="9" fontWeight="700" fill="#465e78" transform="rotate(-90 14 120)">Kích hoạt Cơ thể (Somatic / WASO) →</text>
      </svg>
      <div className="inline-alert info" style={{ marginTop: 8 }}>
        <b>Định hướng mô-đun giáo dục 3D:</b> {recommendedRoom}. (Biểu đồ mô tả mẫu tự báo cáo, không phải phân loại bệnh lý.)
      </div>
    </div>
  );
}
