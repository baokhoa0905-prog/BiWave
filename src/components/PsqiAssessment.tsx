"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, Info, ShieldAlert } from "lucide-react";
import { Card } from "./AppShell";
import { addAssessment } from "@/core/storage";
import { useBiWaveData } from "@/core/use-biwave-data";
import {
  PSQI_CITATION,
  PSQI_DISTURBANCE_ITEMS,
  PSQI_ENTHUSIASM_OPTIONS,
  PSQI_FREQUENCY_OPTIONS,
  PSQI_ID,
  PSQI_QUALITY_OPTIONS,
  PSQI_RECALL_DAYS,
  PSQI_SOURCE_URL,
  PSQI_VERSION,
  type PsqiResponses,
} from "@/features/assessments/psqi/items";
import { scorePsqi } from "@/features/assessments/psqi/scoring";
import { downloadPsqiCsv } from "@/features/assessments/psqi/export";

export function PsqiAssessment() {
  const { data, update } = useBiWaveData();
  const [responses, setResponses] = useState<PsqiResponses>({
    q1_bedTime: "23:00",
    q2_latencyMinutes: 20,
    q3_wakeTime: "06:30",
    q4_sleepHours: 6.5,
    q5j: 0,
  });
  const [message, setMessage] = useState("");

  const result = useMemo(() => scorePsqi(responses), [responses]);
  const savedCount = data.assessmentRecords.filter(
    (record) => record.instrumentId === PSQI_ID,
  ).length;

  function savePsqi() {
    if (!result.isComplete || result.globalScore === null) {
      setMessage(
        `Bạn đã hoàn thành ${result.answeredCoreItems}/${result.totalCoreItems} mục bắt buộc. Vui lòng điền đủ mục 1–9 (gồm 5a–5i) để tính đủ 7 thành phần PSQI.`,
      );
      return;
    }

    const breakdown: Record<string, number | null> = {
      hsePercent: result.habitualSleepEfficiencyPercent,
      tibHours: result.timeInBedHours,
    };
    for (const comp of result.components) {
      breakdown[comp.id] = comp.score;
    }

    const flatResponses: Record<string, string | number | boolean> = {
      q1_bedTime: responses.q1_bedTime ?? "",
      q2_latencyMinutes: responses.q2_latencyMinutes ?? 0,
      q3_wakeTime: responses.q3_wakeTime ?? "",
      q4_sleepHours: responses.q4_sleepHours ?? 0,
      q5a: responses.q5a ?? 0,
      q5b: responses.q5b ?? 0,
      q5c: responses.q5c ?? 0,
      q5d: responses.q5d ?? 0,
      q5e: responses.q5e ?? 0,
      q5f: responses.q5f ?? 0,
      q5g: responses.q5g ?? 0,
      q5h: responses.q5h ?? 0,
      q5i: responses.q5i ?? 0,
      q5j: responses.q5j ?? 0,
      q5j_reason: responses.q5j_reason?.trim() ?? "",
      q6_quality: responses.q6_quality ?? 0,
      q7_medication: responses.q7_medication ?? 0,
      q8_stayAwake: responses.q8_stayAwake ?? 0,
      q9_enthusiasm: responses.q9_enthusiasm ?? 0,
    };

    update((current) =>
      addAssessment(current, {
        id: crypto.randomUUID(),
        instrumentId: PSQI_ID,
        instrumentVersion: PSQI_VERSION,
        completedAt: new Date().toISOString(),
        recallPeriodDays: PSQI_RECALL_DAYS,
        recallPeriodLabel: "1 tháng vừa qua (30 ngày)",
        translationStatus: "working_translation",
        completionStatus: "complete",
        responses: flatResponses,
        score: result.globalScore ?? undefined,
        clinicalBand: result.clinicalBand ?? undefined,
        clinicalRiskLevel: result.clinicalRiskLevel,
        scoreBreakdown: breakdown,
        scoreLabel: `${result.clinicalBand} · PSQI ${result.globalScore}/21 (7 thành phần C1–C7)`,
        methodologyNote: result.interpretation,
      }),
    );
    setMessage("Đã lưu bản ghi PSQI (7 thành phần C1–C7) trên thiết bị này.");
  }

  return (
    <Card className="sci8-card psqi-card">
      <div className="card-heading sci8-heading">
        <div>
          <div className="eyebrow">PITTSBURGH SLEEP QUALITY INDEX · 7 COMPONENTS · PAST 1 MONTH</div>
          <h3>PSQI · Chỉ số Chất lượng Giấc ngủ Pittsburgh</h3>
          <p>
            Thang đo chuẩn quốc tế đánh giá chất lượng giấc ngủ đa chiều trong 1 tháng vừa qua theo
            thuật toán 7 thành phần (C1–C7, tổng điểm 0–21) của Buysse et al. (1989).
          </p>
        </div>
        <span className="status-pill status-live">Đã mở khóa · Chuẩn thuật toán</span>
      </div>

      <div className="sci8-notice">
        <Info size={17} />
        <div>
          <b>Hướng dẫn trả lời theo ngữ cảnh y khoa (hồi tưởng 1 tháng vừa qua)</b>
          <span>
            Hãy trả lời dựa trên đa số các ngày và đêm trong 30 ngày gần nhất. Dưới mỗi câu hỏi đều có
            dòng giải thích <i>* mô tả</i> giúp bạn phân biệt chính xác các khái niệm (ví dụ: giờ lên giường
            khác với giờ thực sự ngủ). Kết quả mang tính sàng lọc tham chiếu, không thay thế chẩn đoán bác sĩ.
          </span>
        </div>
      </div>

      <div className="sci8-progress-row">
        <span>Tiến độ hoàn thành mục bắt buộc</span>
        <b>{result.answeredCoreItems}/{result.totalCoreItems}</b>
      </div>
      <div className="bmsep-progress-track" aria-label="Tiến độ trả lời PSQI">
        <div
          className="bmsep-progress-value"
          style={{ width: `${(result.answeredCoreItems / result.totalCoreItems) * 100}%` }}
        />
      </div>

      {/* SECTION 1: Q1 - Q4 */}
      <section className="sci8-section">
        <div className="sci8-section-title">
          <span>PHẦN 1</span>
          <h4>Thói quen giờ giấc &amp; thời lượng ngủ (Mục 1 – 4)</h4>
        </div>

        <div className="psqi-numeric-grid">
          <label className="field psqi-input-card">
            <span className="psqi-q-label">01 · Bạn thường lên giường đi ngủ lúc mấy giờ?</span>
            <small className="psqi-desc">
              * Thời điểm bạn bắt đầu nằm lên giường vào buổi tối (tính theo giờ đa số các đêm trong tháng qua).
            </small>
            <input
              type="time"
              value={responses.q1_bedTime ?? ""}
              onChange={(e) => {
                setResponses((curr) => ({ ...curr, q1_bedTime: e.target.value }));
                setMessage("");
              }}
            />
          </label>

          <label className="field psqi-input-card">
            <span className="psqi-q-label">02 · Mất trung bình bao nhiêu phút mới đi vào giấc ngủ?</span>
            <small className="psqi-desc">
              * Thời gian tiềm tàng vào giấc (Sleep Onset Latency), tính bằng phút từ lúc tắt đèn cố gắng ngủ đến khi thiếp đi.
            </small>
            <input
              type="number"
              min={0}
              max={600}
              step={1}
              value={responses.q2_latencyMinutes ?? ""}
              onChange={(e) => {
                const raw = e.target.value;
                setResponses((curr) => ({
                  ...curr,
                  q2_latencyMinutes: raw === "" ? undefined : Number(raw),
                }));
                setMessage("");
              }}
            />
          </label>

          <label className="field psqi-input-card">
            <span className="psqi-q-label">03 · Bạn thường thức dậy vào buổi sáng lúc mấy giờ?</span>
            <small className="psqi-desc">
              * Giờ rời giường buổi sáng phổ biến nhất trong tháng qua (thuật toán tự xử lý mốc qua nửa đêm).
            </small>
            <input
              type="time"
              value={responses.q3_wakeTime ?? ""}
              onChange={(e) => {
                setResponses((curr) => ({ ...curr, q3_wakeTime: e.target.value }));
                setMessage("");
              }}
            />
          </label>

          <label className="field psqi-input-card">
            <span className="psqi-q-label">04 · Trung bình mỗi đêm bạn thực sự ngủ được bao nhiêu giờ?</span>
            <small className="psqi-desc">
              * Chỉ tính tổng số giờ thực sự ngủ (có thể nhập số thập phân, ví dụ 6.5 giờ), không bao gồm thời gian nằm trằn trọc trên giường.
            </small>
            <input
              type="number"
              min={0}
              max={24}
              step={0.25}
              value={responses.q4_sleepHours ?? ""}
              onChange={(e) => {
                const raw = e.target.value;
                setResponses((curr) => ({
                  ...curr,
                  q4_sleepHours: raw === "" ? undefined : Number(raw),
                }));
                setMessage("");
              }}
            />
          </label>
        </div>

        {result.timeInBedHours !== null && (
          <div className="psqi-live-strip">
            <span>Thời gian nằm giường ước tính (TIB): <b>{result.timeInBedHours} giờ</b></span>
            <span>
              Hiệu suất giấc ngủ thường nhật (HSE):{" "}
              <b>{result.habitualSleepEfficiencyPercent !== null ? `${result.habitualSleepEfficiencyPercent}%` : "—"}</b>
            </span>
          </div>
        )}

        {result.sleepExceedsTibWarning && (
          <div className="inline-alert error" style={{ marginTop: 10 }}>
            <AlertTriangle size={15} /> Số giờ thực sự ngủ (Mục 4) đang lớn hơn tổng thời gian nằm trên giường (Mục 1 → Mục 3). Vui lòng kiểm tra lại giờ lên giường/thức dậy; thuật toán tạm giới hạn HSE ở mức tối đa 100%.
          </div>
        )}
      </section>

      {/* SECTION 2: Q5a - Q5j */}
      <section className="sci8-section">
        <div className="sci8-section-title">
          <span>PHẦN 2</span>
          <h4>Các yếu tố gây khó ngủ hoặc gián đoạn giấc ngủ (Mục 5a – 5j)</h4>
        </div>

        {PSQI_DISTURBANCE_ITEMS.map((item) => (
          <fieldset className="sci8-item" key={item.id}>
            <legend>
              <span className="bmsep-item-number">{item.code}</span>
              <span className="bmsep-item-copy">
                <strong>Trong tháng vừa qua, bạn có thường gặp khó ngủ vì: {item.prompt}?</strong>
                <small>* {item.description}</small>
              </span>
            </legend>
            {item.id === "q5j" && (
              <div style={{ margin: "8px 0 6px 35px" }}>
                <input
                  type="text"
                  placeholder="Ghi rõ lý do khác (nếu có)…"
                  value={responses.q5j_reason ?? ""}
                  onChange={(e) => setResponses((curr) => ({ ...curr, q5j_reason: e.target.value }))}
                  className="psqi-text-input"
                />
              </div>
            )}
            <div className="psqi-options-4" role="group" aria-label={item.prompt}>
              {PSQI_FREQUENCY_OPTIONS.map((opt) => (
                <button
                  type="button"
                  key={opt.value}
                  className={`sci8-option ${responses[item.id] === opt.value ? "selected" : ""}`}
                  onClick={() => {
                    setResponses((curr) => ({ ...curr, [item.id]: opt.value }));
                    setMessage("");
                  }}
                  aria-pressed={responses[item.id] === opt.value}
                >
                  <span>{opt.label}</span>
                  <small>{opt.value} điểm</small>
                </button>
              ))}
            </div>
          </fieldset>
        ))}
      </section>

      {/* SECTION 3: Q6 - Q9 */}
      <section className="sci8-section">
        <div className="sci8-section-title">
          <span>PHẦN 3</span>
          <h4>Chất lượng chủ quan, thuốc ngủ &amp; chức năng ban ngày (Mục 6 – 9)</h4>
        </div>

        <fieldset className="sci8-item">
          <legend>
            <span className="bmsep-item-number">06</span>
            <span className="bmsep-item-copy">
              <strong>Trong tháng vừa qua, bạn tự đánh giá chất lượng giấc ngủ tổng thể của mình như thế nào?</strong>
              <small>* Cảm nhận chủ quan chung về độ sâu, sự dễ chịu và cảm giác hồi phục sau khi ngủ (Thành phần C1).</small>
            </span>
          </legend>
          <div className="psqi-options-4">
            {PSQI_QUALITY_OPTIONS.map((opt) => (
              <button
                type="button"
                key={opt.value}
                className={`sci8-option ${responses.q6_quality === opt.value ? "selected" : ""}`}
                onClick={() => {
                  setResponses((curr) => ({ ...curr, q6_quality: opt.value }));
                  setMessage("");
                }}
              >
                <span>{opt.label}</span>
                <small>{opt.detail}</small>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="sci8-item">
          <legend>
            <span className="bmsep-item-number">07</span>
            <span className="bmsep-item-copy">
              <strong>Trong tháng vừa qua, bạn có thường xuyên phải dùng thuốc (kê đơn hoặc không kê đơn) để giúp ngủ không?</strong>
              <small>* Bao gồm thuốc ngủ bác sĩ kê đơn, thuốc kháng histamin gây buồn ngủ hoặc thực phẩm bổ sung/thảo dược dùng chuyên để ép ngủ (Thành phần C6).</small>
            </span>
          </legend>
          <div className="psqi-options-4">
            {PSQI_FREQUENCY_OPTIONS.map((opt) => (
              <button
                type="button"
                key={opt.value}
                className={`sci8-option ${responses.q7_medication === opt.value ? "selected" : ""}`}
                onClick={() => {
                  setResponses((curr) => ({ ...curr, q7_medication: opt.value }));
                  setMessage("");
                }}
              >
                <span>{opt.label}</span>
                <small>{opt.value} điểm</small>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="sci8-item">
          <legend>
            <span className="bmsep-item-number">08</span>
            <span className="bmsep-item-copy">
              <strong>Trong tháng vừa qua, bạn có thường gặp khó khăn trong việc giữ tỉnh táo khi lái xe, ăn uống, học tập hoặc tham gia hoạt động xã hội không?</strong>
              <small>* Phản ánh mức độ buồn ngủ ban ngày gây suy giảm tỉnh táo (kết hợp mục 9 tạo Thành phần C7).</small>
            </span>
          </legend>
          <div className="psqi-options-4">
            {PSQI_FREQUENCY_OPTIONS.map((opt) => (
              <button
                type="button"
                key={opt.value}
                className={`sci8-option ${responses.q8_stayAwake === opt.value ? "selected" : ""}`}
                onClick={() => {
                  setResponses((curr) => ({ ...curr, q8_stayAwake: opt.value }));
                  setMessage("");
                }}
              >
                <span>{opt.label}</span>
                <small>{opt.value} điểm</small>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="sci8-item">
          <legend>
            <span className="bmsep-item-number">09</span>
            <span className="bmsep-item-copy">
              <strong>Trong tháng vừa qua, việc duy trì đủ nhiệt huyết/năng lượng để hoàn thành các công việc hàng ngày có phải là vấn đề đối với bạn không?</strong>
              <small>* Đánh giá tác động của giấc ngủ kém lên động lực, sức bền tinh thần và hiệu suất làm việc/học tập ban ngày.</small>
            </span>
          </legend>
          <div className="psqi-options-4">
            {PSQI_ENTHUSIASM_OPTIONS.map((opt) => (
              <button
                type="button"
                key={opt.value}
                className={`sci8-option ${responses.q9_enthusiasm === opt.value ? "selected" : ""}`}
                onClick={() => {
                  setResponses((curr) => ({ ...curr, q9_enthusiasm: opt.value }));
                  setMessage("");
                }}
              >
                <span>{opt.label}</span>
                <small>{opt.detail}</small>
              </button>
            ))}
          </div>
        </fieldset>
      </section>

      {/* 7-COMPONENT BREAKDOWN */}
      <div className="psqi-components-box">
        <div className="psqi-components-head">
          <div>
            <small>PHÂN RÃ 7 THÀNH PHẦN PSQI (BUYSSE ET AL., 1989)</small>
            <h4>Bảng điểm từng thành phần (mỗi thành phần 0 – 3 điểm)</h4>
          </div>
          <div className={`risk-badge risk-${result.clinicalRiskLevel}`}>
            {result.globalScore !== null ? `Tổng PSQI: ${result.globalScore}/21` : "Chưa đủ 7 thành phần"}
          </div>
        </div>
        <div className="psqi-component-grid">
          {result.components.map((comp) => (
            <div className="psqi-component-card" key={comp.id}>
              <div className="psqi-comp-top">
                <span className="psqi-comp-id">{comp.id}</span>
                <strong>{comp.score !== null ? `${comp.score}/3` : "—"}</strong>
              </div>
              <b>{comp.name}</b>
              <small>{comp.detail}</small>
            </div>
          ))}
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
          <b>{savedCount} bản ghi PSQI trên thiết bị</b>
          <small>Ngưỡng tham chiếu gốc: PSQI ≤ 5 (Chất lượng giấc ngủ tốt) · PSQI &gt; 5 (Chất lượng giấc ngủ kém).</small>
        </div>
        <div className="bmsep-actions">
          {savedCount > 0 && (
            <button
              className="button button-secondary"
              type="button"
              onClick={() => downloadPsqiCsv(data.assessmentRecords)}
            >
              <Download size={15} /> Xuất CSV PSQI
            </button>
          )}
          <button
            className="button button-primary"
            type="button"
            onClick={savePsqi}
            disabled={!result.isComplete}
          >
            <CheckCircle2 size={16} /> Lưu bản ghi PSQI
          </button>
        </div>
      </div>

      {message && <div className="inline-alert info">{message}</div>}

      <div className="sci8-attribution">
        <ShieldAlert size={15} />
        <span>
          {PSQI_CITATION} Bản dịch tiếng Việt chuẩn hóa thuật ngữ y khoa kèm giải thích <i>*description</i> do nhóm nghiên cứu BiWave biên soạn cho mục đích giáo dục và nghiên cứu khoa học phi thương mại.{" "}
          <a href={PSQI_SOURCE_URL} target="_blank" rel="noreferrer">
            Xem bài báo gốc (DOI)
          </a>
          .
        </span>
      </div>
    </Card>
  );
}
