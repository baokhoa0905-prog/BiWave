"use client";

import { useState } from "react";

function minuteOfDay(value: string) {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
}
function point(hour: number, radius: number) {
  const angle = (hour / 24) * Math.PI * 2 - Math.PI / 2;
  return { x: 130 + Math.cos(angle) * radius, y: 130 + Math.sin(angle) * radius };
}
function arcPath(start: number, end: number, radius: number) {
  const s = point(start / 60, radius); const e = point(end / 60, radius);
  const span = end - start;
  const large = span > 720 ? 1 : 0;
  return `M ${s.x} ${s.y} A ${radius} ${radius} 0 ${large} 1 ${e.x} ${e.y}`;
}

export function RadialSleepClock() {
  const [bed, setBed] = useState("22:50");
  const [attempt, setAttempt] = useState("23:00");
  const [onset, setOnset] = useState("23:30");
  const [wake, setWake] = useState("06:30");
  const [out, setOut] = useState("06:45");
  const b0 = minuteOfDay(bed); const a = minuteOfDay(attempt); let bedStart = b0; let attemptAt = a; while (attemptAt < bedStart) attemptAt += 1440; let o = minuteOfDay(onset); let w = minuteOfDay(wake); let b = minuteOfDay(out);
  while (o < attemptAt) o += 1440; while (w < o) w += 1440; while (b < w) b += 1440;
  const marks = [{ label: "Lên giường", value: bedStart }, { label: "Bắt đầu cố gắng ngủ", value: attemptAt }, { label: "Ước tính ngủ", value: o }, { label: "Thức giấc cuối", value: w }, { label: "Rời giường", value: b }];
  return <div className="radial-clock-layout"><div className="radial-visual"><svg viewBox="0 0 260 260" role="img" aria-label="Đồng hồ vòng tròn 24 giờ thể hiện mốc ngủ"><circle cx="130" cy="130" r="99" className="clock-ring-bg"/><circle cx="130" cy="130" r="81" className="clock-ring-inner"/>{Array.from({ length: 24 }, (_, i) => { const p1 = point(i, 102); const p2 = point(i, i % 6 === 0 ? 91 : 96); return <line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} className={i % 6 === 0 ? "clock-major-tick" : "clock-tick"}/>; })}<path d={arcPath(bedStart, attemptAt, 88)} className="clock-presleep-arc"/><path d={arcPath(attemptAt, o, 88)} className="clock-sol-arc"/><path d={arcPath(o, w, 88)} className="clock-sleep-arc"/><path d={arcPath(w, b, 88)} className="clock-wake-arc"/><text x="130" y="122" textAnchor="middle" className="clock-center-label">24H</text><text x="130" y="144" textAnchor="middle" className="clock-center-sub">SLEEP CYCLE</text>{[0, 6, 12, 18].map((h) => { const p = point(h, 116); return <text key={h} x={p.x} y={p.y + 4} textAnchor="middle" className="clock-hour">{h.toString().padStart(2, "0")}</text>; })}</svg><div className="clock-legend"><span><i className="presleep-dot"/> Trước khi cố gắng ngủ</span><span><i className="sol-dot"/> SOL</span><span><i className="sleep-dot"/> Khoảng ngủ</span><span><i className="wake-dot"/> Thức cuối</span></div></div><div className="radial-controls"><label className="field"><span>Thời điểm lên giường</span><input type="time" value={bed} onChange={(e) => setBed(e.target.value)}/></label><label className="field"><span>Bắt đầu cố gắng ngủ</span><input type="time" value={attempt} onChange={(e) => setAttempt(e.target.value)}/></label><label className="field"><span>Ước tính bắt đầu ngủ</span><input type="time" value={onset} onChange={(e) => setOnset(e.target.value)}/></label><label className="field"><span>Thức giấc cuối</span><input type="time" value={wake} onChange={(e) => setWake(e.target.value)}/></label><label className="field"><span>Rời giường</span><input type="time" value={out} onChange={(e) => setOut(e.target.value)}/></label><small>Minh họa các mốc giờ do người dùng nhập. Không phải phép đo tự động hoặc công cụ chẩn đoán.</small></div></div>;
}
