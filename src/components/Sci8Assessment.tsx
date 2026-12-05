"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Download, Info, ShieldAlert } from "lucide-react";
import { Card } from "./AppShell";
import { addAssessment } from "@/core/storage";
import { useBiWaveData } from "@/core/use-biwave-data";
import { downloadSci8Csv } from "@/features/assessments/sci8/export";
import {
  SCI8_ATTRIBUTION,
  SCI8_ID,
  SCI8_ITEMS,
  SCI8_LICENSE_URL,
  SCI8_RECALL_PERIOD_DAYS,
  SCI8_VERSION,
  type Sci8Responses,
} from "@/features/assessments/sci8/items";
import { scoreSci8 } from "@/features/assessments/sci8/scoring";

export function Sci8Assessment() {
  const { data, update } = useBiWaveData();
  const [responses, setResponses] = useState<Sci8Responses>({});
  const [message, setMessage] = useState("");
  const score = useMemo(() => scoreSci8(responses), [responses]);
  const savedCount = data.assessmentRecords.filter(
    (record) => record.instrumentId === SCI8_ID,
  ).length;

  function saveRecord() {
    if (!score.isComplete || score.rawScore === null) {
      setMessage(`Bạn đã trả lời ${score.answeredItems}/${score.totalItems} mục. Hãy hoàn thành đủ 8 mục trước khi lưu.`);
      return;
    }

    const completeResponses = Object.fromEntries(
      SCI8_ITEMS.map((item) => [item.id, responses[item.id] as number]),
    ) as Record<string, number>;

    update((current) =>
      addAssessment(current, {
        id: crypto.randomUUID(),
        instrumentId: SCI8_ID,
        instrumentVersion: SCI8_VERSION,
        completedAt: new Date().toISOString(),
        recallPeriodDays: SCI8_RECALL_PERIOD_DAYS,
        recallPeriodLabel: "Items 1–7: tháng vừa qua; item 8: thời gian vấn đề đã kéo dài",
        translationStatus: "working_translation",
        completionStatus: "complete",
        responses: completeResponses,
        score: score.rawScore ?? undefined,
        scoreLabel:
          "Điểm thô SCI-8 0–32 theo chiều điểm gốc; bản dịch làm việc tiếng Việt chưa được kiểm định; không áp dụng cut-off.",
        methodologyNote: score.note,
      }),
    );
    setMessage("Đã lưu bản ghi SCI-8 trên thiết bị này. Điểm được lưu ở dạng thô, không có diễn giải sàng lọc.");
  }

  const sectionNames = [...new Set(SCI8_ITEMS.map((item) => item.section))];

  return (
    <Card className="sci8-card">
      <div className="card-heading sci8-heading">
        <div>
          <div className="eyebrow">SLEEP CONDITION INDICATOR · 8 ITEMS · PREVIOUS MONTH</div>
          <h3>SCI-8 · Chỉ báo Tình trạng Giấc ngủ</h3>
          <p>
            Công cụ 8 mục tập trung vào triệu chứng liên quan đến mất ngủ và ảnh hưởng ban ngày.
            Các mục 1–7 hỏi về tháng vừa qua; mục 8 ghi nhận thời gian vấn đề đã kéo dài.
          </p>
        </div>
        <span className="status-pill status-pilot">Bản dịch làm việc · chưa kiểm định</span>
      </div>

      <div className="sci8-notice">
        <Info size={17} />
        <div>
          <b>Đây là bản dịch làm việc của công cụ SCI-8, không phải bản tiếng Việt đã được kiểm định.</b>
          <span>
            Bản gốc được phát triển để đánh giá triệu chứng liên quan đến mất ngủ. Bản dịch làm việc do BiWave thực hiện theo giấy phép CC BY-NC 4.0, chỉ dùng phi thương mại và phải ghi công. Bản dịch chưa được kiểm định tại Việt Nam; không áp dụng ngưỡng hoặc diễn giải sàng lọc của bản gốc. Nếu người trả lời dưới 18 tuổi, điểm số càng không được dùng để tự phân loại hay chẩn đoán.
          </span>
        </div>
      </div>

      <div className="sci8-progress-row">
        <span>Tiến độ hoàn thành</span>
        <b>{score.answeredItems}/{score.totalItems}</b>
      </div>
      <div className="bmsep-progress-track" aria-label="Tiến độ trả lời SCI-8">
        <div className="bmsep-progress-value" style={{ width: `${score.answeredItems / score.totalItems * 100}%` }} />
      </div>

      {sectionNames.map((sectionName, sectionIndex) => (
        <section className="sci8-section" key={sectionName}>
          <div className="sci8-section-title">
            <span>PHẦN {sectionIndex + 1}</span>
            <h4>{sectionName}</h4>
          </div>
          {SCI8_ITEMS.filter((item) => item.section === sectionName).map((item) => (
            <fieldset className="sci8-item" key={item.id}>
              <legend>
                <span className="bmsep-item-number">{String(SCI8_ITEMS.findIndex((entry) => entry.id === item.id) + 1).padStart(2, "0")}</span>
                <span className="bmsep-item-copy">
                  <strong>{item.prompt}</strong>
                  <small>* {item.description}</small>
                </span>
              </legend>
              <div className="sci8-options" role="group" aria-label={`Các phương án trả lời: ${item.prompt}`}>
                {item.options.map((option) => (
                  <button
                    type="button"
                    key={option.value}
                    className={`sci8-option ${responses[item.id] === option.value ? "selected" : ""}`}
                    onClick={() => {
                      setResponses((current) => ({ ...current, [item.id]: option.value }));
                      setMessage("");
                    }}
                    aria-pressed={responses[item.id] === option.value}
                  >
                    <span>{option.label}</span>
                    <small>{option.value} điểm</small>
                  </button>
                ))}
              </div>
            </fieldset>
          ))}
        </section>
      ))}

      <div className="sci8-footer">
        <div>
          <b>{savedCount} bản ghi SCI-8 trên thiết bị</b>
          <small>Hướng điểm gốc: điểm cao hơn biểu thị trải nghiệm thuận lợi hơn. Bản dịch này chưa được kiểm định.</small>
        </div>
        <div className="bmsep-actions">
          {savedCount > 0 && (
            <button className="button button-secondary" type="button" onClick={() => downloadSci8Csv(data.assessmentRecords)}>
              <Download size={15} /> Xuất CSV
            </button>
          )}
          <button className="button button-primary" type="button" onClick={saveRecord} disabled={!score.isComplete}>
            <CheckCircle2 size={16} /> Lưu bản ghi
          </button>
        </div>
      </div>

      {score.isComplete && (
        <div className="sci8-score-preview">
          <div>
            <small>ĐIỂM THÔ CỦA BẢN DỊCH LÀM VIỆC · KHÔNG CÓ CUT-OFF</small>
            <strong>{score.rawScore}/32</strong>
          </div>
          <p>{score.note}</p>
        </div>
      )}
      {message && <div className="inline-alert info">{message}</div>}

      <div className="sci8-attribution">
        <ShieldAlert size={15} />
        <span>
          Espie CA, Kyle SD, Hames P, et al. (2014). <i>The Sleep Condition Indicator: a clinical screening tool to evaluate insomnia disorder.</i> BMJ Open, 4:e004183. DOI: 10.1136/bmjopen-2013-004183. Bản gốc được cấp phép phi thương mại có ghi công theo CC BY-NC 4.0. Bản dịch tiếng Việt và phần giải thích do BiWave thực hiện, chưa được chủ sở hữu xác nhận hoặc kiểm định. Các nhóm thời gian ở mục 8 theo biểu mẫu SCI được trích dẫn: dưới 1 tháng/không có vấn đề; 1–2; 3–6; 7–12; trên 1 năm. <a href={SCI8_LICENSE_URL} target="_blank" rel="noreferrer">Xem giấy phép</a> · <a href="https://doi.org/10.1136/bmjopen-2013-004183" target="_blank" rel="noreferrer">Bài báo gốc</a>.
        </span>
      </div>
    </Card>
  );
}
