"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, ShieldAlert } from "lucide-react";
import { Card } from "./AppShell";
import { addAssessment } from "@/core/storage";
import { useBiWaveData } from "@/core/use-biwave-data";
import {
  DBAS16_CITATION,
  DBAS16_ID,
  DBAS16_ITEMS,
  DBAS16_SOURCE_URL,
  DBAS16_VERSION,
  DBAS_SUBSCALES,
  downloadDbas16Csv,
  scoreDbas16,
  type Dbas16Responses,
} from "@/features/assessments/clinical-scales/dbas16";
import {
  IRLSSG_CITATION,
  IRLSSG_CRITERIA,
  IRLSSG_ID,
  IRLSSG_SOURCE_URL,
  IRLSSG_VERSION,
  downloadIrlssgCsv,
  scoreIrlssg,
  type IrlssgResponses,
} from "@/features/assessments/clinical-scales/irlssg";

function DbasRadarSvg({ values }: { values: { label: string; score: number }[] }) {
  const cx = 140;
  const cy = 120;
  const r = 76;
  const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];

  const pt = (val: number, idx: number) => {
    const ratio = Math.max(0, Math.min(10, val)) / 10;
    const a = angles[idx];
    return `${cx + r * ratio * Math.cos(a)},${cy + r * ratio * Math.sin(a)}`;
  };

  const poly = values.map((v, i) => pt(v.score, i)).join(" ");

  return (
    <svg viewBox="0 0 280 240" width="260" height="220" role="img" aria-label="Biểu đồ mạng nhện 4 trục DBAS-16">
      {[0.25, 0.5, 0.75, 1].map((lv) => (
        <polygon
          key={lv}
          points={angles.map((a) => `${cx + r * lv * Math.cos(a)},${cy + r * lv * Math.sin(a)}`).join(" ")}
          fill="none"
          stroke="#dfe8f2"
          strokeWidth="1"
        />
      ))}
      {angles.map((a, i) => (
        <line key={i} x1={cx} y1={cy} x2={cx + r * Math.cos(a)} y2={cy + r * Math.sin(a)} stroke="#d5e1ee" strokeWidth="1" />
      ))}
      <polygon points={poly} fill="rgba(75,116,159,0.22)" stroke="#3d6b9c" strokeWidth="2" />
      {values.map((v, i) => {
        const a = angles[i];
        const lx = cx + (r + 26) * Math.cos(a);
        const ly = cy + (r + 18) * Math.sin(a);
        return (
          <text key={v.label} x={lx} y={ly} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#354f6c">
            {v.label} ({v.score.toFixed(1)})
          </text>
        );
      })}
    </svg>
  );
}

export function Dbas16Panel() {
  const { data, update } = useBiWaveData();
  const [responses, setResponses] = useState<Dbas16Responses>({});
  const [msg, setMsg] = useState("");
  const result = useMemo(() => scoreDbas16(responses), [responses]);
  const savedCount = data.assessmentRecords.filter((r) => r.instrumentId === DBAS16_ID).length;

  function save() {
    if (!result.isComplete || result.meanScore === null) return;
    const breakdown: Record<string, number | null> = {};
    for (const s of result.subscales) breakdown[s.id] = s.meanScore;

    update((curr) =>
      addAssessment(curr, {
        id: crypto.randomUUID(),
        instrumentId: DBAS16_ID,
        instrumentVersion: DBAS16_VERSION,
        completedAt: new Date().toISOString(),
        recallPeriodLabel: "Niềm tin và thái độ hiện tại về giấc ngủ",
        translationStatus: "working_translation",
        completionStatus: "complete",
        responses: Object.fromEntries(DBAS16_ITEMS.map((i) => [i.id, responses[i.id] as number])),
        score: result.meanScore ?? undefined,
        scoreBreakdown: breakdown,
        clinicalBand: result.clinicalBand ?? undefined,
        clinicalRiskLevel: result.clinicalRiskLevel,
        scoreLabel: `${result.clinicalBand}`,
        methodologyNote: result.interpretation,
      }),
    );
    setMsg("Đã lưu bản ghi DBAS-16 (4 trục chuẩn Morin et al., 2007) trên thiết bị.");
  }

  return (
    <Card className="sci8-card">
      <div className="card-heading sci8-heading">
        <div>
          <div className="eyebrow">TIER 3 · SUB-ACUTE &amp; CBT-I CORE · DBAS-16 (MORIN ET AL., 2007)</div>
          <h3>DBAS-16 · Thang đo Niềm tin &amp; Thái độ về Giấc ngủ</h3>
          <p>
            16 phát biểu đo lường mức độ đồng tình (0 = Hoàn toàn không đồng ý → 10 = Hoàn toàn đồng ý)
            theo đúng 4 yếu tố cấu trúc gốc: Hậu quả mất ngủ, Lo lắng/Bất lực, Kỳ vọng giấc ngủ và Thuốc ngủ.
          </p>
        </div>
        <span className="status-pill status-live">Đã mở khóa · 4 Trục chuẩn</span>
      </div>

      <div className="sci8-progress-row">
        <span>Tiến độ hoàn thành</span>
        <b>{result.answered}/{result.total}</b>
      </div>
      <div className="bmsep-progress-track">
        <div className="bmsep-progress-value" style={{ width: `${(result.answered / result.total) * 100}%` }} />
      </div>

      {DBAS16_ITEMS.map((item) => {
        const val = responses[item.id];
        return (
          <fieldset className="sci8-item" key={item.id}>
            <legend>
              <span className="bmsep-item-number">{String(item.number).padStart(2, "0")}</span>
              <span className="bmsep-item-copy">
                <strong>[{DBAS_SUBSCALES[item.subscale].label}] {item.prompt}</strong>
                <small>* {item.description}</small>
              </span>
            </legend>
            <div className="dbas-slider-row">
              <span className="dbas-anchor">0 · Không đồng ý</span>
              <input
                type="range"
                min={0}
                max={10}
                step={1}
                value={val ?? 5}
                onChange={(e) => {
                  setResponses((c) => ({ ...c, [item.id]: Number(e.target.value) }));
                  setMsg("");
                }}
              />
              <span className="dbas-anchor">10 · Rất đồng ý</span>
              <button
                type="button"
                className={`dbas-val-pill ${val !== undefined ? "answered" : ""}`}
                onClick={() => {
                  if (val === undefined) setResponses((c) => ({ ...c, [item.id]: 5 }));
                }}
              >
                {val !== undefined ? `${val}/10` : "Chạm để chọn"}
              </button>
            </div>
          </fieldset>
        );
      })}

      <div className="psqi-components-box">
        <div className="psqi-components-head">
          <div>
            <small>COGNITIVE BELIEFS RADAR · 4 VALIDATED SUBSCALES (MORIN ET AL., 2007)</small>
            <h4>Hồ sơ 4 trục niềm tin về giấc ngủ</h4>
          </div>
          <div className={`risk-badge risk-${result.clinicalRiskLevel}`}>
            {result.meanScore !== null ? `TB DBAS-16: ${result.meanScore}/10` : "Đang điền"}
          </div>
        </div>
        <div className="dbas-radar-layout">
          <DbasRadarSvg
            values={result.subscales.map((s) => ({
              label: s.label.split(" ")[0] + (s.id === "worry_helplessness" ? "/Bất lực" : ""),
              score: s.meanScore ?? 0,
            }))}
          />
          <div className="psqi-component-grid" style={{ flex: 1 }}>
            {result.subscales.map((s) => (
              <div className="psqi-component-card" key={s.id}>
                <div className="psqi-comp-top">
                  <span className="psqi-comp-id">{s.answered}/{s.total} mục</span>
                  <strong>{s.meanScore !== null ? `${s.meanScore}/10` : "—"}</strong>
                </div>
                <b>{s.label}</b>
                <small>{s.englishLabel}</small>
              </div>
            ))}
          </div>
        </div>
        {result.isComplete && (
          <div className="psqi-interpretation">
            <b>{result.clinicalBand}</b>
            <p>{result.interpretation}</p>
          </div>
        )}
      </div>

      <div className="sci8-footer">
        <div>
          <b>{savedCount} bản ghi DBAS-16 trên thiết bị</b>
          <small>Ngưỡng tham chiếu Carney et al. (2010): TB &gt; 3.8 gợi ý niềm tin chưa có lợi ở mức đáng chú ý.</small>
        </div>
        <div className="bmsep-actions">
          {savedCount > 0 && (
            <button className="button button-secondary" type="button" onClick={() => downloadDbas16Csv(data.assessmentRecords)}>
              <Download size={15} /> Xuất CSV
            </button>
          )}
          <button className="button button-primary" type="button" onClick={save} disabled={!result.isComplete}>
            <CheckCircle2 size={16} /> Lưu bản ghi DBAS-16
          </button>
        </div>
      </div>
      {msg && <div className="inline-alert info">{msg}</div>}
      <div className="sci8-attribution">
        <ShieldAlert size={15} />
        <span>{DBAS16_CITATION} <a href={DBAS16_SOURCE_URL} target="_blank" rel="noreferrer">Bài báo gốc (DOI)</a>.</span>
      </div>
    </Card>
  );
}

export function IrlssgPanel() {
  const { data, update } = useBiWaveData();
  const [responses, setResponses] = useState<IrlssgResponses>({});
  const [msg, setMsg] = useState("");
  const result = useMemo(() => scoreIrlssg(responses), [responses]);
  const savedCount = data.assessmentRecords.filter((r) => r.instrumentId === IRLSSG_ID).length;

  function save() {
    if (!result.isComplete) return;
    update((curr) =>
      addAssessment(curr, {
        id: crypto.randomUUID(),
        instrumentId: IRLSSG_ID,
        instrumentVersion: IRLSSG_VERSION,
        completedAt: new Date().toISOString(),
        recallPeriodLabel: "Triệu chứng hiện tại / diễn tiến",
        translationStatus: "working_translation",
        completionStatus: "complete",
        responses: Object.fromEntries(IRLSSG_CRITERIA.map((c) => [c.id, Boolean(responses[c.id])])),
        score: result.coreCriteriaMetCount,
        scoreBreakdown: { coreMet: result.coreCriteriaMetCount, allFiveMet: result.allFiveMet ? 1 : 0 },
        clinicalBand: result.clinicalBand ?? undefined,
        clinicalRiskLevel: result.clinicalRiskLevel,
        scoreLabel: `${result.clinicalBand}`,
        methodologyNote: result.interpretation,
      }),
    );
    setMsg("Đã lưu bản ghi tiêu chí nhận diện triệu chứng IRLSSG trên thiết bị.");
  }

  return (
    <Card className="sci8-card">
      <div className="card-heading sci8-heading">
        <div>
          <div className="eyebrow">TIER 5 · SPECIALIZED SCREENING · IRLSSG CONSENSUS CRITERIA (2014)</div>
          <h3>IRLSSG · Khung 5 Tiêu chí Nhận diện Triệu chứng Chân không yên (RLS/WED)</h3>
          <p>
            Bộ tiêu chí nhận diện triệu chứng hỗ trợ sàng lọc loại trừ trước khi áp dụng CBT-I đơn thuần.
            Không phải bài tự chẩn đoán — Tiêu chí 5 luôn yêu cầu bác sĩ loại trừ các nguyên nhân giả RLS.
          </p>
        </div>
        <span className="status-pill status-live">Clinical Safety Gatekeeper</span>
      </div>

      {IRLSSG_CRITERIA.map((item) => (
        <fieldset className="sci8-item" key={item.id}>
          <legend>
            <span className="bmsep-item-number">{item.code}</span>
            <span className="bmsep-item-copy">
              <strong>{item.prompt}</strong>
              <small>* {item.description}</small>
            </span>
          </legend>
          <div className="psqi-options-2">
            <button
              type="button"
              className={`sci8-option ${responses[item.id] === true ? "selected" : ""}`}
              onClick={() => {
                setResponses((c) => ({ ...c, [item.id]: true }));
                setMsg("");
              }}
            >
              <span>Có</span>
              <small>Phù hợp mô tả</small>
            </button>
            <button
              type="button"
              className={`sci8-option ${responses[item.id] === false ? "selected" : ""}`}
              onClick={() => {
                setResponses((c) => ({ ...c, [item.id]: false }));
                setMsg("");
              }}
            >
              <span>Không</span>
              <small>Không phù hợp</small>
            </button>
          </div>
        </fieldset>
      ))}

      {result.referralFlag && (
        <div className="inline-alert error" style={{ marginTop: 12 }}>
          <AlertTriangle size={16} /> Clinical Safety Gatekeeper: Ghi nhận đủ 4/4 tiêu chí triệu chứng cốt lõi IRLSSG. CBT-I đơn thuần không thay thế thăm khám chuyên khoa Thần kinh/Giấc ngủ để phân biệt nguyên nhân giả RLS và đánh giá chỉ số sắt/ferritin.
        </div>
      )}

      {result.isComplete && (
        <div className="sci8-score-preview">
          <div>
            <small>{result.clinicalBand}</small>
            <strong>{result.coreCriteriaMetCount}/4 cốt lõi</strong>
          </div>
          <p>{result.interpretation}</p>
        </div>
      )}

      <div className="sci8-footer">
        <div>
          <b>{savedCount} bản ghi IRLSSG trên thiết bị</b>
          <small>Đồng thuận quốc tế IRLSSG 2014 (Allen et al.) — định danh là khung sàng lọc triệu chứng cần bác sĩ xác nhận.</small>
        </div>
        <div className="bmsep-actions">
          {savedCount > 0 && (
            <button className="button button-secondary" type="button" onClick={() => downloadIrlssgCsv(data.assessmentRecords)}>
              <Download size={15} /> Xuất CSV
            </button>
          )}
          <button className="button button-primary" type="button" onClick={save} disabled={!result.isComplete}>
            <CheckCircle2 size={16} /> Lưu bản ghi IRLSSG
          </button>
        </div>
      </div>
      {msg && <div className="inline-alert info">{msg}</div>}
      <div className="sci8-attribution">
        <ShieldAlert size={15} />
        <span>{IRLSSG_CITATION} <a href={IRLSSG_SOURCE_URL} target="_blank" rel="noreferrer">Bài báo gốc (DOI)</a>.</span>
      </div>
    </Card>
  );
}
