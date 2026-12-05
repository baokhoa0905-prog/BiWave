"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  CheckCircle2,
  Clock3,
  Download,
  Info,
  LockKeyhole,
  ShieldAlert,
} from "lucide-react";
import { AppShell, Card, PageHeading } from "./AppShell";
import { RadialSleepClock } from "./RadialSleepClock";
import { Sci8Assessment } from "./Sci8Assessment";
import { PsqiAssessment } from "./PsqiAssessment";
import {
  EssPanel,
  IsiPanel,
  KssPanel,
  Phq4Panel,
  RmeqPanel,
  StopBangPanel,
} from "./ClinicalScalePanel";
import { Dbas16Panel, IrlssgPanel } from "./DbasAndIrlssgPanels";
import { INSTRUMENTS } from "@/features/assessments/instrument-registry";
import { PSQI_ID } from "@/features/assessments/psqi/items";
import { ISI_ID } from "@/features/assessments/clinical-scales/isi";
import { ESS_ID } from "@/features/assessments/clinical-scales/ess";
import { STOP_BANG_ID } from "@/features/assessments/clinical-scales/stop-bang";
import { PHQ4_ID } from "@/features/assessments/clinical-scales/phq4";
import { RMEQ_ID } from "@/features/assessments/clinical-scales/rmeq";
import { KSS_ID } from "@/features/assessments/clinical-scales/kss";
import { DBAS16_ID } from "@/features/assessments/clinical-scales/dbas16";
import { IRLSSG_ID } from "@/features/assessments/clinical-scales/irlssg";
import { SCI8_ID } from "@/features/assessments/sci8/items";
import {
  BMSEP_DOMAINS,
  BMSEP_ID,
  BMSEP_ITEMS,
  BMSEP_RECALL_DAYS,
  BMSEP_RESPONSE_OPTIONS,
  BMSEP_VERSION,
  type BmsepDomainId,
  type BmsepResponses,
} from "@/features/assessments/monthly-profile/items";
import { scoreBmsep } from "@/features/assessments/monthly-profile/scoring";
import { downloadBmsepCsv } from "@/features/assessments/monthly-profile/export";
import {
  RESPONSE_OPTIONS,
  SLEEP_HABIT_ITEMS,
  summarizeOriginalChecklist,
} from "@/features/assessments/original-checklist";
import { addAssessment, setSomaticMarkers } from "@/core/storage";
import { useBiWaveData } from "@/core/use-biwave-data";
import type { SomaticMarker } from "@/types";

const REGIONS = ["Đầu", "Hàm", "Vai", "Ngực", "Bụng", "Lưng", "Bàn tay", "Chân"];
const DOMAIN_ORDER: BmsepDomainId[] = [
  "sleep_initiation_continuity",
  "perceived_restoration",
  "daytime_function",
];

type AssessmentTab =
  | "kss"
  | "ess"
  | "rmeq"
  | "isi"
  | "dbas16"
  | "phq4"
  | "psqi"
  | "sci8"
  | "bmsep"
  | "stop-bang"
  | "irlssg"
  | "extras";

const TIER_GROUPS: {
  tier: string;
  title: string;
  items: { id: AssessmentTab; label: string; subtitle: string; instrumentId?: string }[];
}[] = [
  {
    tier: "T1",
    title: "Tức thời & 1 đêm qua",
    items: [
      { id: "kss", label: "KSS", subtitle: "Buồn ngủ tức thời 1–9", instrumentId: KSS_ID },
      { id: "extras", label: "24h Clock · Somatic Map · EMA", subtitle: "Trực quan & Danh mục" },
    ],
  },
  {
    tier: "T2",
    title: "Ban ngày & Nhịp sinh học",
    items: [
      { id: "ess", label: "ESS", subtitle: "8 tình huống ban ngày", instrumentId: ESS_ID },
      { id: "rmeq", label: "rMEQ", subtitle: "Chronotype 4–25", instrumentId: RMEQ_ID },
    ],
  },
  {
    tier: "T3",
    title: "Bán cấp (7–14 ngày) & Nhận thức CBT-I",
    items: [
      { id: "isi", label: "ISI", subtitle: "Mất ngủ · 2 tuần", instrumentId: ISI_ID },
      { id: "dbas16", label: "DBAS-16", subtitle: "4 trục niềm tin · Radar", instrumentId: DBAS16_ID },
      { id: "phq4", label: "PHQ-4", subtitle: "GAD-2 & PHQ-2", instrumentId: PHQ4_ID },
    ],
  },
  {
    tier: "T4",
    title: "Mạn tính (1 tháng)",
    items: [
      { id: "psqi", label: "PSQI", subtitle: "7 thành phần · 0–21", instrumentId: PSQI_ID },
      { id: "sci8", label: "SCI-8", subtitle: "CC BY-NC · Bản dịch VI", instrumentId: SCI8_ID },
      { id: "bmsep", label: "BMSEP-12", subtitle: "Thử nghiệm 28 ngày", instrumentId: BMSEP_ID },
    ],
  },
  {
    tier: "T5",
    title: "Sàng lọc Chuyên biệt & An toàn (Red-Flag Triage)",
    items: [
      { id: "stop-bang", label: "STOP-Bang", subtitle: "OSA 2 bước + BMI", instrumentId: STOP_BANG_ID },
      { id: "irlssg", label: "IRLSSG", subtitle: "5 tiêu chí Chân không yên", instrumentId: IRLSSG_ID },
    ],
  },
];

function registryStatus(status: string): { label: string; className: string } {
  switch (status) {
    case "validated_reference":
      return { label: "Đã mở khóa · Chuẩn lâm sàng", className: "status-live" };
    case "available_original":
      return { label: "BiWave form", className: "status-live" };
    case "pilot_unvalidated":
      return { label: "Thử nghiệm · chưa kiểm định", className: "status-pilot" };
    case "translation_working":
      return { label: "Bản dịch làm việc · CC BY-NC", className: "status-pilot" };
    case "permission_pending":
      return { label: "Chờ quyền sử dụng", className: "status-locked" };
    default:
      return { label: "Chờ rà soát", className: "status-locked" };
  }
}

export function AssessmentApp() {
  const { data, update } = useBiWaveData();
  const [activeTab, setActiveTab] = useState<AssessmentTab>("psqi");
  const [bmsepResponses, setBmsepResponses] = useState<BmsepResponses>({});
  const [habitResponses, setHabitResponses] = useState<Record<string, number>>({});
  const [markers, setMarkers] = useState<SomaticMarker[]>(data.somaticMarkers);
  const [savedMessage, setSavedMessage] = useState("");
  const [alertness, setAlertness] = useState(5);
  const [tension, setTension] = useState(5);

  useEffect(() => {
    setMarkers(data.somaticMarkers);
  }, [data.somaticMarkers]);

  const bmsepScore = useMemo(() => scoreBmsep(bmsepResponses), [bmsepResponses]);
  const habitSummary = summarizeOriginalChecklist(habitResponses);
  const bmsepRecordCount = data.assessmentRecords.filter(
    (record) => record.instrumentId === BMSEP_ID,
  ).length;

  function latestScoreFor(instrumentId?: string): number | undefined {
    if (!instrumentId) return undefined;
    const match = data.assessmentRecords.find((r) => r.instrumentId === instrumentId);
    return match?.score;
  }

  function saveBmsep() {
    if (!bmsepScore.isComplete || bmsepScore.totalRawScore === null) {
      setSavedMessage(
        `Bạn đã trả lời ${bmsepScore.answeredItems}/${bmsepScore.totalItems} mục. Hãy hoàn thành đủ 12 mục để lưu bản ghi đầy đủ.`,
      );
      return;
    }

    const scoreBreakdown: Record<string, number | null> = {};
    for (const domain of bmsepScore.domains) {
      scoreBreakdown[domain.domainId] = domain.rawScore;
    }
    const completeResponses = Object.fromEntries(
      BMSEP_ITEMS.map((item) => [item.id, bmsepResponses[item.id] as number]),
    ) as Record<string, number>;

    update((current) =>
      addAssessment(current, {
        id: crypto.randomUUID(),
        instrumentId: BMSEP_ID,
        completedAt: new Date().toISOString(),
        instrumentVersion: BMSEP_VERSION,
        recallPeriodDays: BMSEP_RECALL_DAYS,
        recallPeriodLabel: "28 ngày vừa qua",
        translationStatus: "original_unvalidated",
        completionStatus: "complete",
        responses: completeResponses,
        score: bmsepScore.totalRawScore ?? undefined,
        scoreBreakdown,
        scoreLabel:
          "Tổng điểm thô mô tả của BMSEP-12 (0–48); bộ câu hỏi thử nghiệm chưa được kiểm định, không có ngưỡng lâm sàng.",
        methodologyNote: bmsepScore.interpretation,
      }),
    );
    setSavedMessage("Đã lưu bản ghi BMSEP-12 trên thiết bị này.");
  }

  function saveEma() {
    update((current) =>
      addAssessment(current, {
        id: crypto.randomUUID(),
        instrumentId: "biwave-ema-snapshot-v1",
        completedAt: new Date().toISOString(),
        completionStatus: "complete",
        responses: {
          alertnessNow: alertness,
          perceivedTensionNow: tension,
        },
        scoreLabel:
          "EMA snapshot do BiWave tự thiết kế; không phải KSS hoặc thang đo lâm sàng.",
      }),
    );
    setSavedMessage("Đã lưu ghi nhận tức thời trên thiết bị.");
  }

  function saveHabitReflection() {
    if (habitSummary.answered !== SLEEP_HABIT_ITEMS.length) {
      setSavedMessage("Hãy trả lời đủ các mục trước khi lưu bảng tự phản ánh.");
      return;
    }
    update((current) =>
      addAssessment(current, {
        id: crypto.randomUUID(),
        instrumentId: "biwave-sleep-habits-v1",
        completedAt: new Date().toISOString(),
        completionStatus: "complete",
        responses: { ...habitResponses },
        score: Object.values(habitResponses).reduce((sum, value) => sum + value, 0),
        scoreLabel:
          "Tổng điểm tự phản ánh, không phải điểm lâm sàng hoặc công cụ đã chuẩn hóa.",
      }),
    );
    setSavedMessage("Đã lưu bảng tự phản ánh trên thiết bị.");
  }

  function toggleRegion(region: string) {
    const existing = markers.find((item) => item.region === region);
    const next = existing
      ? markers.filter((item) => item.region !== region)
      : [...markers, { region, intensity: 1 as const }];
    setMarkers(next);
    update((current) => setSomaticMarkers(current, next));
  }

  function changeIntensity(region: string, intensity: 1 | 2 | 3) {
    const next = markers.map((item) =>
      item.region === region ? { ...item, intensity } : item,
    );
    setMarkers(next);
    update((current) => setSomaticMarkers(current, next));
  }

  return (
    <AppShell>
      <PageHeading
        eyebrow="MULTI-TEMPORAL ASSESSMENT BATTERY (T1–T5) · V3.0.0"
        title="Bảng kiểm & đánh giá y học giấc ngủ 5 tầng thời gian"
        description="Kiến trúc 5 tầng thời gian (T1 Tức thời → T5 Sàng lọc loại trừ) tách bạch Core Item Pool với 11 thang đo chuẩn hóa, tránh mệt mỏi khảo sát và bảo toàn tính hiệu lực cấu trúc."
      />

      <div className="assessment-intro-grid">
        <div className="assessment-intro">
          <div className="eyebrow">CONSTRUCT VALIDITY &amp; CLINICAL SAFETY</div>
          <h2>
            Phân tầng theo thời gian.
            <br />
            <em>Bảo toàn chuẩn đo lường.</em>
          </h2>
          <p>
            Các thang đo chuẩn (PSQI, ISI, DBAS-16, ESS, rMEQ, PHQ-4, STOP-Bang, IRLSSG, KSS, SCI-8)
            giữ nguyên câu hỏi, thời gian hồi tưởng và công thức gốc; giao diện trực quan (24h Clock,
            Somatic Map) tách riêng ở tầng EMA để kiểm chứng hiệu lực hội tụ.
          </p>
          <div className="intro-tags">
            <span>T1–T5 Multi-Temporal</span>
            <span>PSQI 7-Component</span>
            <span>DBAS-16 4-Axis Radar</span>
            <span>STOP-Bang &amp; IRLSSG Gatekeeper</span>
          </div>
        </div>
        <Card className="assessment-guardrail">
          <div className="guardrail-icon"><ShieldAlert size={20} /></div>
          <h3>Chặn 3 bẫy nghiên cứu Digital Health (Digital Health)</h3>
          <p>
            (1) Tách Core Item Pool không ghi đè item chuẩn; (2) Không game hóa làm biến dạng Likert
            của thang chuẩn; (3) Định danh đầu ra là <b>BiWave Sleep Profile</b> hỗ trợ chuyên môn,
            tuyệt đối không tuyên bố chẩn đoán bệnh lý.
          </p>
        </Card>
      </div>

      {/* 5-TIER TEMPORAL SELECTOR */}
      <div className="tier-selector-wrap">
        {TIER_GROUPS.map((grp) => (
          <div className="tier-group" key={grp.tier}>
            <div className="tier-group-head">
              <span className="tier-pill">{grp.tier}</span>
              <b>{grp.title}</b>
            </div>
            <div className="tier-buttons">
              {grp.items.map((tab) => {
                const latest = latestScoreFor(tab.instrumentId);
                return (
                  <button
                    type="button"
                    key={tab.id}
                    className={`scale-tab ${activeTab === tab.id ? "active" : ""}`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    <span className="scale-tab-top">
                      <b>{tab.label}</b>
                      {latest !== undefined && <span className="scale-tab-badge">{latest}</span>}
                    </span>
                    <small>{tab.subtitle}</small>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {activeTab === "psqi" && <PsqiAssessment />}
      {activeTab === "isi" && <IsiPanel />}
      {activeTab === "dbas16" && <Dbas16Panel />}
      {activeTab === "ess" && <EssPanel />}
      {activeTab === "stop-bang" && <StopBangPanel />}
      {activeTab === "irlssg" && <IrlssgPanel />}
      {activeTab === "phq4" && <Phq4Panel />}
      {activeTab === "rmeq" && <RmeqPanel />}
      {activeTab === "kss" && <KssPanel />}
      {activeTab === "sci8" && <Sci8Assessment />}

      {activeTab === "bmsep" && (
        <Card className="bmsep-card">
          <div className="card-heading bmsep-heading">
            <div>
              <div className="eyebrow">28-DAY EXPLORATORY MEASURE · ORIGINAL BIWAVE CONTENT</div>
              <h3>Hồ sơ Trải nghiệm Giấc ngủ 4 tuần (BMSEP-12)</h3>
              <p>
                Bộ câu hỏi tự báo cáo gồm 12 mục, do BiWave phát triển độc lập.
                Thời gian hồi tưởng: 28 ngày vừa qua.
              </p>
            </div>
            <span className="status-pill status-pilot">Pilot · chưa kiểm định</span>
          </div>

          <div className="bmsep-notice">
            <Info size={17} />
            <div>
              <b>BMSEP-12 là bộ câu hỏi độc lập của BiWave.</b>
              <span>
                BMSEP-12 không kế thừa độ tin cậy, độ giá trị, ngưỡng điểm hay
                cách diễn giải của SCI-8, MOS Sleep-R hoặc PSQI.
              </span>
            </div>
          </div>

          <div className="bmsep-progress-row">
            <span>Tiến độ hoàn thành</span>
            <b>{bmsepScore.answeredItems}/{bmsepScore.totalItems}</b>
          </div>
          <div className="bmsep-progress-track" aria-label="Tiến độ trả lời">
            <div
              className="bmsep-progress-value"
              style={{ width: `${(bmsepScore.answeredItems / bmsepScore.totalItems) * 100}%` }}
            />
          </div>

          {DOMAIN_ORDER.map((domainId, domainIndex) => {
            const domainItems = BMSEP_ITEMS.filter((item) => item.domain === domainId);
            const domainScore = bmsepScore.domains.find((item) => item.domainId === domainId);
            return (
              <section className="bmsep-domain" key={domainId}>
                <div className="bmsep-domain-heading">
                  <div>
                    <span className="bmsep-domain-index">PHẦN {domainIndex + 1}</span>
                    <h4>{BMSEP_DOMAINS[domainId].label}</h4>
                    <p>{BMSEP_DOMAINS[domainId].description}</p>
                  </div>
                  <span className="bmsep-domain-score">
                    {domainScore?.rawScore === null || !domainScore
                      ? `${domainScore?.answered ?? 0}/4 mục`
                      : `${domainScore.rawScore}/16 điểm thô`}
                  </span>
                </div>

                <div className="bmsep-items">
                  {domainItems.map((item) => (
                    <fieldset className="bmsep-item" key={item.id}>
                      <legend>
                        <span className="bmsep-item-number">{String(BMSEP_ITEMS.findIndex((entry) => entry.id === item.id) + 1).padStart(2, "0")}</span>
                        <span className="bmsep-item-copy">
                          <b>Trong 28 ngày vừa qua, có bao nhiêu ngày:</b>
                          <strong>{item.prompt}</strong>
                          <small>* {item.description}</small>
                        </span>
                      </legend>
                      <div className="bmsep-response-grid" role="group" aria-label={`Tần suất: ${item.prompt}`}>
                        {BMSEP_RESPONSE_OPTIONS.map((option) => (
                          <button
                            type="button"
                            key={option.value}
                            className={`bmsep-response ${bmsepResponses[item.id] === option.value ? "selected" : ""}`}
                            onClick={() => {
                              setBmsepResponses((current) => ({ ...current, [item.id]: option.value }));
                              setSavedMessage("");
                            }}
                            aria-pressed={bmsepResponses[item.id] === option.value}
                          >
                            <b>{option.label}</b>
                            <small>{option.detail}</small>
                          </button>
                        ))}
                      </div>
                    </fieldset>
                  ))}
                </div>
              </section>
            );
          })}

          <div className="bmsep-footer">
            <div>
              <b>{bmsepRecordCount} bản ghi BMSEP-12 trên thiết bị</b>
              <small>Không gửi dữ liệu lên máy chủ trong phiên bản local-first.</small>
            </div>
            <div className="bmsep-actions">
              {bmsepRecordCount > 0 && (
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={() => downloadBmsepCsv(data.assessmentRecords)}
                >
                  <Download size={15} /> Xuất CSV
                </button>
              )}
              <button
                className="button button-primary"
                type="button"
                onClick={saveBmsep}
                disabled={!bmsepScore.isComplete}
              >
                <CheckCircle2 size={16} /> Lưu hồ sơ 4 tuần
              </button>
            </div>
          </div>

          {bmsepScore.isComplete && (
            <div className="bmsep-score-preview">
              <div className="bmsep-score-title">
                <b>Tóm tắt điểm thô của bộ câu hỏi thử nghiệm</b>
                <span>{bmsepScore.totalRawScore}/48</span>
              </div>
              <div className="bmsep-domain-score-grid">
                {bmsepScore.domains.map((domain) => (
                  <div className="bmsep-domain-score-card" key={domain.domainId}>
                    <small>{domain.label}</small>
                    <strong>{domain.rawScore}/16</strong>
                  </div>
                ))}
              </div>
              <p>{bmsepScore.interpretation}</p>
            </div>
          )}
          {savedMessage && <div className="inline-alert info">{savedMessage}</div>}
        </Card>
      )}

      {activeTab === "extras" && (
        <>
          <Card className="radial-clock-card">
            <div className="card-heading">
              <div>
                <div className="eyebrow">TIER 1 VISUAL MODULE · 24-HOUR SLEEP CLOCK</div>
                <h3>Đồng hồ ngủ 24 giờ</h3>
                <p>Điều chỉnh các mốc giờ để quan sát chu kỳ ngủ qua nửa đêm.</p>
              </div>
              <Clock3 size={20} />
            </div>
            <RadialSleepClock />
          </Card>

          <div className="assessment-two-grid">
            <Card>
              <div className="card-heading">
                <div><div className="eyebrow">TIER 1 VISUAL MODULE · LINKED TO LIMINAL ROOM PMR</div><h3>Somatic Arousal Map</h3><p>Chạm vùng cơ thể để ghi nhận mức độ căng cơ/bồn chồn (tự động đồng bộ sang Phòng 2 Liminal PMR và Ma trận 2×2).</p></div>
                <Activity size={20} />
              </div>
              <div className="body-map-layout">
                <svg className="body-map" viewBox="0 0 220 410" role="img" aria-label="Sơ đồ vùng cơ thể có thể chọn">
                  <circle cx="110" cy="40" r="27" />
                  <path d="M80 75 Q110 62 140 75 L154 175 Q150 195 140 208 L143 280 L130 385 L105 385 L110 285 L100 285 L90 385 L66 385 L77 280 L80 208 Q66 195 66 175 Z" />
                  <path d="M80 83 L43 111 L22 223 L40 231 L72 142 M140 83 L177 111 L198 223 L180 231 L148 142" />
                  <path d="M75 170 L145 170 M78 213 L142 213" />
                </svg>
                <div className="body-map-buttons">
                  {REGIONS.map((region) => {
                    const selected = markers.find((item) => item.region === region);
                    return (
                      <div className={`body-region ${selected ? "marked" : ""}`} key={region}>
                        <button type="button" onClick={() => toggleRegion(region)}>{region}<span>{selected ? `Mức ${selected.intensity}` : "Chọn"}</span></button>
                        {selected && (
                          <div className="intensity-control">
                            <small>Mức độ cảm nhận</small>
                            <div>
                              {([1, 2, 3] as const).map((level) => (
                                <button type="button" className={selected.intensity === level ? "selected" : ""} key={level} onClick={() => changeIntensity(region, level)}>{level}</button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="inline-alert info"><Info size={15} /> Đây là ghi nhận chủ quan, không phải đo lường hoạt hóa thần kinh hoặc bản đồ sinh lý.</div>
            </Card>

            <Card>
              <div className="card-heading">
                <div>
                  <div className="eyebrow">ORIGINAL BEHAVIORAL CHECKLIST</div>
                  <h3>Thói quen và môi trường ngủ</h3>
                  <p>Bảng tự phản ánh ngắn của BiWave, không phải thang đo lâm sàng.</p>
                </div>
                <Activity size={20} />
              </div>
              <div className="reflection-list">
                {SLEEP_HABIT_ITEMS.map((item, index) => (
                  <div className="reflection-item" key={item.id}>
                    <div className="reflection-number">{String(index + 1).padStart(2, "0")}</div>
                    <div className="reflection-question"><b>{item.prompt}</b><small>{item.topic}</small></div>
                    <div className="reflection-options">
                      {RESPONSE_OPTIONS.map((option) => (
                        <button
                          type="button"
                          key={option.value}
                          className={`response-chip ${habitResponses[item.id] === option.value ? "selected" : ""}`}
                          onClick={() => setHabitResponses((previous) => ({ ...previous, [item.id]: option.value }))}
                          aria-pressed={habitResponses[item.id] === option.value}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="reflection-footer">
                <span>{habitSummary.answered}/{habitSummary.total} mục đã trả lời</span>
                <button className="button button-secondary" type="button" onClick={saveHabitReflection}>
                  <CheckCircle2 size={15} /> Lưu tự phản ánh
                </button>
              </div>
              <small className="method-small">{habitSummary.note}</small>
            </Card>
          </div>

          <Card className="ema-card">
            <div className="card-heading">
              <div>
                <div className="eyebrow">ECOLOGICAL MOMENTARY ASSESSMENT · ORIGINAL</div>
                <h3>Ghi nhận trạng thái tức thời (EMA Snapshot)</h3>
                <p>Hai mục tự phản ánh bổ trợ song song với thang KSS.</p>
              </div>
              <Activity size={20} />
            </div>
            <div className="ema-grid">
              <label className="field">
                <span>Mức độ tỉnh táo ngay lúc này: {alertness}/10</span>
                <input type="range" min="0" max="10" value={alertness} onChange={(event) => setAlertness(Number(event.target.value))} />
                <small>0 = rất buồn ngủ · 10 = rất tỉnh táo</small>
              </label>
              <label className="field">
                <span>Mức độ căng/bồn chồn bạn cảm nhận: {tension}/10</span>
                <input type="range" min="0" max="10" value={tension} onChange={(event) => setTension(Number(event.target.value))} />
                <small>0 = không cảm nhận · 10 = rất rõ</small>
              </label>
            </div>
            <button className="button button-secondary" type="button" onClick={saveEma}>Lưu snapshot tức thời</button>
          </Card>

          <Card>
            <div className="card-heading">
              <div>
                <div className="eyebrow">INSTRUMENT REGISTRY · V3.0.0</div>
                <h3>Danh mục toàn bộ công cụ &amp; DOI học thuật</h3>
                <p>Phân biệt rõ thang đo chuẩn đã mở khóa, bản dịch làm việc và ứng viên chờ quyền (MOS Sleep-R).</p>
              </div>
              <LockKeyhole size={19} />
            </div>
            <div className="instrument-list">
              {INSTRUMENTS.map((instrument) => {
                const status = registryStatus(instrument.status);
                return (
                  <div className="instrument-row" key={instrument.id}>
                    <div className="instrument-main">
                      <b>{instrument.name}</b>
                      <span>{instrument.localName} · {instrument.recallPeriod}</span>
                      <small>{instrument.note}</small>
                      {instrument.citation && <small className="instrument-citation">{instrument.citation}</small>}
                    </div>
                    <span className={`status-pill ${status.className}`}>{status.label}</span>
                  </div>
                );
              })}
            </div>
          </Card>
          {savedMessage && <div className="inline-alert info">{savedMessage}</div>}
        </>
      )}
    </AppShell>
  );
}
