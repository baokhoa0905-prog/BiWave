"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, HelpCircle, RotateCcw, Sparkles } from "lucide-react";
import {
  BEST_DESCRIBE_OPTIONS,
  scoreNeutralReframe,
  selectMatchedNegativeThoughts,
  type NegativeThoughtItem,
  type NeutralityEvaluation,
  type ThoughtProfileId,
} from "@/features/cbti/cognitive-reframing";

interface CognitiveReframingLabProps {
  onSaveReframe: (promptLabel: string, neutralResponse: string, score: number) => void;
  completedCount?: number;
}

export function CognitiveReframingLab({ onSaveReframe, completedCount = 0 }: CognitiveReframingLabProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedProfiles, setSelectedProfiles] = useState<ThoughtProfileId[]>(["clock_pressure", "racing_mind"]);
  const [matchRatings, setMatchRatings] = useState<Record<string, number>>({});
  const [activeThought, setActiveThought] = useState<NegativeThoughtItem | null>(null);
  const [socraticIdx, setSocraticIdx] = useState(0);
  const [showSampleHint, setShowSampleHint] = useState(false);
  const [draft, setDraft] = useState("");
  const [evaluation, setEvaluation] = useState<NeutralityEvaluation | null>(null);
  const [savedNotice, setSavedNotice] = useState("");

  const matchedThoughts = useMemo(
    () => selectMatchedNegativeThoughts(selectedProfiles),
    [selectedProfiles]
  );

  function toggleProfile(id: ThoughtProfileId) {
    setSelectedProfiles((curr) =>
      curr.includes(id) ? (curr.length > 1 ? curr.filter((x) => x !== id) : curr) : [...curr, id]
    );
  }

  function startReframing(item: NegativeThoughtItem) {
    setActiveThought(item);
    setSocraticIdx(0);
    setShowSampleHint(false);
    setDraft("");
    setEvaluation(null);
    setSavedNotice("");
    setStep(3);
  }

  function runNeutralityCheck() {
    const res = scoreNeutralReframe(draft);
    setEvaluation(res);
    setSavedNotice("");
  }

  function handleSave() {
    if (!activeThought || !draft.trim()) return;
    const res = evaluation ?? scoreNeutralReframe(draft);
    setEvaluation(res);
    onSaveReframe(`[CBT · ${activeThought.distortion}] ${activeThought.text}`, draft.trim(), res.score);
    setSavedNotice(`Đã lưu câu trung tính (${res.score}/100 điểm) và ổn định thêm 1 tinh thể nhận thức!`);
  }

  return (
    <div className="cbt-lab-shell">
      <div className="cbt-step-pills">
        <button type="button" className={step === 1 ? "active" : ""} onClick={() => setStep(1)}>
          1. Trạng thái khớp nhất
        </button>
        <button type="button" className={step === 2 ? "active" : ""} onClick={() => setStep(2)}>
          2. Chấm độ khớp ({matchedThoughts.length} câu)
        </button>
        <button
          type="button"
          className={step === 3 ? "active" : ""}
          disabled={!activeThought}
          onClick={() => activeThought && setStep(3)}
        >
          3. Phản biện &amp; Chấm độ trung tính
        </button>
        <span className="cbt-done-badge">Đã ổn định: {completedCount}</span>
      </div>

      {/* STEP 1: BEST-DESCRIBE QUIZ */}
      {step === 1 && (
        <div className="cbt-step-body">
          <p className="cbt-lead">Chọn 1–3 mô tả gần nhất với điều hay xảy ra trong đầu bạn trước lúc ngủ:</p>
          <div className="sound-choice-grid">
            {BEST_DESCRIBE_OPTIONS.map((opt) => {
              const active = selectedProfiles.includes(opt.id);
              return (
                <button
                  type="button"
                  key={opt.id}
                  className={`sci8-option ${active ? "selected" : ""}`}
                  onClick={() => toggleProfile(opt.id)}
                >
                  <span>{opt.title}</span>
                  <small>{opt.shortHint}</small>
                </button>
              );
            })}
          </div>
          <div className="bmsep-actions" style={{ marginTop: 14 }}>
            <button type="button" className="button button-primary" onClick={() => setStep(2)}>
              Tạo danh sách suy nghĩ phù hợp <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: MATCH RATING FOR 6-8 NEGATIVE THOUGHTS */}
      {step === 2 && (
        <div className="cbt-step-body">
          <p className="cbt-lead">
            Kéo thanh chấm mức độ giống suy nghĩ của bạn (0–100%), rồi nhấn <b>Phản biện câu này</b> ở câu nào khớp nhất:
          </p>
          <div className="cbt-thought-list">
            {matchedThoughts.map((item) => {
              const pct = matchRatings[item.id] ?? 50;
              return (
                <div key={item.id} className="cbt-thought-row">
                  <div className="cbt-thought-head">
                    <span className="cbt-distortion-tag">{item.distortion}</span>
                    <b>Khớp {pct}%</b>
                  </div>
                  <p className="cbt-thought-quote">&ldquo;{item.text}&rdquo;</p>
                  <div className="cbt-thought-controls">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={10}
                      value={pct}
                      aria-label={`Độ khớp với suy nghĩ: ${item.text}`}
                      onChange={(e) => setMatchRatings((prev) => ({ ...prev, [item.id]: Number(e.target.value) }))}
                    />
                    <button type="button" className="button button-secondary" onClick={() => startReframing(item)}>
                      Phản biện câu này <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="bmsep-actions" style={{ marginTop: 12 }}>
            <button type="button" className="button button-secondary" onClick={() => setStep(1)}>
              <ArrowLeft size={14} /> Đổi nhóm mô tả
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: GUIDED SOCRATIC REFRAME + NEUTRALITY SCORER */}
      {step === 3 && activeThought && (
        <div className="cbt-step-body">
          <div className="cbt-active-box">
            <span className="cbt-distortion-tag">{activeThought.distortion}</span>
            <p className="cbt-thought-quote" style={{ marginTop: 6 }}>&ldquo;{activeThought.text}&rdquo;</p>
          </div>

          <div className="cbt-socratic-card">
            <div className="cbt-socratic-top">
              <b>Câu hỏi dẫn dắt phản biện ({socraticIdx + 1}/3)</b>
              <div className="bmsep-actions">
                <button
                  type="button"
                  className="hotspot-chip"
                  onClick={() => setSocraticIdx((i) => (i + 1) % activeThought.socraticQuestions.length)}
                >
                  Đổi câu hỏi gợi mở
                </button>
                <button
                  type="button"
                  className="q-help-btn"
                  title="Xem ví dụ câu trung tính"
                  onClick={() => setShowSampleHint((v) => !v)}
                >
                  <HelpCircle size={15} />
                </button>
              </div>
            </div>
            <p className="cbt-socratic-q">{activeThought.socraticQuestions[socraticIdx]}</p>
            {showSampleHint && (
              <div className="inline-alert info" style={{ marginTop: 8 }}>
                <span><b>Gợi ý tham khảo:</b> {activeThought.sampleNeutral}</span>
              </div>
            )}
          </div>

          <label className="field" style={{ marginTop: 12 }}>
            <span>Viết lại 1 câu trung tính, thực tế hơn bằng lời của chính bạn:</span>
            <textarea
              rows={3}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                if (evaluation) setEvaluation(null);
              }}
              placeholder="Ví dụ: Đêm nay tôi có thể ngủ ít hơn dự kiến, nhưng ngày mai tôi vẫn xoay xở được và sẽ nghỉ bù tự nhiên…"
            />
          </label>

          <div className="bmsep-actions" style={{ marginTop: 10 }}>
            <button type="button" className="button button-primary" disabled={!draft.trim()} onClick={runNeutralityCheck}>
              <Sparkles size={15} /> Chấm độ trung tính
            </button>
            <button type="button" className="button button-secondary" disabled={!draft.trim()} onClick={handleSave}>
              <CheckCircle2 size={15} /> Lưu &amp; Ổn định tinh thể
            </button>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => {
                setDraft("");
                setEvaluation(null);
                setSavedNotice("");
              }}
            >
              <RotateCcw size={14} /> Thử viết lại
            </button>
          </div>

          {evaluation && (
            <div className={`neutrality-meter verdict-${evaluation.verdict}`}>
              <div className="neutrality-head">
                <strong>Độ trung tính: {evaluation.score}/100</strong>
                <span className="neutrality-badge">{evaluation.verdictLabel}</span>
              </div>
              <div className="neutrality-bar">
                <div className="neutrality-fill" style={{ width: `${evaluation.score}%` }} />
              </div>
              <p>{evaluation.coachingTip}</p>
              {evaluation.detectedTraps.length > 0 && (
                <small><b>Cụm từ còn mang áp lực:</b> {evaluation.detectedTraps.join(" · ")}</small>
              )}
              {evaluation.detectedStrengths.length > 0 && (
                <small><b>Điểm sáng cân bằng:</b> {evaluation.detectedStrengths.join(" · ")}</small>
              )}
            </div>
          )}

          {savedNotice && <div className="inline-alert success" style={{ marginTop: 10 }}>{savedNotice}</div>}

          <div className="bmsep-actions" style={{ marginTop: 12 }}>
            <button type="button" className="button button-secondary" onClick={() => setStep(2)}>
              <ArrowLeft size={14} /> Chọn suy nghĩ khác
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
