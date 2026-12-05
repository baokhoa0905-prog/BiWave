"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ChartNoAxesCombined,
  Clock3,
  Download,
  FileText,
  Printer,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { AppShell, Card, PageHeading } from "./AppShell";
import { MetricCard } from "./MetricCard";
import {
  CircadianPhaseChart,
  SevenAxisRadarChart,
  TwoByTwoPatternMatrix,
} from "./SleepProfileCharts";
import { useBiWaveData } from "@/core/use-biwave-data";
import { formatDuration } from "@/core/sleep-calculations";
import { buildSleepProfile } from "@/features/report/report-builder";
import { buildFhirSleepDiaryBundle } from "@/features/report/fhir/export";
import { exportData } from "@/core/storage";
import { PSQI_ID } from "@/features/assessments/psqi/items";
import { ISI_ID } from "@/features/assessments/clinical-scales/isi";
import { ESS_ID } from "@/features/assessments/clinical-scales/ess";
import { DBAS16_ID } from "@/features/assessments/clinical-scales/dbas16";
import { RMEQ_ID } from "@/features/assessments/clinical-scales/rmeq";
import { STOP_BANG_ID } from "@/features/assessments/clinical-scales/stop-bang";
import { IRLSSG_ID } from "@/features/assessments/clinical-scales/irlssg";
import { PHQ4_ID } from "@/features/assessments/clinical-scales/phq4";

const RISK_LABEL: Record<string, string> = {
  low: "Ngưỡng thuận lợi",
  moderate: "Cần theo dõi",
  high: "Nguy cơ cao",
  severe: "Cần đánh giá sớm",
  neutral: "Chưa đánh giá",
};

export function ReportApp() {
  const { data, ready } = useBiWaveData();
  const [layer, setLayer] = useState<"user" | "research">("user");
  const report = useMemo(() => buildSleepProfile(data), [data]);
  const summary = report.diarySummary;
  const synthesis = report.clinicalSynthesis;
  const scheduleEdu = report.sleepScheduleEducation;

  const latest = (id: string) => synthesis.latestByInstrument[id];
  const psqi = latest(PSQI_ID);
  const isi = latest(ISI_ID);
  const ess = latest(ESS_ID);
  const dbas = latest(DBAS16_ID);
  const rmeq = latest(RMEQ_ID);
  const stopBang = latest(STOP_BANG_ID);
  const irlssg = latest(IRLSSG_ID);
  const phq4 = latest(PHQ4_ID);

  const safetyGatekeeperFlags: string[] = [];
  if (stopBang?.clinicalRiskLevel === "high") {
    safetyGatekeeperFlags.push(
      "STOP-Bang Nguy cơ CAO mắc OSA: CBT-I đơn thuần không đủ xử lý rối loạn hô hấp khi ngủ; khuyến nghị đo đa ký giấc ngủ (PSG) / đa ký hô hấp cùng bác sĩ chuyên khoa.",
    );
  }
  if (irlssg?.clinicalRiskLevel === "high" || irlssg?.clinicalRiskLevel === "moderate") {
    safetyGatekeeperFlags.push(
      "IRLSSG Ghi nhận triệu chứng cốt lõi Hội chứng Chân không yên: Cần bác sĩ thần kinh/giấc ngủ chẩn đoán phân biệt (Tiêu chí 5) và đánh giá sắt/ferritin.",
    );
  }
  if (phq4?.clinicalRiskLevel === "high" || phq4?.clinicalRiskLevel === "severe") {
    safetyGatekeeperFlags.push(
      "PHQ-4 Ghi nhận gánh nặng lo âu/khí sắc trầm đáng kể: Khuyến nghị trao đổi cùng chuyên gia tâm lý/bác sĩ (tổng đài hỗ trợ miễn phí tại Việt Nam: 111).",
    );
  }

  const fhirJson = () => {
    const bundle = buildFhirSleepDiaryBundle(data.diaryEntries, data.assessmentRecords);
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/fhir+json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `biwave-fhir-r4-v3-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const profileJson = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `biwave-sleep-profile-v3-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell>
      <PageHeading
        eyebrow="BIWAVE SLEEP PROFILE · TWO-LAYER SCIENTIFIC REPORT"
        title="Báo cáo Hồ sơ & Đặc điểm Giấc ngủ"
        description="Bản tổng hợp phi chẩn đoán có cấu trúc (Non-diagnostic structured sleep profile) gồm 2 lớp đọc: Lớp Người dùng (5 biểu đồ khoa học) và Lớp Chuyên gia / Nghiên cứu."
        action={
          <div className="heading-buttons">
            <button className="button button-secondary" onClick={() => window.print()}>
              <Printer size={16} /> In / PDF
            </button>
            <button className="button button-primary" onClick={profileJson}>
              <Download size={16} /> Xuất JSON
            </button>
          </div>
        }
      />

      <Card className="report-cover">
        <div>
          <div className="eyebrow">BIWAVE · SLEEP PROFILE (SLEEP PROFILE)</div>
          <h2>Hồ sơ giấc ngủ<br /><em>đa tầng thời gian</em></h2>
          <p>
            Tổng hợp từ {summary.nightsRecorded} đêm nhật ký, {synthesis.completedInstrumentsCount}/11 thang đo đã thực hiện và {data.assessmentRecords.length} bản ghi lịch sử.
          </p>
        </div>
        <div className="report-cover-mark">
          <ChartNoAxesCombined size={48} />
          <span>V3.0.0</span>
        </div>
      </Card>

      {/* TWO-LAYER TOGGLE */}
      <div className="layer-toggle-bar no-print">
        <button type="button" className={`layer-tab ${layer === "user" ? "active" : ""}`} onClick={() => setLayer("user")}>
          <b>Lớp 1 · User-Facing Sleep Profile</b>
          <small>5 biểu đồ trực quan, giáo dục &amp; định hướng 3D CBT-I</small>
        </button>
        <button type="button" className={`layer-tab ${layer === "research" ? "active" : ""}`} onClick={() => setLayer("research")}>
          <b>Lớp 2 · Research / Clinician Review</b>
          <small>Chỉ số thô, công thức, cờ an toàn Gatekeeper &amp; HL7 FHIR R4</small>
        </button>
      </div>

      {/* CLINICAL SAFETY GATEKEEPER */}
      {safetyGatekeeperFlags.length > 0 && (
        <Card className="gatekeeper-card">
          <div className="card-heading">
            <div>
              <div className="eyebrow" style={{ color: "#a82424" }}>CLINICAL SAFETY GATEKEEPER · RED-FLAG TRIAGE</div>
              <h3 style={{ color: "#8c1d1d" }}>Cảnh báo an toàn y khoa cần chuyên gia xem xét</h3>
            </div>
            <AlertTriangle size={22} color="#b83226" />
          </div>
          <ul className="gatekeeper-list">
            {safetyGatekeeperFlags.map((flag) => (
              <li key={flag}>{flag}</li>
            ))}
          </ul>
        </Card>
      )}

      <div className="metric-grid report-metrics">
        <MetricCard label="Số đêm ghi nhận" value={String(summary.nightsRecorded)} unit="đêm" hint="Nhật ký hợp lệ" icon={<Clock3 size={19} />} tone="blue" />
        <MetricCard label="TST trung bình" value={summary.averageTotalSleepMinutes === null ? "—" : formatDuration(summary.averageTotalSleepMinutes)} hint="TIB − Pre − SOL − WASO − TW" icon={<Activity size={19} />} tone="violet" />
        <MetricCard label="SOL trung bình" value={summary.averageSleepOnsetLatencyMinutes === null ? "—" : `${Math.round(summary.averageSleepOnsetLatencyMinutes)} phút`} hint="Độ trễ vào giấc" icon={<Clock3 size={19} />} tone="amber" />
        <MetricCard label="SE tổng hợp" value={summary.overallSleepEfficiencyPercent === null ? "—" : `${summary.overallSleepEfficiencyPercent.toFixed(1)}%`} hint="TST tổng / TIB tổng × 100" icon={<ChartNoAxesCombined size={19} />} tone="mint" />
      </div>

      {layer === "user" && (
        <>
          {/* CHARTS A & D: 7-AXIS RADAR + 2x2 PATTERN MATRIX */}
          <div className="report-grid">
            <Card>
              <div className="eyebrow">CHART A · 7-AXIS SLEEP COMPONENT PROFILE</div>
              <h3>Hồ sơ 7 trục thành phần giấc ngủ</h3>
              <SevenAxisRadarChart
                input={{
                  psqiScore: psqi?.score,
                  solMinutes: summary.averageSleepOnsetLatencyMinutes,
                  tstMinutes: summary.averageTotalSleepMinutes,
                  sePercent: summary.overallSleepEfficiencyPercent,
                  wasoMinutes: summary.averageAwakeAfterSleepOnsetMinutes,
                  essScore: ess?.score,
                  dbasMean: dbas?.score,
                }}
              />
            </Card>

            <Card>
              <div className="eyebrow">CHART D · 2×2 SLEEP PATTERN MATRIX</div>
              <h3>Ma trận Kích hoạt Cơ thể vs. Nhận thức</h3>
              <TwoByTwoPatternMatrix
                dbasMean={dbas?.score}
                isiScore={isi?.score}
                somaticMarkers={data.somaticMarkers}
                averageWaso={summary.averageAwakeAfterSleepOnsetMinutes}
              />
            </Card>
          </div>

          {/* CHART B: CIRCADIAN PHASE & SOCIAL JETLAG */}
          <Card style={{ marginBottom: 17 }}>
            <div className="eyebrow">CHART B · CIRCADIAN RHYTHM &amp; SOCIAL JETLAG</div>
            <h3>So sánh Pha Nhịp ngủ: Ngày lịch cố định vs. Ngày tự do</h3>
            <p className="side-description">
              Biểu diễn trung điểm ngủ theo vòng tròn 24 giờ và đối chiếu với Chronotype từ rMEQ. Ghi rõ đây là độ lệch trung điểm thô (chưa hiệu chỉnh MSFsc).
            </p>
            <CircadianPhaseChart
              workdayMidpoint={report.rawSocialJetlag.workdayMidpoint}
              freeDayMidpoint={report.rawSocialJetlag.freeDayMidpoint}
              rawDiffMinutes={report.rawSocialJetlag.rawDifferenceMinutes}
              rmeqRecord={rmeq}
            />
          </Card>

          {/* CHART C: SLEEP EFFICIENCY WATERFALL */}
          <Card className="report-decomposition-card">
            <div className="eyebrow">CHART C · SLEEP EFFICIENCY WATERFALL (TST = TIB − PRE − SOL − WASO − TW)</div>
            <h3>Thác nước Phân rã Kiến trúc Giấc ngủ</h3>
            {summary.averageTib !== null && summary.averageTotalSleepMinutes !== null ? (
              <>
                <div className="sleep-decomposition">
                  {[
                    { label: "Thức trước cố ngủ", value: summary.averagePreSleepAwakeMinutes ?? 0, cls: "decomp-presleep" },
                    { label: "Độ trễ vào giấc (SOL)", value: summary.averageSleepOnsetLatencyMinutes ?? 0, cls: "decomp-sol" },
                    { label: "Thức giữa đêm (WASO)", value: summary.averageAwakeAfterSleepOnsetMinutes ?? 0, cls: "decomp-waso" },
                    { label: "Thức cuối (TW)", value: summary.averageTerminalWakeMinutes ?? 0, cls: "decomp-terminal" },
                    { label: "Thời gian ngủ thực (TST)", value: summary.averageTotalSleepMinutes, cls: "decomp-sleep" },
                  ].map((item) => (
                    <div className="sleep-decomposition-row" key={item.label}>
                      <span>{item.label}</span>
                      <div className="sleep-decomposition-track">
                        <i className={item.cls} style={{ width: `${Math.max(0, Math.min(100, (item.value / summary.averageTib!) * 100))}%` }} />
                      </div>
                      <b>{formatDuration(item.value)}</b>
                    </div>
                  ))}
                </div>
                <div className="inline-alert info">
                  TIB trung bình: {formatDuration(summary.averageTib)} · SE tổng hợp: {summary.overallSleepEfficiencyPercent?.toFixed(1)}%.
                </div>
              </>
            ) : (
              <div className="chart-empty">Cần ít nhất một bản ghi nhật ký hợp lệ để hiển thị biểu đồ thác nước.</div>
            )}
          </Card>

          {/* EDUCATIONAL SLEEP SCHEDULING (SAFE SPIELMAN MODULE) */}
          <Card style={{ marginBottom: 17 }}>
            <div className="card-heading">
              <div>
                <div className="eyebrow">EDUCATIONAL SLEEP SCHEDULING · CLINICIAN-REVIEWED PROTOCOL GATE</div>
                <h3>Phân tích giáo dục về Cửa sổ nằm giường (Nguyên lý Spielman)</h3>
              </div>
              <ShieldCheck size={20} />
            </div>
            <p className="side-description">{scheduleEdu.educationalSummary}</p>
            <div className="inline-alert info" style={{ marginTop: 8 }}>
              {scheduleEdu.safetyGuardrail}
            </div>
          </Card>
        </>
      )}

      {/* CHART E / LAYER 2: CLINICIAN HANDOFF SUMMARY & RESEARCH AUDIT */}
      <Card className="synthesis-card">
        <div className="card-heading">
          <div>
            <div className="eyebrow">CHART E · CLINICIAN HANDOFF SUMMARY &amp; MULTI-DOMAIN SYNTHESIS</div>
            <h3>Tóm tắt Bàn giao Chuyên môn (7 Miền Y học Giấc ngủ)</h3>
            <p className="side-description">
              Tổng hợp xác định từ dữ liệu thô và các thang đo đã hoàn thành — dùng để bác sĩ rà soát nhanh và nhập liệu HL7 FHIR R4.
            </p>
          </div>
          <Stethoscope size={22} />
        </div>
        <div className="synthesis-grid">
          {synthesis.domains.map((dom) => (
            <div className="synthesis-domain-card" key={dom.id}>
              <div className="synthesis-domain-head">
                <b>{dom.domain}</b>
                <span className={`risk-badge risk-${dom.status}`}>{RISK_LABEL[dom.status] ?? dom.status}</span>
              </div>
              <div className="synthesis-metric-line">{dom.summary}</div>
              <small>{dom.actionableNote}</small>
            </div>
          ))}
        </div>
        {synthesis.clinicianDiscussionPoints.length > 0 && (
          <div className="synthesis-notes">
            <b>Điểm gợi ý trao đổi cùng bác sĩ / chuyên gia giấc ngủ:</b>
            <ul>
              {synthesis.clinicianDiscussionPoints.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </div>
        )}
      </Card>

      {layer === "research" && (
        <Card style={{ marginBottom: 17 }}>
          <div className="eyebrow">LAYER 2 · RESEARCH AUDIT TRAIL &amp; RAW INSTRUMENT RECORDS</div>
          <h3>Nhật ký phiên bản thang đo &amp; dữ liệu thô ({data.assessmentRecords.length} bản ghi)</h3>
          {data.assessmentRecords.length ? (
            <div className="instrument-list" style={{ marginTop: 10 }}>
              {data.assessmentRecords.map((record) => (
                <div className="instrument-row" key={record.id}>
                  <div className="instrument-main">
                    <b>{record.instrumentId} ({record.instrumentVersion ?? "v1"})</b>
                    <span>{new Date(record.completedAt).toLocaleString("vi-VN")} · Trạng thái: {record.translationStatus ?? "n/a"}</span>
                    <small>{record.scoreLabel ?? "Bản ghi"}</small>
                  </div>
                  <strong>{record.score ?? "—"}</strong>
                </div>
              ))}
            </div>
          ) : (
            <div className="chart-empty">Chưa có bản ghi thang đo nào.</div>
          )}
        </Card>
      )}

      <Card className="report-limitations">
        <div className="card-heading">
          <div><div className="eyebrow">INTERPRETATION &amp; LIMITATIONS</div><h3>Giới hạn khoa học &amp; đạo đức nghiên cứu</h3></div>
          <FileText size={20} />
        </div>
        <ul>{report.limitations.map((item) => <li key={item}>{item}</li>)}</ul>
        <div className="report-meta">
          <span>Ngày tạo: {ready ? new Date(report.generatedAt).toLocaleString("vi-VN") : "—"}</span>
          <span>Schema: {report.schemaVersion} · Engine V3.0.0</span>
        </div>
      </Card>

      <div className="no-print report-export-row">
        <button className="button button-ghost" onClick={() => exportData(data)}>
          <Download size={16} /> Xuất toàn bộ dữ liệu BiWave (JSON)
        </button>
        <button className="button button-ghost" onClick={fhirJson}>
          <Download size={16} /> Xuất HL7 FHIR R4 Bundle (Nhật ký + LOINC Bảng kiểm)
        </button>
        <small>FHIR R4 Bundle hỗ trợ mã LOINC tham chiếu (PSQI 93832-4, ISI 83107-3, ESS 83106-5, PHQ-4 70272-0); cần thẩm định Implementation Guide trước khi tích hợp bệnh án điện tử.</small>
      </div>
    </AppShell>
  );
}
