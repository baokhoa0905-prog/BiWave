"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlarmClock,
  Camera,
  Coffee,
  Download,
  FlaskConical,
  HelpCircle,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sliders,
  Sun,
  Trash2,
  Wind,
} from "lucide-react";
import { AppShell, Card, PageHeading } from "./AppShell";
import { useBiWaveData } from "@/core/use-biwave-data";
import { calculateSleepMetrics } from "@/core/sleep-calculations";
import {
  evaluateSleepInertia,
  generateStroopItem,
  STROOP_COLORS,
  summarizePvtSession,
  type PvtTrial,
  type StroopItem,
} from "@/features/lab/vigilance-engine";
import {
  buildCaffeineNapPlan,
  computeAdaptiveEmaSol,
  formatHourLabel,
  simulateCaffeinePharmacokinetics,
  VN_BEVERAGE_PRESETS,
  type CaffeineIntakeEvent,
  type CaffeinePkProfile,
} from "@/features/lab/caffeine-pk";
import {
  calculatePrcLightShift,
  calculateResonanceBreathing,
  rankProtocolsMcdm,
  type ContraindicationFlag,
  type SymptomVector,
} from "@/features/lab/mcdm-protocols";
import {
  assignResearchCohortArm,
  buildAnonymizedResearchCsv,
  computeDescriptiveStats,
  computePearsonCorrelation,
} from "@/features/lab/research-stats";

type LabTab = "pvt" | "caffeine" | "light_room" | "mcdm" | "stats";

const LAB_HELP: Record<LabTab, string> = {
  pvt: "PVT-B dùng performance.now() đo phản xạ đến mili-giây; RT > 500 ms được tính là Lapse (dấu hiệu vi giấc ngủ). Bài Stroop 30 giây đo quán tính giấc ngủ buổi sáng.",
  caffeine: "Áp dụng phương trình dược động học bậc 1 C(t) = Σ D·(1 − e^(-ka·t))·0.5^(t/t½) và công thức EMA α = 0.3 tự cập nhật tốc độ vào giấc cá nhân.",
  light_room: "Camera chỉ đọc trung bình giá trị RGB trên Canvas cục bộ (không lưu hay gửi ảnh) để ước tính Lux và tỷ lệ kênh Xanh dương (Blue Ratio).",
  mcdm: "Tính tích vô hướng (Dot Product) giữa Vector triệu chứng của bạn và 20 phác đồ chuẩn, đồng thời lọc tự động các chống chỉ định an toàn.",
  stats: "Tính trực tiếp trung bình, độ lệch chuẩn (SD), hệ số tương quan Pearson r, p-value gần đúng và xuất file CSV ẩn danh phục vụ phân tích nghiên cứu.",
};

export function SleepLabApp() {
  const { data } = useBiWaveData();
  const [tab, setTab] = useState<LabTab>("pvt");
  const [showHelp, setShowHelp] = useState(false);

  // ================= TAB 1: PVT-B & STROOP SLEEP INERTIA =================
  const [pvtDurationSec, setPvtDurationSec] = useState<60 | 180>(60);
  const [pvtState, setPvtState] = useState<"idle" | "waiting" | "stimulus" | "done">("idle");
  const [pvtRemainingSec, setPvtRemainingSec] = useState<number>(60);
  const [pvtLiveMs, setPvtLiveMs] = useState<number>(0);
  const [pvtTrials, setPvtTrials] = useState<PvtTrial[]>([]);
  const [pvtFeedback, setPvtFeedback] = useState<string>("");

  const pvtStimStartRef = useRef<number>(0);
  const pvtIsiRef = useRef<number>(0);
  const pvtTimeoutRef = useRef<number | null>(null);
  const pvtRafRef = useRef<number | null>(null);
  const pvtEndTimeRef = useRef<number>(0);

  // Stroop 30s state
  const [stroopActive, setStroopActive] = useState(false);
  const [stroopTimeLeft, setStroopTimeLeft] = useState(30);
  const [stroopItem, setStroopItem] = useState<StroopItem>(() => generateStroopItem());
  const [stroopAttempts, setStroopAttempts] = useState(0);
  const [stroopCorrect, setStroopCorrect] = useState(0);
  const [stroopTotalMs, setStroopTotalMs] = useState(0);
  const stroopStartRef = useRef<number>(0);

  const stopPvt = useCallback(() => {
    if (pvtTimeoutRef.current !== null) window.clearTimeout(pvtTimeoutRef.current);
    if (pvtRafRef.current !== null) window.cancelAnimationFrame(pvtRafRef.current);
    pvtTimeoutRef.current = null;
    pvtRafRef.current = null;
  }, []);

  const scheduleNextStimulus = useCallback(() => {
    const now = performance.now();
    if (now >= pvtEndTimeRef.current) {
      stopPvt();
      setPvtState("done");
      setPvtRemainingSec(0);
      return;
    }
    setPvtState("waiting");
    setPvtLiveMs(0);
    // Random ISI 2000–7000 ms (official PVT-B range)
    const isi = 2000 + Math.floor(Math.random() * 5000);
    pvtIsiRef.current = isi;
    pvtTimeoutRef.current = window.setTimeout(() => {
      if (performance.now() >= pvtEndTimeRef.current) {
        stopPvt();
        setPvtState("done");
        return;
      }
      pvtStimStartRef.current = performance.now();
      setPvtState("stimulus");
      const tick = () => {
        setPvtLiveMs(Math.round(performance.now() - pvtStimStartRef.current));
        pvtRafRef.current = window.requestAnimationFrame(tick);
      };
      pvtRafRef.current = window.requestAnimationFrame(tick);
    }, isi);
  }, [stopPvt]);

  function startPvt() {
    stopPvt();
    setPvtTrials([]);
    setPvtFeedback("");
    setPvtRemainingSec(pvtDurationSec);
    pvtEndTimeRef.current = performance.now() + pvtDurationSec * 1000;
    scheduleNextStimulus();
  }

  const handlePvtResponse = useCallback(() => {
    if (pvtState === "waiting") {
      if (pvtTimeoutRef.current !== null) window.clearTimeout(pvtTimeoutRef.current);
      setPvtTrials((curr) => [
        ...curr,
        { trialIndex: curr.length + 1, isiMs: pvtIsiRef.current, rtMs: 0, isLapse: false, isFalseStart: true },
      ]);
      setPvtFeedback("Bấm sớm trước khi số đỏ hiện (False Start)!");
      scheduleNextStimulus();
    } else if (pvtState === "stimulus") {
      if (pvtRafRef.current !== null) window.cancelAnimationFrame(pvtRafRef.current);
      const rt = Math.round(performance.now() - pvtStimStartRef.current);
      const isLapse = rt > 500;
      setPvtTrials((curr) => [
        ...curr,
        { trialIndex: curr.length + 1, isiMs: pvtIsiRef.current, rtMs: rt, isLapse, isFalseStart: rt < 100 },
      ]);
      setPvtFeedback(isLapse ? `${rt} ms — Chậm > 500 ms (Lapse)` : `${rt} ms — Tốt!`);
      scheduleNextStimulus();
    }
  }, [pvtState, scheduleNextStimulus]);

  // Countdown timer for active PVT
  useEffect(() => {
    if (pvtState !== "waiting" && pvtState !== "stimulus") return;
    const id = window.setInterval(() => {
      const rem = Math.max(0, Math.ceil((pvtEndTimeRef.current - performance.now()) / 1000));
      setPvtRemainingSec(rem);
      if (rem <= 0) {
        stopPvt();
        setPvtState("done");
      }
    }, 300);
    return () => window.clearInterval(id);
  }, [pvtState, stopPvt]);

  // Spacebar shortcut for PVT
  useEffect(() => {
    if (pvtState !== "waiting" && pvtState !== "stimulus") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        handlePvtResponse();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pvtState, handlePvtResponse]);

  useEffect(() => () => stopPvt(), [stopPvt]);

  // Stroop timer
  useEffect(() => {
    if (!stroopActive) return;
    const id = window.setInterval(() => {
      setStroopTimeLeft((t) => {
        if (t <= 1) {
          setStroopActive(false);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [stroopActive]);

  function startStroop() {
    setStroopAttempts(0);
    setStroopCorrect(0);
    setStroopTotalMs(0);
    setStroopTimeLeft(30);
    setStroopItem(generateStroopItem());
    stroopStartRef.current = performance.now();
    setStroopActive(true);
  }

  function answerStroop(colorId: StroopItem["inkColorId"]) {
    if (!stroopActive) return;
    const dt = performance.now() - stroopStartRef.current;
    setStroopAttempts((a) => a + 1);
    if (colorId === stroopItem.inkColorId) setStroopCorrect((c) => c + 1);
    setStroopTotalMs((ms) => ms + dt);
    setStroopItem(generateStroopItem());
    stroopStartRef.current = performance.now();
  }

  const latestDiaryHours = useMemo(() => {
    if (data.diaryEntries.length === 0) return null;
    const m = calculateSleepMetrics(data.diaryEntries[0]);
    return m.tstMinutes / 60;
  }, [data.diaryEntries]);

  const pvtSummary = useMemo(
    () => summarizePvtSession(pvtTrials, latestDiaryHours),
    [pvtTrials, latestDiaryHours]
  );
  const inertiaSummary = useMemo(
    () => evaluateSleepInertia(stroopAttempts, stroopCorrect, stroopTotalMs),
    [stroopAttempts, stroopCorrect, stroopTotalMs]
  );

  // ================= TAB 2: CAFFEINE PK & CAFFEINE NAP =================
  const [pkProfile, setPkProfile] = useState<CaffeinePkProfile>({
    weightKg: 60,
    age: 18,
    gender: "male",
    isSmoker: false,
    bedtimeHour: 23,
    sensitivity: "normal",
  });
  const [intakes, setIntakes] = useState<CaffeineIntakeEvent[]>([
    { id: "c1", name: "Cà phê sữa đá", mg: 110, hourOfDay: 8.5 },
    { id: "c2", name: "Trà sữa trân châu / Ô long", mg: 65, hourOfDay: 14.5 },
  ]);
  const [selectedPresetId, setSelectedPresetId] = useState(VN_BEVERAGE_PRESETS[0].id);
  const [drinkHour, setDrinkHour] = useState(13.5);
  const [napDebt, setNapDebt] = useState<"normal" | "mild" | "heavy">("mild");
  const [napCountdownSec, setNapCountdownSec] = useState<number | null>(null);

  const diarySols = useMemo(
    () => data.diaryEntries.map((e) => calculateSleepMetrics(e).solMinutes).reverse(),
    [data.diaryEntries]
  );
  const adaptiveEmaSol = useMemo(() => computeAdaptiveEmaSol(diarySols, 12, 0.3), [diarySols]);

  const pkReport = useMemo(
    () => simulateCaffeinePharmacokinetics(pkProfile, intakes, 50),
    [pkProfile, intakes]
  );
  const currentHourDec = new Date().getHours() + new Date().getMinutes() / 60;
  const napPlan = useMemo(
    () => buildCaffeineNapPlan(pkProfile, napDebt, currentHourDec, diarySols.length > 0 ? adaptiveEmaSol : null),
    [pkProfile, napDebt, currentHourDec, diarySols.length, adaptiveEmaSol]
  );

  // Gentle rising Web Audio chime when Caffeine Nap timer finishes
  useEffect(() => {
    if (napCountdownSec === null) return;
    if (napCountdownSec <= 0) {
      try {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new Ctx();
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(320, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(520, ctx.currentTime + 2.5);
        g.gain.setValueAtTime(0.01, ctx.currentTime);
        g.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 1.5);
        g.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 3.0);
        osc.connect(g).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 3.1);
      } catch {
        // AudioContext blocked
      }
      setNapCountdownSec(null);
      return;
    }
    const t = window.setTimeout(() => setNapCountdownSec((s) => (s !== null ? s - 1 : null)), 1000);
    return () => window.clearTimeout(t);
  }, [napCountdownSec]);

  function addDrink() {
    const preset = VN_BEVERAGE_PRESETS.find((b) => b.id === selectedPresetId) ?? VN_BEVERAGE_PRESETS[0];
    setIntakes((curr) => [
      ...curr,
      { id: `${Date.now()}`, name: preset.name, mg: preset.defaultMg, hourOfDay: drinkHour },
    ]);
  }

  // ================= TAB 3: CAMERA AMBIENT LIGHT SENSOR & 2D SVG BEDROOM AUDIT =================
  const [camActive, setCamActive] = useState(false);
  const [camError, setCamError] = useState("");
  const [luxEst, setLuxEst] = useState(42);
  const [blueRatioPct, setBlueRatioPct] = useState(34);
  const [redShiftOn, setRedShiftOn] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const camStreamRef = useRef<MediaStream | null>(null);

  const [roomState, setRoomState] = useState({
    tempHigh: true, // > 26 C
    brightLight: true, // > 30 lux
    phoneOnBed: true,
    clockVisible: true,
    noiseHigh: false,
  });

  const stopCamera = useCallback(() => {
    if (camStreamRef.current) {
      camStreamRef.current.getTracks().forEach((tr) => tr.stop());
      camStreamRef.current = null;
    }
    setCamActive(false);
  }, []);

  async function toggleCameraSensor() {
    if (camActive) {
      stopCamera();
      return;
    }
    setCamError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      camStreamRef.current = stream;
      setCamActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      setCamError("Không mở được camera trên thiết bị này — bạn có thể kéo thanh mô phỏng ánh sáng bên dưới.");
    }
  }

  useEffect(() => {
    if (!camActive) return;
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 48;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const id = window.setInterval(() => {
      if (!videoRef.current || !ctx || videoRef.current.readyState < 2) return;
      ctx.drawImage(videoRef.current, 0, 0, 64, 48);
      const px = ctx.getImageData(0, 0, 64, 48).data;
      let sumR = 0, sumG = 0, sumB = 0;
      const count = px.length / 4;
      for (let i = 0; i < px.length; i += 4) {
        sumR += px[i];
        sumG += px[i + 1];
        sumB += px[i + 2];
      }
      const avgR = sumR / count;
      const avgG = sumG / count;
      const avgB = sumB / count;
      const relLum = 0.2126 * avgR + 0.7152 * avgG + 0.0722 * avgB;
      const estLux = Math.round((relLum / 255) * 320);
      const bRatio = Math.round((avgB / Math.max(1, avgR + avgG + avgB)) * 100);
      setLuxEst(estLux);
      setBlueRatioPct(bRatio);
    }, 600);
    return () => window.clearInterval(id);
  }, [camActive]);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const melatoninRiskPct = Math.min(98, Math.round(Math.min(60, luxEst * 0.45) + Math.max(0, blueRatioPct - 24) * 2.2));
  const envPenalties = [
    roomState.tempHigh ? { pts: 20, fix: "Hạ nhiệt độ phòng xuống 20–23°C hoặc mở thoáng để hỗ trợ giảm thân nhiệt lõi." } : null,
    roomState.brightLight ? { pts: 25, fix: "Tắt đèn trần trắng, chuyển sang đèn ngủ vàng ấm < 30 lux trước ngủ 60 phút." } : null,
    roomState.phoneOnBed ? { pts: 25, fix: "Đặt điện thoại sạc ngoài tầm với để bảo vệ liên kết giường = giấc ngủ." } : null,
    roomState.clockVisible ? { pts: 15, fix: "Xoay mặt đồng hồ đi hướng khác để tránh phản xạ đếm ngược giờ ban đêm." } : null,
    roomState.noiseHigh ? { pts: 15, fix: "Bật Pink Noise nhẹ 40–50 dB ở mục Customize Your Sound để che tạp âm." } : null,
  ].filter((x): x is { pts: number; fix: string } => x !== null);
  const envScore = Math.max(0, 100 - envPenalties.reduce((a, b) => a + b.pts, 0));

  // ================= TAB 4: MCDM 20 PROTOCOLS + RESONANCE BREATHING + PRC =================
  const [symptoms, setSymptoms] = useState<SymptomVector>({ SOL: 8, WASO: 4, Anxiety: 7, Daytime_Fatigue: 6 });
  const [contras, setContras] = useState<ContraindicationFlag[]>([]);
  const [breathHeight, setBreathHeight] = useState(168);
  const [breathGender, setBreathGender] = useState<"male" | "female" | "other">("male");
  const [pacerOn, setPacerOn] = useState(false);
  const [curWake, setCurWake] = useState(10.5);
  const [targetWake, setTargetWake] = useState(6.5);

  const rankedProtocols = useMemo(() => rankProtocolsMcdm(symptoms, contras), [symptoms, contras]);
  const resBreath = useMemo(() => calculateResonanceBreathing(breathHeight, breathGender), [breathHeight, breathGender]);
  const prcPlan = useMemo(() => calculatePrcLightShift(curWake, targetWake), [curWake, targetWake]);

  function toggleContra(flag: ContraindicationFlag) {
    setContras((curr) => (curr.includes(flag) ? curr.filter((x) => x !== flag) : [...curr, flag]));
  }

  // ================= TAB 5: LONGITUDINAL STATS & RESEARCH EXPORT =================
  const [studyCode, setStudyCode] = useState("HS01");
  const cohortArm = useMemo(() => assignResearchCohortArm(studyCode), [studyCode]);

  const longitudinal = useMemo(() => {
    const metrics = data.diaryEntries.map((e) => ({
      date: e.date,
      ...calculateSleepMetrics(e),
    }));
    const seVals = metrics.map((m) => m.sleepEfficiency ?? 0);
    const solVals = metrics.map((m) => m.solMinutes);
    const tstVals = metrics.map((m) => Number((m.tstMinutes / 60).toFixed(2)));
    const dates = metrics.map((m) => m.date);
    return {
      seStats: computeDescriptiveStats(seVals),
      solStats: computeDescriptiveStats(solVals),
      tstStats: computeDescriptiveStats(tstVals),
      corrSolSe: computePearsonCorrelation(solVals, seVals, dates),
    };
  }, [data.diaryEntries]);

  function downloadResearchCsv() {
    const csv = buildAnonymizedResearchCsv(data, studyCode);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `biwave-research-${studyCode || "ANON"}-${cohortArm}.csv`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  return (
    <AppShell>
      {redShiftOn && <div className="red-shift-overlay" aria-hidden="true" />}

      <PageHeading
        eyebrow="Digital Behavioral Sleep Lab · Thuật toán Sinh lý & Đo lường Khách quan"
        title="Phòng Lab Sinh lý & Can thiệp Giấc ngủ"
        description="Công cụ đo phản xạ PVT-B, dược động học Caffeine, cảm biến ánh sáng xanh, bản đồ phòng ngủ SVG, gợi ý 20 phác đồ MCDM và thống kê tương quan."
        action={
          <button
            type="button"
            className={`q-help-btn ${showHelp ? "active" : ""}`}
            title="Giải thích cơ sở toán học của tab đang mở"
            onClick={() => setShowHelp((v) => !v)}
          >
            <HelpCircle size={17} />
          </button>
        }
      />

      {showHelp && <div className="inline-alert info" style={{ marginBottom: 14 }}>{LAB_HELP[tab]}</div>}

      <div className="hotspot-bar" style={{ marginBottom: 16 }}>
        <button type="button" className={`hotspot-chip ${tab === "pvt" ? "selected" : ""}`} onClick={() => setTab("pvt")}>
          <Activity size={14} /> 1. Phản xạ PVT-B &amp; Stroop
        </button>
        <button type="button" className={`hotspot-chip ${tab === "caffeine" ? "selected" : ""}`} onClick={() => setTab("caffeine")}>
          <Coffee size={14} /> 2. Dược động Caffeine &amp; Nap
        </button>
        <button type="button" className={`hotspot-chip ${tab === "light_room" ? "selected" : ""}`} onClick={() => setTab("light_room")}>
          <Sun size={14} /> 3. Ánh sáng Xanh &amp; Phòng ngủ 2D
        </button>
        <button type="button" className={`hotspot-chip ${tab === "mcdm" ? "selected" : ""}`} onClick={() => setTab("mcdm")}>
          <Sliders size={14} /> 4. Gợi ý 20 Phác đồ (MCDM)
        </button>
        <button type="button" className={`hotspot-chip ${tab === "stats" ? "selected" : ""}`} onClick={() => setTab("stats")}>
          <FlaskConical size={14} /> 5. Tương quan &amp; Xuất Nghiên cứu
        </button>
      </div>

      {/* ==================== TAB 1: PVT-B & SLEEP INERTIA ==================== */}
      {tab === "pvt" && (
        <div className="two-column-layout">
          <Card>
            <div className="card-heading">
              <div>
                <div className="eyebrow">Psychomotor Vigilance Task (performance.now)</div>
                <h3>Bài kiểm tra Phản xạ Tỉnh táo PVT-B</h3>
              </div>
              <div className="segmented" style={{ width: "auto" }}>
                <button type="button" className={pvtDurationSec === 60 ? "selected" : ""} onClick={() => setPvtDurationSec(60)}>60s Nhanh</button>
                <button type="button" className={pvtDurationSec === 180 ? "selected" : ""} onClick={() => setPvtDurationSec(180)}>3 phút Chuẩn</button>
              </div>
            </div>

            <button
              type="button"
              className={`pvt-stage pvt-${pvtState}`}
              onClick={pvtState === "waiting" || pvtState === "stimulus" ? handlePvtResponse : startPvt}
            >
              {pvtState === "idle" && (
                <span>Bấm vào đây để bắt đầu · Khi số màu đỏ bật sáng, bấm <b>Space</b> hoặc chạm ngay!</span>
              )}
              {pvtState === "waiting" && (
                <span>Đợi tín hiệu đỏ… ({pvtRemainingSec}s còn lại)</span>
              )}
              {pvtState === "stimulus" && (
                <strong className="pvt-ms-readout">{pvtLiveMs} ms</strong>
              )}
              {pvtState === "done" && (
                <span>Hoàn tất {pvtSummary.validTrials} lượt đo · Bấm để đo lại</span>
              )}
            </button>

            <div className="bmsep-actions" style={{ marginTop: 12 }}>
              <button type="button" className="button button-primary" onClick={startPvt}>
                <Play size={15} /> {pvtState === "idle" || pvtState === "done" ? "Bắt đầu đo PVT" : "Chạy lại"}
              </button>
              {(pvtState === "waiting" || pvtState === "stimulus") && (
                <button type="button" className="button button-secondary" onClick={() => { stopPvt(); setPvtState("done"); }}>
                  <Pause size={15} /> Dừng &amp; Xem kết quả
                </button>
              )}
              {pvtFeedback && <span style={{ fontSize: 13, fontWeight: 600, color: "#355c50" }}>{pvtFeedback}</span>}
            </div>

            {pvtSummary.validTrials > 0 && (
              <>
                <div className="sound-metrics-strip" style={{ marginTop: 14 }}>
                  <div><small>RT Trung bình</small><strong>{pvtSummary.meanRtMs} ms</strong></div>
                  <div><small>Lapses (&gt;500 ms)</small><strong>{pvtSummary.lapsesCount} lần</strong></div>
                  <div><small>Tốc độ 1/RT</small><strong>{pvtSummary.reciprocalSpeed}</strong></div>
                  <div><small>Độ dốc mệt mỏi</small><strong>{pvtSummary.fatigueSlopeMsPerTrial} ms/lượt</strong></div>
                </div>
                <div className="inline-alert info">{pvtSummary.interpretation}</div>
              </>
            )}
          </Card>

          <Card>
            <div className="card-heading">
              <div>
                <div className="eyebrow">Đo Quán tính Giấc ngủ (Sleep Inertia · 30 giây)</div>
                <h3>Bài test Stroop chọn MÀU CHỮ</h3>
                <p>Chọn nhanh màu sắc của chữ đang hiển thị (không đọc nghĩa chữ) ngay khi mới ngủ dậy.</p>
              </div>
              <AlarmClock size={20} />
            </div>

            <div className="stroop-box">
              {stroopActive ? (
                <>
                  <small>Còn {stroopTimeLeft} giây · Đúng {stroopCorrect}/{stroopAttempts}</small>
                  <div className="stroop-word" style={{ color: stroopItem.inkColorHex }}>{stroopItem.word}</div>
                  <div className="stroop-btn-row">
                    {STROOP_COLORS.map((c) => (
                      <button
                        type="button"
                        key={c.id}
                        className="button button-secondary"
                        style={{ borderColor: c.hex, color: c.hex }}
                        onClick={() => answerStroop(c.id)}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <button type="button" className="button button-primary" onClick={startStroop}>
                  <Play size={15} /> Bắt đầu Stroop 30 giây
                </button>
              )}
            </div>

            {stroopAttempts > 0 && !stroopActive && (
              <div className="sound-metrics-strip" style={{ marginTop: 14 }}>
                <div><small>Chỉ số Quán tính</small><strong>{inertiaSummary.inertiaIndex}/100</strong></div>
                <div><small>Độ chính xác</small><strong>{inertiaSummary.accuracyPct}%</strong></div>
                <div><small>Tốc độ TB</small><strong>{inertiaSummary.avgSpeedMs} ms</strong></div>
                <div><small>Đánh giá</small><strong>{inertiaSummary.tierLabel}</strong></div>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* ==================== TAB 2: CAFFEINE PK & CAFFEINE NAP ==================== */}
      {tab === "caffeine" && (
        <div className="two-column-layout">
          <Card>
            <div className="card-heading">
              <div>
                <div className="eyebrow">Dược động học (Pharmacokinetics) · Đường cong 24h</div>
                <h3>Mô phỏng nồng độ Caffeine trong máu</h3>
              </div>
              <Coffee size={20} />
            </div>

            <div className="form-grid two">
              <label className="field">
                <span>Cân nặng (kg)</span>
                <input type="number" min={30} max={150} value={pkProfile.weightKg} onChange={(e) => setPkProfile((p) => ({ ...p, weightKg: Number(e.target.value) || 60 }))} />
              </label>
              <label className="field">
                <span>Độ tuổi</span>
                <input type="number" min={12} max={90} value={pkProfile.age} onChange={(e) => setPkProfile((p) => ({ ...p, age: Number(e.target.value) || 18 }))} />
              </label>
              <label className="field">
                <span>Giờ đi ngủ mục tiêu ({formatHourLabel(pkProfile.bedtimeHour)})</span>
                <input type="range" min={20} max={26} step={0.5} value={pkProfile.bedtimeHour} onChange={(e) => setPkProfile((p) => ({ ...p, bedtimeHour: Number(e.target.value) }))} />
              </label>
              <label className="field">
                <span>Độ nhạy Caffeine</span>
                <select value={pkProfile.sensitivity} onChange={(e) => setPkProfile((p) => ({ ...p, sensitivity: e.target.value as CaffeinePkProfile["sensitivity"] }))}>
                  <option value="low">Thấp (đào thải nhanh)</option>
                  <option value="normal">Trung bình</option>
                  <option value="high">Nhạy cảm (đào thải chậm)</option>
                </select>
              </label>
            </div>

            <label className="check-line" style={{ marginTop: 10 }}>
              <input type="checkbox" checked={pkProfile.isSmoker} onChange={(e) => setPkProfile((p) => ({ ...p, isSmoker: e.target.checked }))} />
              <span>Có hút thuốc lá (cảm ứng CYP1A2 rút ngắn thời gian bán rã t½)</span>
            </label>

            <div className="interactive-mini-box" style={{ marginTop: 14 }}>
              <div className="form-grid two">
                <label className="field">
                  <span>Đồ uống phổ biến tại Việt Nam</span>
                  <select value={selectedPresetId} onChange={(e) => setSelectedPresetId(e.target.value)}>
                    {VN_BEVERAGE_PRESETS.map((b) => (
                      <option key={b.id} value={b.id}>{b.name} (~{b.defaultMg} mg)</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Thời điểm uống ({formatHourLabel(drinkHour)})</span>
                  <input type="range" min={6} max={22} step={0.5} value={drinkHour} onChange={(e) => setDrinkHour(Number(e.target.value))} />
                </label>
              </div>
              <button type="button" className="button button-secondary" style={{ marginTop: 10 }} onClick={addDrink}>
                <Plus size={14} /> Thêm đồ uống vào biểu đồ
              </button>
            </div>

            <div className="cbt-thought-list" style={{ marginTop: 12, maxHeight: 160 }}>
              {intakes.map((ev) => (
                <div key={ev.id} className="caffeine-row">
                  <span><b>{formatHourLabel(ev.hourOfDay)}</b> · {ev.name} ({ev.mg} mg)</span>
                  <button type="button" className="icon-button danger" aria-label="Xóa" onClick={() => setIntakes((c) => c.filter((x) => x.id !== ev.id))}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </Card>

          <div className="stack-column">
            <Card>
              <div className="sound-metrics-strip">
                <div><small>Bán rã t½ cá nhân</small><strong>{pkReport.halfLifeHours} giờ</strong></div>
                <div><small>Tồn dư giờ ngủ</small><strong>{pkReport.bedtimeResidualMg} mg</strong></div>
                <div><small>Giờ giới nghiêm (&lt;50 mg)</small><strong>{pkReport.curfewHour ? formatHourLabel(pkReport.curfewHour) : "—"}</strong></div>
                <div><small>Ngưỡng an toàn/ngày</small><strong>{pkReport.totalIntakeMg}/{pkReport.safeDailyLimitMg} mg</strong></div>
              </div>

              {/* 24h PK Decay SVG Curve */}
              <svg viewBox="0 0 560 190" className="spectrum-svg" role="img" aria-label="Đường cong phân rã Caffeine">
                <rect x="0" y="0" width="560" height="190" rx="10" fill="#FAF7F2" stroke="#E6DFD5" />
                {/* 50mg sleep disruption threshold */}
                <line x1="0" y1={165 - (50 / 260) * 145} x2="560" y2={165 - (50 / 260) * 145} stroke="#c85a47" strokeDasharray="5 4" strokeWidth="1.5" />
                <text x="8" y={161 - (50 / 260) * 145} fontSize="10.5" fill="#b44a38">Ngưỡng cản ngủ sâu (50 mg)</text>
                <path
                  d={pkReport.curve
                    .map((pt, idx) => {
                      const x = ((pt.hour - 6) / 18) * 540 + 10;
                      const y = 165 - (Math.min(260, pt.mg) / 260) * 145;
                      return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
                    })
                    .join(" ")}
                  fill="none"
                  stroke="#355c50"
                  strokeWidth="2.6"
                />
                <text x="10" y="182" fontSize="10.5" fill="#6b645a">06:00</text>
                <text x="190" y="182" fontSize="10.5" fill="#6b645a">12:00</text>
                <text x="370" y="182" fontSize="10.5" fill="#6b645a">18:00</text>
                <text x="515" y="182" fontSize="10.5" fill="#6b645a">24:00</text>
              </svg>

              <div className={`inline-alert ${pkReport.exceedsBedtimeThreshold ? "error" : "success"}`} style={{ marginTop: 10 }}>
                {pkReport.summary}
              </div>
            </Card>

            <Card>
              <div className="eyebrow">Chiến thuật Caffeine Nap · Adaptive EMA SOL ({adaptiveEmaSol} phút)</div>
              <h3>Máy tính &amp; Hẹn giờ Caffeine Nap</h3>
              <div className="segmented" style={{ marginTop: 10 }}>
                {([
                  { id: "normal", label: "Ngủ bình thường" },
                  { id: "mild", label: "Thiếu ngủ 1–2 đêm" },
                  { id: "heavy", label: "Nợ ngủ mùa thi" },
                ] as const).map((lv) => (
                  <button type="button" key={lv.id} className={napDebt === lv.id ? "selected" : ""} onClick={() => setNapDebt(lv.id)}>
                    {lv.label}
                  </button>
                ))}
              </div>
              <p className="side-description" style={{ marginTop: 10 }}>{napPlan.guidance}</p>
              <div className="bmsep-actions" style={{ marginTop: 10 }}>
                <button
                  type="button"
                  className="button button-primary"
                  onClick={() => setNapCountdownSec(napCountdownSec === null ? napPlan.alarmDurationMin * 60 : null)}
                >
                  <AlarmClock size={15} />
                  {napCountdownSec === null
                    ? `Đặt báo thức Caffeine Nap (${napPlan.alarmDurationMin} phút)`
                    : `Đang đếm ngược: ${Math.floor(napCountdownSec / 60)}:${String(napCountdownSec % 60).padStart(2, "0")} (Dừng)`}
                </button>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: BLUE LIGHT SENSOR & 2D SVG BEDROOM AUDIT ==================== */}
      {tab === "light_room" && (
        <div className="two-column-layout">
          <Card>
            <div className="card-heading">
              <div>
                <div className="eyebrow">Web Camera Canvas API · Không lưu ảnh</div>
                <h3>Đo Ánh sáng Môi trường &amp; Tỷ lệ Ánh sáng Xanh</h3>
              </div>
              <Camera size={20} />
            </div>

            <video ref={videoRef} muted playsInline style={{ display: "none" }} />

            <div className="bmsep-actions">
              <button type="button" className="button button-primary" onClick={toggleCameraSensor}>
                <Camera size={15} /> {camActive ? "Tắt cảm biến Camera" : "Bật đo ánh sáng bằng Camera"}
              </button>
              <button type="button" className="button button-secondary" onClick={() => setRedShiftOn((v) => !v)}>
                {redShiftOn ? "Tắt bộ lọc Đỏ dịu (Red-Shift)" : "Bật bộ lọc Đỏ dịu bảo vệ Melatonin"}
              </button>
            </div>
            {camError && <div className="inline-alert info" style={{ marginTop: 10 }}>{camError}</div>}

            <div className="sound-metrics-strip" style={{ marginTop: 14 }}>
              <div><small>Độ rọi ước tính</small><strong>{luxEst} Lux</strong></div>
              <div><small>Tỷ lệ kênh Xanh dương</small><strong>{blueRatioPct}%</strong></div>
              <div><small>Nguy cơ ức chế Melatonin</small><strong>{melatoninRiskPct}%</strong></div>
              <div><small>Khuyến nghị tối</small><strong>&lt; 30 Lux</strong></div>
            </div>

            <div className="form-grid two" style={{ marginTop: 10 }}>
              <label className="field">
                <span>Mô phỏng thủ công Độ rọi ({luxEst} Lux)</span>
                <input type="range" min={2} max={280} value={luxEst} onChange={(e) => setLuxEst(Number(e.target.value))} />
              </label>
              <label className="field">
                <span>Mô phỏng Tỷ lệ Xanh dương ({blueRatioPct}%)</span>
                <input type="range" min={15} max={60} value={blueRatioPct} onChange={(e) => setBlueRatioPct(Number(e.target.value))} />
              </label>
            </div>
          </Card>

          <Card>
            <div className="card-heading">
              <div>
                <div className="eyebrow">Interactive 2D SVG Bedroom Audit</div>
                <h3>Bản đồ Phòng ngủ ({envScore}/100 điểm)</h3>
                <p>Chạm trực tiếp vào từng vật thể trong tranh để đổi trạng thái thực tế của phòng bạn.</p>
              </div>
            </div>

            <svg viewBox="0 0 460 220" className="bedroom-svg" role="img" aria-label="Bản đồ phòng ngủ tương tác 2D">
              <rect
                x="0"
                y="0"
                width="460"
                height="220"
                rx="14"
                fill={roomState.brightLight ? "#f4efe4" : "#242e29"}
                stroke="#d6cdc0"
              />
              {/* Lamp / Window */}
              <g style={{ cursor: "pointer" }} onClick={() => setRoomState((r) => ({ ...r, brightLight: !r.brightLight }))}>
                <rect x="26" y="22" width="90" height="58" rx="8" fill={roomState.brightLight ? "#ffe799" : "#3b4c45"} stroke="#a59a8a" />
                <text x="71" y="55" textAnchor="middle" fontSize="11" fontWeight="700" fill={roomState.brightLight ? "#4b3912" : "#e3ece7"}>
                  {roomState.brightLight ? "Đèn sáng ⚠" : "Đèn ấm ✓"}
                </text>
              </g>
              {/* AC / Fan */}
              <g style={{ cursor: "pointer" }} onClick={() => setRoomState((r) => ({ ...r, tempHigh: !r.tempHigh }))}>
                <rect x="310" y="22" width="124" height="44" rx="8" fill={roomState.tempHigh ? "#f2b8a2" : "#a8d3c2"} stroke="#7a7267" />
                <text x="372" y="48" textAnchor="middle" fontSize="11" fontWeight="700" fill="#232825">
                  {roomState.tempHigh ? "Phòng >26°C ⚠" : "Mát 21–23°C ✓"}
                </text>
              </g>
              {/* Bed & Phone */}
              <g style={{ cursor: "pointer" }} onClick={() => setRoomState((r) => ({ ...r, phoneOnBed: !r.phoneOnBed }))}>
                <rect x="120" y="106" width="215" height="90" rx="12" fill={roomState.phoneOnBed ? "#e2cfc4" : "#4b7265"} stroke="#82786d" />
                <text x="227" y="155" textAnchor="middle" fontSize="12" fontWeight="700" fill={roomState.phoneOnBed ? "#3d2820" : "#fffdf9"}>
                  {roomState.phoneOnBed ? "Lướt điện thoại trên giường ⚠" : "Giường chỉ để ngủ ✓"}
                </text>
              </g>
              {/* Clock */}
              <g style={{ cursor: "pointer" }} onClick={() => setRoomState((r) => ({ ...r, clockVisible: !r.clockVisible }))}>
                <circle cx="66" cy="148" r="30" fill={roomState.clockVisible ? "#f2c6a0" : "#5e7a6f"} stroke="#7a7267" />
                <text x="66" y="152" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1e2421">
                  {roomState.clockVisible ? "Nhìn giờ ⚠" : "Úp giờ ✓"}
                </text>
              </g>
              {/* Speaker / Noise */}
              <g style={{ cursor: "pointer" }} onClick={() => setRoomState((r) => ({ ...r, noiseHigh: !r.noiseHigh }))}>
                <rect x="356" y="116" width="80" height="72" rx="10" fill={roomState.noiseHigh ? "#e8b4a8" : "#5b796e"} stroke="#7a7267" />
                <text x="396" y="156" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fffdf9">
                  {roomState.noiseHigh ? "Ồn tạp âm ⚠" : "Yên tĩnh ✓"}
                </text>
              </g>
            </svg>

            {envPenalties.length > 0 ? (
              <div className="lesson-note" style={{ marginTop: 12 }}>
                <b>Ưu tiên sửa ngay tối nay (Top {Math.min(3, envPenalties.length)}):</b>
                <ul style={{ margin: "6px 0 0", paddingLeft: 18, fontSize: 13 }}>
                  {envPenalties.slice(0, 3).map((p) => <li key={p.fix}>{p.fix}</li>)}
                </ul>
              </div>
            ) : (
              <div className="inline-alert success" style={{ marginTop: 12 }}>Phòng ngủ đạt chuẩn tối ưu 100/100 cho giấc ngủ sâu!</div>
            )}
          </Card>
        </div>
      )}

      {/* ==================== TAB 4: MCDM 20 PROTOCOLS & CIRCADIAN CALCULATORS ==================== */}
      {tab === "mcdm" && (
        <div className="two-column-layout">
          <Card>
            <div className="card-heading">
              <div>
                <div className="eyebrow">Multi-Criteria Decision Matrix · Tích vô hướng Vector</div>
                <h3>Xếp hạng 20 Phác đồ theo Triệu chứng của bạn</h3>
              </div>
              <Sliders size={20} />
            </div>

            <div className="sound-sliders">
              <label className="field">
                <span>Khó vào giấc (SOL): <b>{symptoms.SOL}/10</b></span>
                <input type="range" min={0} max={10} value={symptoms.SOL} onChange={(e) => setSymptoms((s) => ({ ...s, SOL: Number(e.target.value) }))} />
              </label>
              <label className="field">
                <span>Hay thức giữa đêm (WASO): <b>{symptoms.WASO}/10</b></span>
                <input type="range" min={0} max={10} value={symptoms.WASO} onChange={(e) => setSymptoms((s) => ({ ...s, WASO: Number(e.target.value) }))} />
              </label>
              <label className="field">
                <span>Lo âu / Hồi hộp mùa thi: <b>{symptoms.Anxiety}/10</b></span>
                <input type="range" min={0} max={10} value={symptoms.Anxiety} onChange={(e) => setSymptoms((s) => ({ ...s, Anxiety: Number(e.target.value) }))} />
              </label>
              <label className="field">
                <span>Mệt mỏi / Buồn ngủ ban ngày: <b>{symptoms.Daytime_Fatigue}/10</b></span>
                <input type="range" min={0} max={10} value={symptoms.Daytime_Fatigue} onChange={(e) => setSymptoms((s) => ({ ...s, Daytime_Fatigue: Number(e.target.value) }))} />
              </label>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12 }}>
              {([
                { id: "after_15pm", label: "Hiện đã sau 15:00 chiều" },
                { id: "severe_anxiety", label: "Đang hồi hộp / lo âu cao" },
                { id: "heart_condition", label: "Có lưu ý tim mạch" },
                { id: "bipolar_history", label: "Tiền sử rối loạn lưỡng cực" },
              ] as const).map((c) => (
                <label key={c.id} className="check-line">
                  <input type="checkbox" checked={contras.includes(c.id)} onChange={() => toggleContra(c.id)} />
                  <span>{c.label}</span>
                </label>
              ))}
            </div>

            <div className="cbt-thought-list" style={{ marginTop: 14, maxHeight: 360 }}>
              {rankedProtocols.slice(0, 6).map((item, idx) => (
                <div key={item.protocol.id} className="cbt-thought-row">
                  <div className="cbt-thought-head">
                    <span className="cbt-distortion-tag">#{idx + 1} · {item.protocol.groupLabel}</span>
                    <b>{item.blockedReason ? "Chống chỉ định" : `Khớp ${item.matchPct}%`}</b>
                  </div>
                  <p className="cbt-thought-quote">{item.protocol.title}</p>
                  <small style={{ color: "#585f5a" }}>{item.blockedReason ?? item.protocol.shortAction}</small>
                </div>
              ))}
            </div>
          </Card>

          <div className="stack-column">
            <Card>
              <div className="eyebrow">Nhịp thở Cộng hưởng Phế vị (Resonance Frequency Breathing)</div>
              <h3>Tính tốc độ thở tối ưu theo thể trạng</h3>
              <div className="form-grid two" style={{ marginTop: 10 }}>
                <label className="field">
                  <span>Chiều cao (cm)</span>
                  <input type="number" min={130} max={210} value={breathHeight} onChange={(e) => setBreathHeight(Number(e.target.value) || 168)} />
                </label>
                <label className="field">
                  <span>Giới tính</span>
                  <select value={breathGender} onChange={(e) => setBreathGender(e.target.value as "male" | "female" | "other")}>
                    <option value="male">Nam</option>
                    <option value="female">Nữ</option>
                    <option value="other">Khác</option>
                  </select>
                </label>
              </div>
              <div className="sound-metrics-strip" style={{ marginTop: 12 }}>
                <div><small>Nhịp cộng hưởng</small><strong>{resBreath.breathsPerMin} nhịp/phút</strong></div>
                <div><small>Hít vào</small><strong>{resBreath.inhaleSec} giây</strong></div>
                <div><small>Thở ra</small><strong>{resBreath.exhaleSec} giây</strong></div>
                <div><small>Tác động</small><strong>Tăng HRV</strong></div>
              </div>
              <button type="button" className="button button-primary" onClick={() => setPacerOn((v) => !v)}>
                <Wind size={15} /> {pacerOn ? "Dừng vòng thở" : "Bắt đầu thở theo nhịp cá nhân"}
              </button>
              {pacerOn && (
                <div className="breath-orb" style={{ marginTop: 14 }}>
                  Hít {resBreath.inhaleSec}s · Thở {resBreath.exhaleSec}s
                </div>
              )}
            </Card>

            <Card>
              <div className="eyebrow">Phase Response Curve (PRC) · Chống Social Jetlag</div>
              <h3>Lộ trình kéo lại giờ dậy ngày Thứ Hai</h3>
              <div className="form-grid two" style={{ marginTop: 10 }}>
                <label className="field">
                  <span>Giờ dậy cuối tuần ({formatHourLabel(curWake)})</span>
                  <input type="range" min={5} max={13} step={0.5} value={curWake} onChange={(e) => setCurWake(Number(e.target.value))} />
                </label>
                <label className="field">
                  <span>Giờ dậy mục tiêu ({formatHourLabel(targetWake)})</span>
                  <input type="range" min={5} max={10} step={0.5} value={targetWake} onChange={(e) => setTargetWake(Number(e.target.value))} />
                </label>
              </div>
              <div className="inline-alert info" style={{ marginTop: 12 }}>{prcPlan.planSummary}</div>
            </Card>
          </div>
        </div>
      )}

      {/* ==================== TAB 5: LONGITUDINAL STATS & RESEARCH EXPORT ==================== */}
      {tab === "stats" && (
        <div className="two-column-layout">
          <Card>
            <div className="card-heading">
              <div>
                <div className="eyebrow">Thống kê Mô tả &amp; Tương quan Pearson (Dữ liệu Nhật ký)</div>
                <h3>Phân tích Dữ liệu Dọc (n = {longitudinal.seStats.n} đêm)</h3>
              </div>
              <FlaskConical size={20} />
            </div>

            <div className="sound-metrics-strip">
              <div><small>SE% (Mean ± SD)</small><strong>{longitudinal.seStats.mean}% ± {longitudinal.seStats.sd}</strong></div>
              <div><small>SOL (Mean ± SD)</small><strong>{longitudinal.solStats.mean}p ± {longitudinal.solStats.sd}</strong></div>
              <div><small>TST (Trung vị)</small><strong>{longitudinal.tstStats.median} giờ</strong></div>
              <div><small>Pearson r (SOL vs SE)</small><strong>r = {longitudinal.corrSolSe.r}</strong></div>
            </div>

            <div className="inline-alert info">
              {longitudinal.corrSolSe.strengthLabel} · p-value gần đúng ≈ {longitudinal.corrSolSe.pValueApprox} (n = {longitudinal.corrSolSe.n}).
            </div>

            {longitudinal.corrSolSe.points.length >= 2 && (
              <svg viewBox="0 0 520 190" className="spectrum-svg" style={{ marginTop: 12 }} role="img" aria-label="Biểu đồ phân tán SOL và Hiệu quả giấc ngủ SE">
                <rect x="0" y="0" width="520" height="190" rx="10" fill="#FAF7F2" stroke="#E6DFD5" />
                {longitudinal.corrSolSe.points.map((pt, i) => {
                  const x = 30 + (Math.min(120, pt.x) / 120) * 460;
                  const y = 165 - (Math.min(100, pt.y) / 100) * 140;
                  return <circle key={`${pt.date}-${i}`} cx={x} cy={y} r="5.5" fill="#355c50" opacity="0.85" />;
                })}
                <text x="14" y="182" fontSize="11" fill="#6b645a">Trục ngang: SOL (0–120 phút) · Trục dọc: SE (0–100%)</text>
              </svg>
            )}
          </Card>

          <Card>
            <div className="eyebrow">Quản lý Mã Nghiên cứu Ẩn danh &amp; Chia Nhóm A/B</div>
            <h3>Xuất Bộ Dữ liệu Nghiên cứu (CSV)</h3>
            <label className="field" style={{ marginTop: 10 }}>
              <span>Mã người tham gia ẩn danh (ví dụ: HS01, HS02…)</span>
              <input value={studyCode} onChange={(e) => setStudyCode(e.target.value)} placeholder="HS01" />
            </label>
            <div className="sound-metrics-strip" style={{ marginTop: 12 }}>
              <div><small>Mã ẩn danh</small><strong>{studyCode || "ANON"}</strong></div>
              <div><small>Phân nhóm A/B tự động</small><strong>{cohortArm}</strong></div>
              <div><small>Số đêm nhật ký</small><strong>{data.diaryEntries.length}</strong></div>
              <div><small>Số thang đo đã làm</small><strong>{data.assessmentRecords.length}</strong></div>
            </div>
            <div className="bmsep-actions" style={{ marginTop: 14 }}>
              <button type="button" className="button button-primary" onClick={downloadResearchCsv}>
                <Download size={15} /> Xuất CSV Nghiên cứu Ẩn danh
              </button>
              <button type="button" className="button button-secondary" onClick={() => setStudyCode(`HS${String(Math.floor(10 + Math.random() * 89))}`)}>
                <RotateCcw size={14} /> Tạo mã ngẫu nhiên
              </button>
            </div>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
