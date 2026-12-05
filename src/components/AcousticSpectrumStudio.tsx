"use client";

import { useEffect, useRef, useState } from "react";
import { Activity, BarChart3, Download, HelpCircle, Layers, Waves } from "lucide-react";
import { frequencyToMusicalNote } from "@/features/sound/sound-engine";
import type { FullAcousticAnalysis } from "@/features/sound/dsp-hilbert";

interface AcousticSpectrumStudioProps {
  analysis: FullAcousticAnalysis;
  beatHz: number;
  onDownloadCsv: () => void;
}

type AnalysisTab = "welch" | "bands" | "harmonics" | "spectrogram";
type SpecPalette = "warm" | "botanical" | "ocean";

const TAB_HELP: Record<AnalysisTab, string> = {
  welch: "Welch PSD chia nhỏ tín hiệu theo cửa sổ Hann để giảm nhiễu ngẫu nhiên và lộ rõ các đỉnh tần số giữa tai trái (Left) và tai phải (Right).",
  bands: "Tần số (Hz) chia thành Sub-Bass / Bass (trầm), Mid (trung) và Treble (bổng). Biên độ (dB) cho biết năng lượng tập trung ở từng dải.",
  harmonics: "F0 là tần số cơ bản quyết định cao độ nốt nhạc. Các hài âm (2·F0, 3·F0, 4·F0…) là bội số nguyên tạo nên âm sắc đặc trưng của nhạc cụ hoặc giọng hát.",
  spectrogram: "Bản đồ nhiệt Spectrogram (STFT): Trục ngang là Thời gian (giây), trục dọc là Tần số (Hz), màu sáng hơn biểu thị cường độ năng lượng (dB) lớn hơn.",
};

function buildWelchSvgPath(
  freqs: number[],
  dbs: number[],
  width: number,
  height: number,
  minF: number,
  maxF: number,
  useLog: boolean,
  minDb: number,
  maxDb: number
): string {
  if (freqs.length === 0) return "";
  const logMin = Math.log10(Math.max(20, minF));
  const logMax = Math.log10(Math.max(minF + 10, maxF));
  const parts: string[] = [];
  const step = Math.max(1, Math.floor(freqs.length / 320));

  for (let i = 0; i < freqs.length; i += step) {
    const f = freqs[i];
    if (f < minF || f > maxF) continue;
    const xRatio = useLog ? (Math.log10(Math.max(20, f)) - logMin) / (logMax - logMin) : (f - minF) / (maxF - minF);
    const x = xRatio * width;
    const clampedDb = Math.max(minDb, Math.min(maxDb, dbs[i]));
    const y = height - ((clampedDb - minDb) / (maxDb - minDb)) * height;
    parts.push(`${parts.length === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return parts.join(" ");
}

function mapHeatColor(norm: number, palette: SpecPalette): [number, number, number] {
  const t = Math.max(0, Math.min(1, norm));
  if (palette === "botanical") {
    // Deep forest -> sage -> warm gold cream
    if (t < 0.5) {
      const k = t * 2;
      return [Math.round(18 + 38 * k), Math.round(30 + 78 * k), Math.round(28 + 64 * k)];
    }
    const k = (t - 0.5) * 2;
    return [Math.round(56 + 188 * k), Math.round(108 + 114 * k), Math.round(92 + 78 * k)];
  }
  if (palette === "ocean") {
    if (t < 0.5) {
      const k = t * 2;
      return [Math.round(12 + 24 * k), Math.round(24 + 88 * k), Math.round(52 + 128 * k)];
    }
    const k = (t - 0.5) * 2;
    return [Math.round(36 + 210 * k), Math.round(112 + 130 * k), Math.round(180 + 68 * k)];
  }
  // Warm editorial Magma
  if (t < 0.45) {
    const k = t / 0.45;
    return [Math.round(24 + 124 * k), Math.round(18 + 38 * k), Math.round(34 + 54 * k)];
  }
  const k = (t - 0.45) / 0.55;
  return [Math.round(148 + 104 * k), Math.round(56 + 166 * k), Math.round(88 + 64 * k)];
}

export function AcousticSpectrumStudio({ analysis, beatHz, onDownloadCsv }: AcousticSpectrumStudioProps) {
  const [tab, setTab] = useState<AnalysisTab>("welch");
  const [showHelp, setShowHelp] = useState(false);
  const [maxFreqZoom, setMaxFreqZoom] = useState<500 | 1200 | 4000>(1200);
  const [useLogScale, setUseLogScale] = useState(false);
  const [specChannel, setSpecChannel] = useState<"left" | "right" | "split">("split");
  const [specPalette, setSpecPalette] = useState<SpecPalette>("warm");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Render real STFT Spectrogram onto HTML5 Canvas
  useEffect(() => {
    if (tab !== "spectrogram" || !canvasRef.current) return;
    const cvs = canvasRef.current;
    const ctx = cvs.getContext("2d");
    if (!ctx) return;

    const { leftDbFrames, rightDbFrames, freqsHz, minDb, maxDb } = analysis.spectrogram;
    const nFrames = leftDbFrames.length;
    const nBins = freqsHz.length;
    if (nFrames === 0 || nBins === 0) return;

    const w = cvs.width;
    const h = cvs.height;
    ctx.clearRect(0, 0, w, h);

    const drawGrid = (frames: number[][], yStart: number, yHeight: number) => {
      const colW = w / nFrames;
      const rowH = yHeight / nBins;
      for (let t = 0; t < nFrames; t++) {
        const row = frames[t];
        for (let f = 0; f < nBins; f++) {
          const norm = (row[f] - minDb) / (maxDb - minDb);
          const [r, g, b] = mapHeatColor(norm, specPalette);
          ctx.fillStyle = `rgb(${r},${g},${b})`;
          const y = yStart + yHeight - (f + 1) * rowH;
          ctx.fillRect(t * colW, y, Math.ceil(colW), Math.ceil(rowH));
        }
      }
    };

    if (specChannel === "left") {
      drawGrid(leftDbFrames, 0, h);
    } else if (specChannel === "right") {
      drawGrid(rightDbFrames, 0, h);
    } else {
      drawGrid(leftDbFrames, 0, h / 2 - 2);
      drawGrid(rightDbFrames, h / 2 + 2, h / 2 - 2);
      ctx.fillStyle = "#fffdf9";
      ctx.fillRect(0, h / 2 - 2, w, 4);
      ctx.fillStyle = "rgba(18, 22, 20, 0.72)";
      ctx.fillRect(8, 8, 120, 22);
      ctx.fillRect(8, h / 2 + 10, 145, 22);
      ctx.fillStyle = "#fffdf9";
      ctx.font = "600 11px sans-serif";
      ctx.fillText("Left Channel (L)", 14, 23);
      ctx.fillText(`Right Channel (+${beatHz} Hz)`, 14, h / 2 + 25);
    }
  }, [tab, analysis, specChannel, specPalette, beatHz]);

  const { welch, bands, harmonicsReport } = analysis;

  return (
    <div className="acoustic-studio-wrap">
      <div className="acoustic-tabs-bar">
        <div className="hotspot-bar">
          <button type="button" className={`hotspot-chip ${tab === "welch" ? "selected" : ""}`} onClick={() => setTab("welch")}>
            <Activity size={14} /> 1. Welch PSD &amp; Binaural
          </button>
          <button type="button" className={`hotspot-chip ${tab === "bands" ? "selected" : ""}`} onClick={() => setTab("bands")}>
            <BarChart3 size={14} /> 2. Bass / Mid / Treble (dB)
          </button>
          <button type="button" className={`hotspot-chip ${tab === "harmonics" ? "selected" : ""}`} onClick={() => setTab("harmonics")}>
            <Waves size={14} /> 3. F0 &amp; Hài âm (Harmonics)
          </button>
          <button type="button" className={`hotspot-chip ${tab === "spectrogram" ? "selected" : ""}`} onClick={() => setTab("spectrogram")}>
            <Layers size={14} /> 4. Spectrogram (Thời gian × Tần số)
          </button>
        </div>

        <div className="bmsep-actions">
          <button
            type="button"
            className={`q-help-btn ${showHelp ? "active" : ""}`}
            title="Giải thích nhanh biểu đồ đang xem"
            onClick={() => setShowHelp((v) => !v)}
          >
            <HelpCircle size={16} />
          </button>
          {welch.candidates.length > 0 && (
            <button type="button" className="button button-secondary" onClick={onDownloadCsv}>
              <Download size={14} /> Xuất CSV
            </button>
          )}
        </div>
      </div>

      {showHelp && <div className="inline-alert info" style={{ marginBottom: 12 }}>{TAB_HELP[tab]}</div>}

      {/* TAB 1: WELCH PSD + BINAURAL PEAKS */}
      {tab === "welch" && (
        <div className="spectrum-verifier-grid">
          <div className="spectrum-chart-box">
            <div className="acoustic-toolbar">
              <div className="spectrum-legend">
                <span><i style={{ background: "#355C50" }} /> Left</span>
                <span><i style={{ background: "#B67449" }} /> Right (+{beatHz} Hz)</span>
              </div>
              <div className="hotspot-bar">
                {([500, 1200, 4000] as const).map((z) => (
                  <button
                    type="button"
                    key={z}
                    className={`hotspot-chip ${maxFreqZoom === z ? "selected" : ""}`}
                    onClick={() => setMaxFreqZoom(z)}
                  >
                    ≤ {z} Hz
                  </button>
                ))}
                <button
                  type="button"
                  className={`hotspot-chip ${useLogScale ? "selected" : ""}`}
                  onClick={() => setUseLogScale((v) => !v)}
                >
                  {useLogScale ? "Trục Log" : "Trục Tuyến tính"}
                </button>
              </div>
            </div>

            <svg viewBox="0 0 640 220" className="spectrum-svg" role="img" aria-label="Biểu đồ phổ mật độ công suất Welch PSD">
              <rect x="0" y="0" width="640" height="220" rx="10" fill="#FAF7F2" stroke="#E6DFD5" />
              {[0.25, 0.5, 0.75].map((r) => (
                <line key={r} x1="0" y1={r * 195} x2="640" y2={r * 195} stroke="#ECE5DA" strokeDasharray="4 4" />
              ))}
              <path
                d={buildWelchSvgPath(welch.frequencies, welch.leftDb, 640, 195, 20, maxFreqZoom, useLogScale, -95, 5)}
                fill="none"
                stroke="#355C50"
                strokeWidth="2.1"
              />
              <path
                d={buildWelchSvgPath(welch.frequencies, welch.rightDb, 640, 195, 20, maxFreqZoom, useLogScale, -95, 5)}
                fill="none"
                stroke="#B67449"
                strokeWidth="1.8"
                strokeDasharray="4 2"
              />
              <text x="10" y="213" fontSize="11" fill="#6E6A63">20 Hz</text>
              <text x="290" y="213" fontSize="11" fill="#6E6A63">{Math.round(maxFreqZoom / 2)} Hz</text>
              <text x="580" y="213" fontSize="11" fill="#6E6A63">{maxFreqZoom} Hz</text>
            </svg>
          </div>

          <div className="brainwave-table-wrap">
            <table className="brainwave-table">
              <thead>
                <tr>
                  <th>Left (Hz)</th>
                  <th>Right (Hz)</th>
                  <th>Beat Δf</th>
                  <th>L / R (dB)</th>
                  <th>Dải sóng</th>
                </tr>
              </thead>
              <tbody>
                {welch.candidates.length === 0 ? (
                  <tr><td colSpan={5}>Chưa phát hiện cặp đỉnh trong khoảng 0.5–40 Hz.</td></tr>
                ) : (
                  welch.candidates.slice(0, 6).map((c, idx) => (
                    <tr key={`${c.leftFrequency}-${c.rightFrequency}-${idx}`} className={idx === 0 ? "active-band" : ""}>
                      <td>{c.leftFrequency.toFixed(2)}</td>
                      <td>{c.rightFrequency.toFixed(2)}</td>
                      <td><strong>{c.beatFrequency.toFixed(2)} Hz</strong></td>
                      <td>{c.leftPowerDb.toFixed(1)} / {c.rightPowerDb.toFixed(1)}</td>
                      <td>{c.band}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: BASS / MID / TREBLE & AMPLITUDE (dB) */}
      {tab === "bands" && (
        <div>
          <div className="sound-metrics-strip">
            <div><small>Cường độ RMS Tai trái</small><strong>{analysis.leftRmsDb} dBFS</strong></div>
            <div><small>Cường độ RMS Tai phải</small><strong>{analysis.rightRmsDb} dBFS</strong></div>
            <div><small>Đỉnh biên độ (Peak L)</small><strong>{analysis.leftPeakDb} dBFS</strong></div>
            <div><small>Đỉnh biên độ (Peak R)</small><strong>{analysis.rightPeakDb} dBFS</strong></div>
          </div>

          <div className="band-bars-grid">
            {bands.map((b) => {
              const barPct = Math.max(4, Math.min(100, Math.round(((b.leftDb + 90) / 85) * 100)));
              return (
                <div key={b.id} className="band-bar-card">
                  <div className="band-bar-head">
                    <b>{b.label}</b>
                    <span>{b.rangeLabel}</span>
                  </div>
                  <div className="band-track">
                    <div className="band-fill" style={{ width: `${barPct}%` }} />
                  </div>
                  <div className="band-bar-foot">
                    <small>L: {b.leftDb} dB · R: {b.rightDb} dB</small>
                    <strong>{b.energySharePct}% năng lượng</strong>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: FUNDAMENTAL F0 & HARMONICS */}
      {tab === "harmonics" && (
        <div>
          <div className="sound-metrics-strip">
            <div><small>Tần số cơ bản F0 (Trái)</small><strong>{harmonicsReport.f0LeftHz} Hz</strong></div>
            <div><small>Tần số cơ bản F0 (Phải)</small><strong>{harmonicsReport.f0RightHz} Hz</strong></div>
            <div><small>Cao độ nốt nhạc</small><strong>{frequencyToMusicalNote(harmonicsReport.f0LeftHz)}</strong></div>
            <div><small>Độ dịch hài âm</small><strong>+{beatHz} Hz đều các bậc</strong></div>
          </div>

          <p className="side-description" style={{ marginBottom: 10 }}>{harmonicsReport.timbreSummary}</p>

          <div className="brainwave-table-wrap">
            <table className="brainwave-table">
              <thead>
                <tr>
                  <th>Bậc hài âm</th>
                  <th>Tai trái (Hz)</th>
                  <th>Tai phải (Hz)</th>
                  <th>Độ lệch Δf</th>
                  <th>Cường độ L / R (dB)</th>
                </tr>
              </thead>
              <tbody>
                {harmonicsReport.harmonics.map((h) => (
                  <tr key={h.order} className={h.order === 1 ? "active-band" : ""}>
                    <td><strong>{h.label}</strong></td>
                    <td>{h.leftHz} Hz</td>
                    <td>{h.rightHz} Hz</td>
                    <td>{h.shiftHz} Hz</td>
                    <td>{h.leftDb} / {h.rightDb} dB</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: STFT SPECTROGRAM HEATMAP */}
      {tab === "spectrogram" && (
        <div>
          <div className="acoustic-toolbar" style={{ marginBottom: 10 }}>
            <div className="hotspot-bar">
              {(["split", "left", "right"] as const).map((ch) => (
                <button
                  type="button"
                  key={ch}
                  className={`hotspot-chip ${specChannel === ch ? "selected" : ""}`}
                  onClick={() => setSpecChannel(ch)}
                >
                  {ch === "split" ? "Tách đôi L / R" : ch === "left" ? "Chỉ kênh Trái" : "Chỉ kênh Phải"}
                </button>
              ))}
            </div>
            <div className="hotspot-bar">
              {([
                { id: "warm", label: "Màu Ấm (Magma)" },
                { id: "botanical", label: "Màu Rừng (Sage)" },
                { id: "ocean", label: "Màu Biển (Ocean)" },
              ] as const).map((pal) => (
                <button
                  type="button"
                  key={pal.id}
                  className={`hotspot-chip ${specPalette === pal.id ? "selected" : ""}`}
                  onClick={() => setSpecPalette(pal.id)}
                >
                  {pal.label}
                </button>
              ))}
            </div>
          </div>

          <div className="spectrogram-canvas-wrap">
            <canvas ref={canvasRef} width={720} height={260} className="spectrogram-canvas" />
            <div className="spectrogram-axes">
              <span>Trục ngang: Thời gian (0 → {analysis.spectrogram.timesSec[analysis.spectrogram.timesSec.length - 1] ?? 16}s)</span>
              <span>Trục dọc: Tần số (0 → 2000 Hz) · Màu sáng = Cường độ (dB) cao</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
