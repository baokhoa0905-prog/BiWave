"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Calculator, CheckCircle2, Download, Info, ShieldAlert } from "lucide-react";
import { Card } from "./AppShell";
import { addAssessment } from "@/core/storage";
import { useBiWaveData } from "@/core/use-biwave-data";
import {
  ISI_CITATION,
  ISI_ID,
  ISI_ITEMS,
  ISI_RECALL_DAYS,
  ISI_SOURCE_URL,
  ISI_VERSION,
  downloadIsiCsv,
  scoreIsi,
  type IsiResponses,
} from "@/features/assessments/clinical-scales/isi";
import {
  ESS_CITATION,
  ESS_ID,
  ESS_ITEMS,
  ESS_OPTIONS,
  ESS_SOURCE_URL,
  ESS_VERSION,
  downloadEssCsv,
  scoreEss,
  type EssResponses,
} from "@/features/assessments/clinical-scales/ess";
import {
  STOP_BANG_CITATION,
  STOP_BANG_ID,
  STOP_BANG_ITEMS,
  STOP_BANG_SOURCE_URL,
  STOP_BANG_VERSION,
  downloadStopBangCsv,
  scoreStopBang,
  type StopBangResponses,
} from "@/features/assessments/clinical-scales/stop-bang";
import {
  PHQ4_CITATION,
  PHQ4_ID,
  PHQ4_ITEMS,
  PHQ4_OPTIONS,
  PHQ4_RECALL_DAYS,
  PHQ4_SOURCE_URL,
  PHQ4_VERSION,
  downloadPhq4Csv,
  scorePhq4,
  type Phq4Responses,
} from "@/features/assessments/clinical-scales/phq4";
import {
  RMEQ_CITATION,
  RMEQ_ID,
  RMEQ_ITEMS,
  RMEQ_SOURCE_URL,
  RMEQ_VERSION,
  downloadRmeqCsv,
  scoreRmeq,
  type RmeqResponses,
} from "@/features/assessments/clinical-scales/rmeq";
import {
  KSS_CITATION,
  KSS_ID,
  KSS_LEVELS,
  KSS_SOURCE_URL,
  KSS_VERSION,
  downloadKssCsv,
  scoreKss,
} from "@/features/assessments/clinical-scales/kss";

export function IsiPanel() {
  const { data, update } = useBiWaveData();
  const [responses, setResponses] = useState<IsiResponses>({});
  const [msg, setMsg] = useState("");
  const result = useMemo(() => scoreIsi(responses), [responses]);
  const savedCount = data.assessmentRecords.filter((r) => r.instrumentId === ISI_ID).length;

  function save() {
    if (!result.isComplete || result.totalScore === null) return;
    update((curr) =>
      addAssessment(curr, {
        id: crypto.randomUUID(),
        instrumentId: ISI_ID,
        instrumentVersion: ISI_VERSION,
        completedAt: new Date().toISOString(),
        recallPeriodDays: ISI_RECALL_DAYS,
        recallPeriodLabel: "2 tuần vừa qua",
        translationStatus: "working_translation",
        completionStatus: "complete",
        responses: Object.fromEntries(ISI_ITEMS.map((i) => [i.id, responses[i.id] as number])),
        score: result.totalScore ?? undefined,
        clinicalBand: result.clinicalBand ?? undefined,
        clinicalRiskLevel: result.clinicalRiskLevel,
        scoreLabel: `${result.clinicalBand} · ISI ${result.totalScore}/28`,
        methodologyNote: result.interpretation,
      }),
    );
    setMsg("Đã lưu bản ghi ISI trên thiết bị này.");
  }

  return (
    <Card className="sci8-card">
      <div className="card-heading sci8-heading">
        <div>
          <div className="eyebrow">INSOMNIA SEVERITY INDEX · 7 ITEMS · PAST 2 WEEKS</div>
          <h3>ISI · Chỉ số Mức độ Nghiêm trọng của Mất ngủ</h3>
          <p>Định lượng triệu chứng mất ngủ ban đêm và mức độ cản trở chức năng ban ngày trong 2 tuần vừa qua (0–28 điểm).</p>
        </div>
        <span className="status-pill status-live">Đã mở khóa · Chuẩn lâm sàng</span>
      </div>
      <div className="sci8-progress-row">
        <span>Tiến độ hoàn thành</span>
        <b>{result.answered}/{result.total}</b>
      </div>
      <div className="bmsep-progress-track">
        <div className="bmsep-progress-value" style={{ width: `${(result.answered / result.total) * 100}%` }} />
      </div>

      {ISI_ITEMS.map((item) => (
        <fieldset className="sci8-item" key={item.id}>
          <legend>
            <span className="bmsep-item-number">{item.code}</span>
            <span className="bmsep-item-copy">
              <strong>{item.prompt}</strong>
              <small>* {item.description}</small>
            </span>
          </legend>
          <div className="sci8-options">
            {item.options.map((opt) => (
              <button
                type="button"
                key={opt.value}
                className={`sci8-option ${responses[item.id] === opt.value ? "selected" : ""}`}
                onClick={() => {
                  setResponses((c) => ({ ...c, [item.id]: opt.value }));
                  setMsg("");
                }}
              >
                <span>{opt.label}</span>
                <small>{opt.value} điểm</small>
              </button>
            ))}
          </div>
        </fieldset>
      ))}

      {result.isComplete && (
        <div className="sci8-score-preview">
          <div>
            <small>{result.clinicalBand}</small>
            <strong>{result.totalScore}/28</strong>
          </div>
          <p>{result.interpretation}</p>
        </div>
      )}

      <div className="sci8-footer">
        <div>
          <b>{savedCount} bản ghi ISI trên thiết bị</b>
          <small>0–7: Không mất ngủ · 8–14: Dưới ngưỡng · 15–21: Trung bình · 22–28: Nặng.</small>
        </div>
        <div className="bmsep-actions">
          {savedCount > 0 && (
            <button className="button button-secondary" type="button" onClick={() => downloadIsiCsv(data.assessmentRecords)}>
              <Download size={15} /> Xuất CSV
            </button>
          )}
          <button className="button button-primary" type="button" onClick={save} disabled={!result.isComplete}>
            <CheckCircle2 size={16} /> Lưu bản ghi ISI
          </button>
        </div>
      </div>
      {msg && <div className="inline-alert info">{msg}</div>}
      <div className="sci8-attribution">
        <ShieldAlert size={15} />
        <span>{ISI_CITATION} <a href={ISI_SOURCE_URL} target="_blank" rel="noreferrer">Bài báo gốc (DOI)</a>.</span>
      </div>
    </Card>
  );
}

export function EssPanel() {
  const { data, update } = useBiWaveData();
  const [responses, setResponses] = useState<EssResponses>({});
  const [msg, setMsg] = useState("");
  const result = useMemo(() => scoreEss(responses), [responses]);
  const savedCount = data.assessmentRecords.filter((r) => r.instrumentId === ESS_ID).length;

  function save() {
    if (!result.isComplete || result.totalScore === null) return;
    update((curr) =>
      addAssessment(curr, {
        id: crypto.randomUUID(),
        instrumentId: ESS_ID,
        instrumentVersion: ESS_VERSION,
        completedAt: new Date().toISOString(),
        recallPeriodLabel: "Khuynh hướng thường ngày gần đây",
        translationStatus: "working_translation",
        completionStatus: "complete",
        responses: Object.fromEntries(ESS_ITEMS.map((i) => [i.id, responses[i.id] as number])),
        score: result.totalScore ?? undefined,
        clinicalBand: result.clinicalBand ?? undefined,
        clinicalRiskLevel: result.clinicalRiskLevel,
        scoreLabel: `${result.clinicalBand} · ESS ${result.totalScore}/24`,
        methodologyNote: result.interpretation,
      }),
    );
    setMsg("Đã lưu bản ghi ESS trên thiết bị này.");
  }

  return (
    <Card className="sci8-card">
      <div className="card-heading sci8-heading">
        <div>
          <div className="eyebrow">EPWORTH SLEEPINESS SCALE · 8 SITUATIONS · DAYTIME SLEEPINESS</div>
          <h3>ESS · Thang đo Buồn ngủ Ban ngày Epworth</h3>
          <p>Đánh giá khả năng bạn thực sự ngủ gật (dozing off) — không chỉ là cảm giác mệt mỏi — trong 8 tình huống thường ngày (0–24 điểm).</p>
        </div>
        <span className="status-pill status-live">Đã mở khóa · Chuẩn lâm sàng</span>
      </div>
      <div className="sci8-progress-row">
        <span>Tiến độ hoàn thành</span>
        <b>{result.answered}/{result.total}</b>
      </div>
      <div className="bmsep-progress-track">
        <div className="bmsep-progress-value" style={{ width: `${(result.answered / result.total) * 100}%` }} />
      </div>

      {ESS_ITEMS.map((item, idx) => (
        <fieldset className="sci8-item" key={item.id}>
          <legend>
            <span className="bmsep-item-number">{String(idx + 1).padStart(2, "0")}</span>
            <span className="bmsep-item-copy">
              <strong>{item.prompt}</strong>
              <small>* {item.description}</small>
            </span>
          </legend>
          <div className="psqi-options-4">
            {ESS_OPTIONS.map((opt) => (
              <button
                type="button"
                key={opt.value}
                className={`sci8-option ${responses[item.id] === opt.value ? "selected" : ""}`}
                onClick={() => {
                  setResponses((c) => ({ ...c, [item.id]: opt.value }));
                  setMsg("");
                }}
              >
                <span>{opt.label}</span>
                <small>{opt.value} điểm</small>
              </button>
            ))}
          </div>
        </fieldset>
      ))}

      {result.trafficSafetyAlert && (
        <div className="inline-alert error" style={{ marginTop: 12 }}>
          <AlertTriangle size={16} /> Cảnh báo an toàn: Bạn chọn khả năng ngủ gật mức trung bình/cao khi dừng xe chờ đèn đỏ (Mục 8). Hãy tránh tự lái xe khi đang buồn ngủ và trao đổi với chuyên gia y tế.
        </div>
      )}

      {result.isComplete && (
        <div className="sci8-score-preview">
          <div>
            <small>{result.clinicalBand}</small>
            <strong>{result.totalScore}/24</strong>
          </div>
          <p>{result.interpretation}</p>
        </div>
      )}

      <div className="sci8-footer">
        <div>
          <b>{savedCount} bản ghi ESS trên thiết bị</b>
          <small>Ngưỡng tham chiếu gốc: ESS &gt; 10 gợi ý buồn ngủ ban ngày quá mức (EDS).</small>
        </div>
        <div className="bmsep-actions">
          {savedCount > 0 && (
            <button className="button button-secondary" type="button" onClick={() => downloadEssCsv(data.assessmentRecords)}>
              <Download size={15} /> Xuất CSV
            </button>
          )}
          <button className="button button-primary" type="button" onClick={save} disabled={!result.isComplete}>
            <CheckCircle2 size={16} /> Lưu bản ghi ESS
          </button>
        </div>
      </div>
      {msg && <div className="inline-alert info">{msg}</div>}
      <div className="sci8-attribution">
        <ShieldAlert size={15} />
        <span>{ESS_CITATION} <a href={ESS_SOURCE_URL} target="_blank" rel="noreferrer">Bài báo gốc (DOI)</a>.</span>
      </div>
    </Card>
  );
}

export function StopBangPanel() {
  const { data, update } = useBiWaveData();
  const [responses, setResponses] = useState<StopBangResponses>({});
  const [heightCm, setHeightCm] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [msg, setMsg] = useState("");

  const computedBmi = useMemo(() => {
    const h = Number(heightCm) / 100;
    const w = Number(weightKg);
    if (!Number.isFinite(h) || !Number.isFinite(w) || h <= 0.5 || w <= 10) return null;
    return Number((w / (h * h)).toFixed(1));
  }, [heightCm, weightKg]);

  const result = useMemo(() => scoreStopBang(responses), [responses]);
  const savedCount = data.assessmentRecords.filter((r) => r.instrumentId === STOP_BANG_ID).length;

  function applyBmi() {
    if (computedBmi === null) return;
    setResponses((curr) => ({ ...curr, B: computedBmi > 35 }));
  }

  function save() {
    if (!result.isComplete || result.totalScore === null) return;
    update((curr) =>
      addAssessment(curr, {
        id: crypto.randomUUID(),
        instrumentId: STOP_BANG_ID,
        instrumentVersion: STOP_BANG_VERSION,
        completedAt: new Date().toISOString(),
        recallPeriodLabel: "Triệu chứng hiện tại & nhân trắc",
        translationStatus: "working_translation",
        completionStatus: "complete",
        responses: Object.fromEntries(STOP_BANG_ITEMS.map((i) => [i.id, Boolean(responses[i.id])])),
        score: result.totalScore ?? undefined,
        scoreBreakdown: { stopScore: result.stopScore, bangScore: result.bangScore },
        clinicalBand: result.clinicalBand ?? undefined,
        clinicalRiskLevel: result.clinicalRiskLevel,
        scoreLabel: `${result.clinicalBand}`,
        methodologyNote: result.interpretation,
      }),
    );
    setMsg("Đã lưu bản ghi STOP-Bang trên thiết bị này.");
  }

  return (
    <Card className="sci8-card">
      <div className="card-heading sci8-heading">
        <div>
          <div className="eyebrow">STOP-BANG QUESTIONNAIRE · 2-STEP OSA RISK ALGORITHM</div>
          <h3>STOP-Bang · Sàng lọc Nguy cơ Ngưng thở Tắc nghẽn khi ngủ (OSA)</h3>
          <p>Áp dụng thuật toán phân tầng nguy cơ OSA 2 bước chính thức của Chung et al. (2016).</p>
        </div>
        <span className="status-pill status-live">Đã mở khóa · Thuật toán 2 bước</span>
      </div>

      <div className="bmi-helper-box">
        <div className="bmi-helper-head">
          <Calculator size={16} />
          <b>Bộ tính nhanh BMI cho tiêu chí B (BMI &gt; 35 kg/m²)</b>
        </div>
        <div className="bmi-helper-inputs">
          <input type="number" placeholder="Chiều cao (cm), VD: 170" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} />
          <input type="number" placeholder="Cân nặng (kg), VD: 65" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} />
          <button type="button" className="button button-secondary" disabled={computedBmi === null} onClick={applyBmi}>
            {computedBmi !== null ? `BMI = ${computedBmi} → Áp dụng mục B` : "Nhập chiều cao & cân nặng"}
          </button>
        </div>
      </div>

      <div className="sci8-progress-row">
        <span>Tiến độ hoàn thành</span>
        <b>{result.answered}/{result.total}</b>
      </div>
      <div className="bmsep-progress-track">
        <div className="bmsep-progress-value" style={{ width: `${(result.answered / result.total) * 100}%` }} />
      </div>

      {STOP_BANG_ITEMS.map((item) => (
        <fieldset className="sci8-item" key={item.id}>
          <legend>
            <span className="bmsep-item-number">{item.letter}</span>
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
              <span>Có (1 điểm)</span>
              <small>Đáp ứng tiêu chí</small>
            </button>
            <button
              type="button"
              className={`sci8-option ${responses[item.id] === false ? "selected" : ""}`}
              onClick={() => {
                setResponses((c) => ({ ...c, [item.id]: false }));
                setMsg("");
              }}
            >
              <span>Không (0 điểm)</span>
              <small>Không đáp ứng</small>
            </button>
          </div>
        </fieldset>
      ))}

      {result.isComplete && (
        <div className="sci8-score-preview">
          <div>
            <small>{result.clinicalBand}</small>
            <strong>{result.totalScore}/8</strong>
          </div>
          <p>{result.interpretation}</p>
        </div>
      )}

      <div className="sci8-footer">
        <div>
          <b>{savedCount} bản ghi STOP-Bang trên thiết bị</b>
          <small>STOP: {result.stopScore}/4 · BANG: {result.bangScore}/4 · Nguy cơ Cao: ≥5 hoặc (STOP ≥2 + Nam/BMI&gt;35/Cổ&gt;40cm).</small>
        </div>
        <div className="bmsep-actions">
          {savedCount > 0 && (
            <button className="button button-secondary" type="button" onClick={() => downloadStopBangCsv(data.assessmentRecords)}>
              <Download size={15} /> Xuất CSV
            </button>
          )}
          <button className="button button-primary" type="button" onClick={save} disabled={!result.isComplete}>
            <CheckCircle2 size={16} /> Lưu bản ghi STOP-Bang
          </button>
        </div>
      </div>
      {msg && <div className="inline-alert info">{msg}</div>}
      <div className="sci8-attribution">
        <ShieldAlert size={15} />
        <span>{STOP_BANG_CITATION} <a href={STOP_BANG_SOURCE_URL} target="_blank" rel="noreferrer">Bài báo gốc (DOI)</a>.</span>
      </div>
    </Card>
  );
}

export function Phq4Panel() {
  const { data, update } = useBiWaveData();
  const [responses, setResponses] = useState<Phq4Responses>({});
  const [msg, setMsg] = useState("");
  const result = useMemo(() => scorePhq4(responses), [responses]);
  const savedCount = data.assessmentRecords.filter((r) => r.instrumentId === PHQ4_ID).length;

  function save() {
    if (!result.isComplete || result.totalScore === null) return;
    update((curr) =>
      addAssessment(curr, {
        id: crypto.randomUUID(),
        instrumentId: PHQ4_ID,
        instrumentVersion: PHQ4_VERSION,
        completedAt: new Date().toISOString(),
        recallPeriodDays: PHQ4_RECALL_DAYS,
        recallPeriodLabel: "2 tuần vừa qua",
        translationStatus: "working_translation",
        completionStatus: "complete",
        responses: Object.fromEntries(PHQ4_ITEMS.map((i) => [i.id, responses[i.id] as number])),
        score: result.totalScore ?? undefined,
        scoreBreakdown: { gad2: result.gad2Score, phq2: result.phq2Score },
        clinicalBand: result.clinicalBand ?? undefined,
        clinicalRiskLevel: result.clinicalRiskLevel,
        scoreLabel: `${result.clinicalBand} · GAD-2: ${result.gad2Score}/6 · PHQ-2: ${result.phq2Score}/6`,
        methodologyNote: result.interpretation,
      }),
    );
    setMsg("Đã lưu bản ghi PHQ-4 trên thiết bị này.");
  }

  return (
    <Card className="sci8-card">
      <div className="card-heading sci8-heading">
        <div>
          <div className="eyebrow">PATIENT HEALTH QUESTIONNAIRE-4 · GAD-2 &amp; PHQ-2 · PAST 2 WEEKS</div>
          <h3>PHQ-4 · Sàng lọc Nhanh Lo âu &amp; Khí sắc Trầm đồng mắc</h3>
          <p>Trong 2 tuần vừa qua, bạn bị làm phiền bởi những vấn đề sau đây với tần suất như thế nào?</p>
        </div>
        <span className="status-pill status-live">Đã mở khóa · GAD-2 + PHQ-2</span>
      </div>

      {PHQ4_ITEMS.map((item, idx) => (
        <fieldset className="sci8-item" key={item.id}>
          <legend>
            <span className="bmsep-item-number">0{idx + 1}</span>
            <span className="bmsep-item-copy">
              <strong>[{item.subscale}] {item.prompt}</strong>
              <small>* {item.description}</small>
            </span>
          </legend>
          <div className="psqi-options-4">
            {PHQ4_OPTIONS.map((opt) => (
              <button
                type="button"
                key={opt.value}
                className={`sci8-option ${responses[item.id] === opt.value ? "selected" : ""}`}
                onClick={() => {
                  setResponses((c) => ({ ...c, [item.id]: opt.value }));
                  setMsg("");
                }}
              >
                <span>{opt.label}</span>
                <small>{opt.detail}</small>
              </button>
            ))}
          </div>
        </fieldset>
      ))}

      {result.isComplete && (
        <div className="sci8-score-preview">
          <div>
            <small>
              {result.clinicalBand} · GAD-2: {result.gad2Score}/6 {result.anxietyPositiveScreen ? "(≥3 Dương tính sàng lọc)" : ""} · PHQ-2: {result.phq2Score}/6 {result.depressionPositiveScreen ? "(≥3 Dương tính sàng lọc)" : ""}
            </small>
            <strong>{result.totalScore}/12</strong>
          </div>
          <p>{result.interpretation}</p>
        </div>
      )}

      {(result.anxietyPositiveScreen || result.depressionPositiveScreen) && (
        <div className="inline-alert info" style={{ marginTop: 10 }}>
          <Info size={16} /> Lưu ý chăm sóc an toàn: Khi tiểu thang GAD-2 hoặc PHQ-2 ≥ 3, bạn nên trao đổi sớm với bác sĩ tâm thần/chuyên gia tâm lý hoặc người thân đáng tin cậy. Tại Việt Nam, tổng đài hỗ trợ trẻ em và sức khỏe tâm lý miễn phí: 111 (24/7).
        </div>
      )}

      <div className="sci8-footer">
        <div>
          <b>{savedCount} bản ghi PHQ-4 trên thiết bị</b>
          <small>Tiểu thang GAD-2 ≥ 3 gợi ý cần đánh giá lo âu; PHQ-2 ≥ 3 gợi ý cần đánh giá trầm cảm.</small>
        </div>
        <div className="bmsep-actions">
          {savedCount > 0 && (
            <button className="button button-secondary" type="button" onClick={() => downloadPhq4Csv(data.assessmentRecords)}>
              <Download size={15} /> Xuất CSV
            </button>
          )}
          <button className="button button-primary" type="button" onClick={save} disabled={!result.isComplete}>
            <CheckCircle2 size={16} /> Lưu bản ghi PHQ-4
          </button>
        </div>
      </div>
      {msg && <div className="inline-alert info">{msg}</div>}
      <div className="sci8-attribution">
        <ShieldAlert size={15} />
        <span>{PHQ4_CITATION} <a href={PHQ4_SOURCE_URL} target="_blank" rel="noreferrer">Bài báo gốc (DOI)</a>.</span>
      </div>
    </Card>
  );
}

export function RmeqPanel() {
  const { data, update } = useBiWaveData();
  const [responses, setResponses] = useState<RmeqResponses>({});
  const [msg, setMsg] = useState("");
  const result = useMemo(() => scoreRmeq(responses), [responses]);
  const savedCount = data.assessmentRecords.filter((r) => r.instrumentId === RMEQ_ID).length;

  function save() {
    if (!result.isComplete || result.totalScore === null) return;
    update((curr) =>
      addAssessment(curr, {
        id: crypto.randomUUID(),
        instrumentId: RMEQ_ID,
        instrumentVersion: RMEQ_VERSION,
        completedAt: new Date().toISOString(),
        recallPeriodLabel: "Xu hướng nhịp sinh học ổn định",
        translationStatus: "working_translation",
        completionStatus: "complete",
        responses: Object.fromEntries(RMEQ_ITEMS.map((i) => [i.id, responses[i.id] as number])),
        score: result.totalScore ?? undefined,
        clinicalBand: result.chronotype ?? undefined,
        clinicalRiskLevel: result.clinicalRiskLevel,
        scoreLabel: `${result.chronotype} · rMEQ ${result.totalScore}/25`,
        methodologyNote: result.interpretation,
      }),
    );
    setMsg("Đã lưu bản ghi rMEQ trên thiết bị này.");
  }

  return (
    <Card className="sci8-card">
      <div className="card-heading sci8-heading">
        <div>
          <div className="eyebrow">REDUCED MORNINGNESS-EVENINGNESS QUESTIONNAIRE · CHRONOTYPE</div>
          <h3>rMEQ · Bảng hỏi Kiểu Nhịp sinh học Sáng – Tối (5 mục)</h3>
          <p>Xác định xu hướng đồng hồ sinh học tự nhiên (Chronotype) theo hệ trọng số chuẩn Adan &amp; Almirall (1991), thang 4–25 điểm.</p>
        </div>
        <span className="status-pill status-live">Đã mở khóa · Chronotype</span>
      </div>

      {RMEQ_ITEMS.map((item, idx) => (
        <fieldset className="sci8-item" key={item.id}>
          <legend>
            <span className="bmsep-item-number">0{idx + 1}</span>
            <span className="bmsep-item-copy">
              <strong>{item.prompt}</strong>
              <small>* {item.description}</small>
            </span>
          </legend>
          <div className={item.options.length === 4 ? "psqi-options-4" : "sci8-options"}>
            {item.options.map((opt) => (
              <button
                type="button"
                key={`${item.id}-${opt.value}`}
                className={`sci8-option ${responses[item.id] === opt.value ? "selected" : ""}`}
                onClick={() => {
                  setResponses((c) => ({ ...c, [item.id]: opt.value }));
                  setMsg("");
                }}
              >
                <span>{opt.label}</span>
                <small>{opt.value} điểm</small>
              </button>
            ))}
          </div>
        </fieldset>
      ))}

      {result.isComplete && (
        <div className="sci8-score-preview">
          <div>
            <small>{result.chronotype}</small>
            <strong>{result.totalScore}/25</strong>
          </div>
          <p>{result.interpretation}</p>
        </div>
      )}

      <div className="sci8-footer">
        <div>
          <b>{savedCount} bản ghi rMEQ trên thiết bị</b>
          <small>4–7: Tối rõ · 8–11: Tối vừa · 12–17: Trung gian · 18–21: Sáng vừa · 22–25: Sáng rõ.</small>
        </div>
        <div className="bmsep-actions">
          {savedCount > 0 && (
            <button className="button button-secondary" type="button" onClick={() => downloadRmeqCsv(data.assessmentRecords)}>
              <Download size={15} /> Xuất CSV
            </button>
          )}
          <button className="button button-primary" type="button" onClick={save} disabled={!result.isComplete}>
            <CheckCircle2 size={16} /> Lưu bản ghi rMEQ
          </button>
        </div>
      </div>
      {msg && <div className="inline-alert info">{msg}</div>}
      <div className="sci8-attribution">
        <ShieldAlert size={15} />
        <span>{RMEQ_CITATION} <a href={RMEQ_SOURCE_URL} target="_blank" rel="noreferrer">Bài báo gốc (DOI)</a>.</span>
      </div>
    </Card>
  );
}

export function KssPanel() {
  const { data, update } = useBiWaveData();
  const [selected, setSelected] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const result = useMemo(() => scoreKss(selected), [selected]);
  const savedCount = data.assessmentRecords.filter((r) => r.instrumentId === KSS_ID).length;

  function save() {
    if (result.score === null) return;
    const kssScore = result.score;
    update((curr) =>
      addAssessment(curr, {
        id: crypto.randomUUID(),
        instrumentId: KSS_ID,
        instrumentVersion: KSS_VERSION,
        completedAt: new Date().toISOString(),
        recallPeriodLabel: "Tức thời (5 phút vừa qua)",
        translationStatus: "working_translation",
        completionStatus: "complete",
        responses: { kss_level: kssScore },
        score: kssScore,
        clinicalBand: result.clinicalBand ?? undefined,
        clinicalRiskLevel: result.clinicalRiskLevel,
        scoreLabel: result.clinicalBand ?? `KSS ${result.score}/9`,
        methodologyNote: result.interpretation,
      }),
    );
    setMsg("Đã lưu bản ghi KSS tức thời trên thiết bị.");
  }

  return (
    <Card className="sci8-card">
      <div className="card-heading sci8-heading">
        <div>
          <div className="eyebrow">KAROLINSKA SLEEPINESS SCALE · 9-POINT STATE MEASURE</div>
          <h3>KSS · Thang đo Buồn ngủ Tức thời Karolinska</h3>
          <p>Chọn đúng 1 mức mô tả trạng thái tỉnh táo hoặc buồn ngủ của bạn trong 5 phút vừa qua.</p>
        </div>
        <span className="status-pill status-live">Đã mở khóa · Tức thời</span>
      </div>

      <div className="kss-grid">
        {KSS_LEVELS.map((lvl) => (
          <button
            type="button"
            key={lvl.value}
            className={`kss-card ${selected === lvl.value ? "selected" : ""} ${lvl.value >= 7 ? "kss-high" : ""}`}
            onClick={() => {
              setSelected(lvl.value);
              setMsg("");
            }}
          >
            <b>{lvl.label}</b>
            <small>* {lvl.description}</small>
          </button>
        ))}
      </div>

      {result.score !== null && (
        <div className="sci8-score-preview">
          <div>
            <small>{result.clinicalBand}</small>
            <strong>{result.score}/9</strong>
          </div>
          <p>{result.interpretation}</p>
        </div>
      )}

      <div className="sci8-footer">
        <div>
          <b>{savedCount} bản ghi KSS trên thiết bị</b>
          <small>Ngưỡng tham chiếu sinh lý: KSS ≥ 7 báo hiệu buồn ngủ rõ rệt / nguy cơ vi giấc ngủ (microsleep).</small>
        </div>
        <div className="bmsep-actions">
          {savedCount > 0 && (
            <button className="button button-secondary" type="button" onClick={() => downloadKssCsv(data.assessmentRecords)}>
              <Download size={15} /> Xuất CSV
            </button>
          )}
          <button className="button button-primary" type="button" onClick={save} disabled={result.score === null}>
            <CheckCircle2 size={16} /> Lưu bản ghi KSS
          </button>
        </div>
      </div>
      {msg && <div className="inline-alert info">{msg}</div>}
      <div className="sci8-attribution">
        <ShieldAlert size={15} />
        <span>{KSS_CITATION} <a href={KSS_SOURCE_URL} target="_blank" rel="noreferrer">Bài báo gốc (DOI)</a>.</span>
      </div>
    </Card>
  );
}
