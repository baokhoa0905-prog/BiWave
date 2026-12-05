"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  Download,
  ExternalLink,
  FileAudio,
  Headphones,
  Info,
  Music2,
  Pause,
  Play,
  Sliders,
  Sparkles,
  Upload,
  Volume2,
  X,
} from "lucide-react";
import { AppShell, Card, PageHeading } from "./AppShell";
import {
  BRAINWAVE_BAND_TABLE,
  buildSoundPrescription,
  frequencyToMusicalNote,
  type SoundGoal,
  type SoundPreference,
  type SoundProfileInput,
} from "@/features/sound/sound-engine";
import {
  analyzeStereoBinauralSpectrum,
  applyBinauralFrequencyShift,
  binauralAnalysisToCsv,
  classifyBrainwaveBand,
  encodeStereoPcmWav,
  generateMonoSoundscape,
  type BinauralSpectrumAnalysis,
} from "@/features/sound/dsp-hilbert";

const GOAL_OPTIONS: { id: SoundGoal; label: string; detail: string }[] = [
  { id: "sleep_onset", label: "Khó vào giấc ngủ (SOL dài)", detail: "Theta 5.0 Hz êm dịu" },
  { id: "deep_sleep", label: "Hay thức giữa đêm / Ngủ nông", detail: "Delta 2.5 Hz sóng chậm" },
  { id: "anxiety_calm", label: "Căng thẳng / Suy nghĩ dồn dập", detail: "Alpha thấp 8.5 Hz hạ kích hoạt" },
  { id: "power_nap", label: "Nghỉ trưa ngắn 20 phút", detail: "Alpha 10.0 Hz phục hồi tỉnh táo" },
  { id: "tinnitus_mask", label: "Ù tai nhẹ / Phòng có tạp âm", detail: "Theta 6.0 Hz + nền che phủ mềm" },
  { id: "deep_focus", label: "Tập trung ban ngày (không sát giờ ngủ)", detail: "Beta 16.0 Hz tỉnh táo" },
];

const PREF_OPTIONS: { id: SoundPreference; label: string }[] = [
  { id: "ambient", label: "Hợp âm Ambient Pad" },
  { id: "bowl", label: "Chuông xoay Tây Tạng" },
  { id: "rain", label: "Mưa rơi + Cộng hưởng ấm" },
  { id: "ocean", label: "Sóng biển nhịp thở" },
  { id: "pink", label: "Pink Noise (Ồn hồng)" },
  { id: "brown", label: "Brown Noise (Ồn nâu trầm)" },
  { id: "white", label: "White Noise (Ồn trắng)" },
];

type DspMechanism = "ssb_hilbert" | "classic_carrier";
type ShiftLayout = "right_up" | "symmetric";

function buildSvgPath(
  freqs: number[],
  dbs: number[],
  width: number,
  height: number,
  minF: number,
  maxF: number,
  minDb: number,
  maxDb: number
): string {
  if (freqs.length === 0) return "";
  const step = Math.max(1, Math.floor(freqs.length / 260));
  const parts: string[] = [];
  for (let i = 0; i < freqs.length; i += step) {
    const x = ((freqs[i] - minF) / (maxF - minF)) * width;
    const clampedDb = Math.max(minDb, Math.min(maxDb, dbs[i]));
    const y = height - ((clampedDb - minDb) / (maxDb - minDb)) * height;
    parts.push(`${parts.length === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return parts.join(" ");
}

export function SoundStudioApp() {
  const [profile, setProfile] = useState<SoundProfileInput>({
    age: 20,
    gender: "male",
    heightCm: 170,
    weightKg: 62,
    goal: "sleep_onset",
    preference: "ambient",
    sensitivityToHighPitch: false,
  });

  const prescription = useMemo(() => buildSoundPrescription(profile), [profile]);

  const [mechanism, setMechanism] = useState<DspMechanism>("ssb_hilbert");
  const [shiftLayout, setShiftLayout] = useState<ShiftLayout>("right_up");
  const [carrierHz, setCarrierHz] = useState<number>(prescription.recommendedCarrierHz);
  const [beatHz, setBeatHz] = useState<number>(prescription.recommendedBeatHz);
  const [textureLevel, setTextureLevel] = useState<number>(0.22);
  const [masterVolume, setMasterVolume] = useState<number>(0.65);

  // Optional user-uploaded audio source (decoded to mono for exact SSB Hilbert shifting)
  const [uploadedName, setUploadedName] = useState<string | null>(null);
  const [uploadedMono, setUploadedMono] = useState<{ data: Float32Array; sampleRate: number } | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [analysis, setAnalysis] = useState<BinauralSpectrumAnalysis | null>(null);
  const [activeYoutubeId, setActiveYoutubeId] = useState<string>(prescription.curatedTracks[0]?.youtubeId ?? "");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    setCarrierHz(prescription.recommendedCarrierHz);
    setBeatHz(prescription.recommendedBeatHz);
    setActiveYoutubeId(prescription.curatedTracks[0]?.youtubeId ?? "");
  }, [prescription]);

  // Web Audio API refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const lastRenderedRef = useRef<{ left: Float32Array; right: Float32Array; sampleRate: number } | null>(null);

  function stopAudio() {
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.stop();
      } catch {
        // already stopped
      }
      sourceNodeRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    gainNodeRef.current = null;
    setIsPlaying(false);
  }

  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.setTargetAtTime(masterVolume * 0.75, audioCtxRef.current.currentTime, 0.06);
    }
  }, [masterVolume]);

  useEffect(() => {
    return () => stopAudio();
  }, []);

  /**
   * Builds the stereo (left, right) PCM signal using either:
   *  1) SSB Hilbert Frequency Shift (shifts every peak of the mono soundscape / uploaded track by exact Δf Hz)
   *  2) Classic Pure Carrier Binaural (pure sine L/R + coherent mono ambient bed)
   */
  function synthesizeStereoTrack(durationSec: number): {
    left: Float32Array;
    right: Float32Array;
    sampleRate: number;
  } {
    const sampleRate = uploadedMono ? uploadedMono.sampleRate : 44100;

    if (mechanism === "ssb_hilbert") {
      let mono: Float32Array;
      if (uploadedMono) {
        // Use up to durationSec of the uploaded audio clip
        const maxLen = Math.min(uploadedMono.data.length, Math.floor(sampleRate * durationSec));
        mono = uploadedMono.data.subarray(0, maxLen);
      } else {
        mono = generateMonoSoundscape(profile.preference, carrierHz, durationSec, sampleRate, textureLevel);
      }
      const shifted = applyBinauralFrequencyShift(mono, sampleRate, beatHz, shiftLayout);
      return { left: shifted.left, right: shifted.right, sampleRate };
    }

    // Classic carrier mode (coherent mono texture so Colab Welch PSD stays clean)
    const n = Math.floor(sampleRate * durationSec);
    const left = new Float32Array(n);
    const right = new Float32Array(n);
    const fL = shiftLayout === "right_up" ? carrierHz : Math.max(40, carrierHz - beatHz / 2);
    const fR = shiftLayout === "right_up" ? carrierHz + beatHz : carrierHz + beatHz / 2;
    const monoBed = generateMonoSoundscape(profile.preference, carrierHz, durationSec, sampleRate, textureLevel * 0.6);
    const twoPiOverFs = (2 * Math.PI) / sampleRate;
    const fade = Math.min(Math.floor(sampleRate * 0.35), Math.floor(n / 6));

    for (let i = 0; i < n; i++) {
      let env = 1;
      if (i < fade) env = 0.5 * (1 - Math.cos((Math.PI * i) / fade));
      else if (i >= n - fade) env = 0.5 * (1 - Math.cos((Math.PI * (n - 1 - i)) / fade));
      const sL = 0.55 * Math.sin(twoPiOverFs * fL * i) * env + 0.25 * monoBed[i];
      const sR = 0.55 * Math.sin(twoPiOverFs * fR * i) * env + 0.25 * monoBed[i];
      left[i] = Math.max(-0.95, Math.min(0.95, sL));
      right[i] = Math.max(-0.95, Math.min(0.95, sR));
    }
    return { left, right, sampleRate };
  }

  function handleBuildAndPlay() {
    if (isPlaying) {
      stopAudio();
      return;
    }
    setIsProcessing(true);
    setStatusMsg("Đang tách kênh Stereo & áp dụng biến đổi Hilbert dịch tần số chính xác...");

    // Allow React to paint processing state before running FFT
    window.setTimeout(() => {
      try {
        const rendered = synthesizeStereoTrack(16);
        lastRenderedRef.current = rendered;

        const spec = analyzeStereoBinauralSpectrum(rendered.left, rendered.right, rendered.sampleRate, 40, 1000);
        setAnalysis(spec);

        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx({ sampleRate: rendered.sampleRate });
        audioCtxRef.current = ctx;

        const audioBuffer = ctx.createBuffer(2, rendered.left.length, rendered.sampleRate);
        audioBuffer.getChannelData(0).set(rendered.left);
        audioBuffer.getChannelData(1).set(rendered.right);

        const src = ctx.createBufferSource();
        src.buffer = audioBuffer;
        src.loop = true;

        const gain = ctx.createGain();
        gain.gain.value = masterVolume * 0.75;

        src.connect(gain).connect(ctx.destination);
        src.start();

        sourceNodeRef.current = src;
        gainNodeRef.current = gain;
        setIsPlaying(true);

        const topHit = spec.candidates[0];
        setStatusMsg(
          topHit
            ? `Đang phát Stereo (${mechanism === "ssb_hilbert" ? "SSB Hilbert Shift" : "Classic Carrier"}). Kiểm định phổ trực tiếp: Δf = ${topHit.beatFrequency} Hz (${topHit.band} · L ${topHit.leftFrequency} Hz / R ${topHit.rightFrequency} Hz).`
            : "Đang phát âm thanh Stereo. Hãy dùng tai nghe để cảm nhận nhịp Binaural Beat."
        );
      } catch {
        setStatusMsg("Không thể khởi tạo bộ phát âm thanh trên trình duyệt này. Vẫn có thể tải file WAV để nghe offline.");
      } finally {
        setIsProcessing(false);
      }
    }, 30);
  }

  function handleDownloadWav() {
    setIsProcessing(true);
    setStatusMsg("Đang tổng hợp file Stereo WAV 16-bit (44.1 kHz) chuẩn kiểm định Welch PSD...");
    window.setTimeout(() => {
      try {
        const rendered = synthesizeStereoTrack(24);
        lastRenderedRef.current = rendered;
        const spec = analyzeStereoBinauralSpectrum(rendered.left, rendered.right, rendered.sampleRate, 40, 1000);
        setAnalysis(spec);

        const wavBlob = encodeStereoPcmWav(rendered.left, rendered.right, rendered.sampleRate);
        const url = URL.createObjectURL(wavBlob);
        const a = document.createElement("a");
        a.href = url;
        const sourceTag = uploadedName ? "custom-audio" : profile.preference;
        a.download = `biwave-${mechanism}-${sourceTag}-${carrierHz}Hz-BB${beatHz}Hz.wav`;
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1500);
        setStatusMsg("Đã xuất file Stereo WAV thành công! Bạn có thể đưa trực tiếp file này vào Google Colab Welch PSD để kiểm chứng.");
      } catch {
        setStatusMsg("Có lỗi khi xuất file WAV. Hãy thử giảm thời lượng hoặc chọn lại nguồn âm.");
      } finally {
        setIsProcessing(false);
      }
    }, 30);
  }

  function handleDownloadCsv() {
    if (!analysis || analysis.candidates.length === 0) return;
    const csv = binauralAnalysisToCsv(analysis.candidates);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Binaural_Beats_Analysis_BB${beatHz}Hz.csv`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    stopAudio();
    setIsProcessing(true);
    setStatusMsg(`Đang giải mã file "${file.name}" sang Mono để tách Stereo dịch tần Hilbert...`);
    try {
      const arrayBuf = await file.arrayBuffer();
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const decoded = await ctx.decodeAudioData(arrayBuf);
      await ctx.close();

      // Mixdown to mono (cap at 30s for fast responsive Hilbert FFT in browser)
      const maxSamples = Math.min(decoded.length, decoded.sampleRate * 30);
      const mono = new Float32Array(maxSamples);
      const ch0 = decoded.getChannelData(0);
      const ch1 = decoded.numberOfChannels > 1 ? decoded.getChannelData(1) : ch0;
      for (let i = 0; i < maxSamples; i++) {
        mono[i] = 0.5 * (ch0[i] + ch1[i]);
      }

      setUploadedMono({ data: mono, sampleRate: decoded.sampleRate });
      setUploadedName(file.name);
      setMechanism("ssb_hilbert");
      setStatusMsg(
        `Đã nạp "${file.name}" (${(maxSamples / decoded.sampleRate).toFixed(1)}s · ${decoded.sampleRate} Hz). Nhấn "Nghe & Kiểm định phổ" hoặc "Tải WAV" để dịch toàn bộ phổ tai phải lên +${beatHz} Hz.`
      );
    } catch {
      setStatusMsg("Không giải mã được định dạng âm thanh này. Hãy thử file .WAV hoặc .MP3 chuẩn.");
    } finally {
      setIsProcessing(false);
      e.target.value = "";
    }
  }

  const liveNote = frequencyToMusicalNote(carrierHz);
  const liveBand = classifyBrainwaveBand(beatHz);
  const displayLeftHz = shiftLayout === "right_up" ? carrierHz : Number((carrierHz - beatHz / 2).toFixed(2));
  const displayRightHz = shiftLayout === "right_up" ? Number((carrierHz + beatHz).toFixed(2)) : Number((carrierHz + beatHz / 2).toFixed(2));

  return (
    <AppShell>
      <PageHeading
        eyebrow="Customize Your Sound · Dịch tần đơn biên Stereo & Kiểm định phổ"
        title="Tùy biến Âm thanh Giấc ngủ & Tần số Binaural"
        description="Thiết lập thông số cơ thể, chọn gu âm thanh hoặc tải đoạn nhạc của riêng bạn. Hệ thống tách Stereo và áp dụng biến đổi Hilbert dịch tần số (SSB) để mọi đỉnh phổ tai phải cách tai trái đúng 1 khoảng Binaural Beat Δf — kèm kiểm định phổ Welch ngay trên trình duyệt."
      />

      <div className="two-column-layout">
        {/* LEFT COLUMN: USER PROFILE, SOUND SOURCE & UPLOAD */}
        <Card className="form-card">
          <div className="card-heading">
            <div>
              <div className="eyebrow">Bước 1 · Hồ sơ thính giác &amp; Nguồn âm</div>
              <h3>Thông số cơ thể &amp; Mục tiêu sóng não</h3>
            </div>
            <Sliders size={19} />
          </div>

          <div className="form-grid two" style={{ marginTop: 12 }}>
            <label className="field">
              <span>Độ tuổi</span>
              <input
                type="number"
                min={10}
                max={95}
                value={profile.age}
                onChange={(e) => setProfile((p) => ({ ...p, age: Number(e.target.value) || 20 }))}
              />
            </label>
            <label className="field">
              <span>Giới tính</span>
              <select
                value={profile.gender}
                onChange={(e) => setProfile((p) => ({ ...p, gender: e.target.value as SoundProfileInput["gender"] }))}
              >
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
                <option value="other">Khác</option>
              </select>
            </label>
            <label className="field">
              <span>Chiều cao (cm)</span>
              <input
                type="number"
                min={100}
                max={220}
                value={profile.heightCm}
                onChange={(e) => setProfile((p) => ({ ...p, heightCm: Number(e.target.value) || 170 }))}
              />
            </label>
            <label className="field">
              <span>Cân nặng (kg)</span>
              <input
                type="number"
                min={25}
                max={200}
                value={profile.weightKg}
                onChange={(e) => setProfile((p) => ({ ...p, weightKg: Number(e.target.value) || 60 }))}
              />
            </label>
          </div>

          <div className="field" style={{ marginTop: 14 }}>
            <span>Mục tiêu giấc ngủ / trạng thái sinh lý</span>
            <div className="sound-choice-grid">
              {GOAL_OPTIONS.map((g) => (
                <button
                  type="button"
                  key={g.id}
                  className={`sci8-option ${profile.goal === g.id ? "selected" : ""}`}
                  onClick={() => {
                    stopAudio();
                    setProfile((p) => ({ ...p, goal: g.id }));
                  }}
                >
                  <span>{g.label}</span>
                  <small>{g.detail}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="field" style={{ marginTop: 14 }}>
            <span>Nguồn âm thanh gốc (tổng hợp sẵn hoặc tải file của bạn)</span>
            <div className="sound-choice-grid">
              {PREF_OPTIONS.map((pr) => (
                <button
                  type="button"
                  key={pr.id}
                  className={`sci8-option ${!uploadedMono && profile.preference === pr.id ? "selected" : ""}`}
                  onClick={() => {
                    stopAudio();
                    setUploadedMono(null);
                    setUploadedName(null);
                    setProfile((p) => ({ ...p, preference: pr.id }));
                  }}
                >
                  <span>{pr.label}</span>
                </button>
              ))}
            </div>

            <div className="upload-audio-box">
              <label className="button button-secondary" style={{ cursor: "pointer" }}>
                <Upload size={15} /> Tải file nhạc của bạn (.WAV / .MP3)
                <input
                  type="file"
                  accept="audio/*"
                  style={{ display: "none" }}
                  onChange={handleFileUpload}
                />
              </label>
              {uploadedName ? (
                <div className="uploaded-pill">
                  <FileAudio size={15} />
                  <span>{uploadedName}</span>
                  <button
                    type="button"
                    aria-label="Xóa file đã tải"
                    onClick={() => {
                      stopAudio();
                      setUploadedMono(null);
                      setUploadedName(null);
                    }}
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <small>Hoặc dùng file âm thanh riêng: hệ thống tách Stereo và dịch toàn bộ phổ tai phải lên đúng +Δf Hz.</small>
              )}
            </div>
          </div>

          <label className="check-line" style={{ marginTop: 14 }}>
            <input
              type="checkbox"
              checked={profile.sensitivityToHighPitch}
              onChange={(e) => setProfile((p) => ({ ...p, sensitivityToHighPitch: e.target.checked }))}
            />
            <span>Tai nhạy cảm với âm cao (tự động hạ tần số gốc trầm dịu hơn)</span>
          </label>
        </Card>

        {/* RIGHT COLUMN: DSP MECHANISM, CURSORS, PLAYBACK & MUSIC THEORY */}
        <div className="stack-column">
          <Card>
            <div className="card-heading">
              <div>
                <div className="eyebrow">Bước 2 · Bộ dịch tần Stereo &amp; Con trỏ thời gian thực</div>
                <h3>Điều chỉnh Cơ chế Binaural Beats</h3>
                <p>
                  {uploadedName ? `Nguồn: ${uploadedName}` : prescription.ambientLabel}
                  {prescription.bmi ? ` · BMI ${prescription.bmi}` : ""}
                </p>
              </div>
              <Headphones size={20} />
            </div>

            {/* DSP Mechanism Selector */}
            <div className="sound-choice-grid" style={{ marginBottom: 12 }}>
              <button
                type="button"
                className={`sci8-option ${mechanism === "ssb_hilbert" ? "selected" : ""}`}
                onClick={() => {
                  stopAudio();
                  setMechanism("ssb_hilbert");
                }}
              >
                <span>Dịch tần đơn biên (SSB Hilbert)</span>
                <small>Tách Stereo &amp; dịch toàn bộ đỉnh phổ tai phải lên +Δf Hz</small>
              </button>
              <button
                type="button"
                className={`sci8-option ${mechanism === "classic_carrier" ? "selected" : ""}`}
                onClick={() => {
                  stopAudio();
                  setMechanism("classic_carrier");
                }}
              >
                <span>Sóng mang cổ điển (Pure Carrier)</span>
                <small>Sóng sin L/R chuẩn kết hợp nền Mono đồng pha</small>
              </button>
            </div>

            <div className="segmented" style={{ marginBottom: 12 }}>
              <button
                type="button"
                className={shiftLayout === "right_up" ? "selected" : ""}
                onClick={() => {
                  stopAudio();
                  setShiftLayout("right_up");
                }}
              >
                Giữ nguyên Tai trái · Nâng Tai phải (+Δf Hz)
              </button>
              <button
                type="button"
                className={shiftLayout === "symmetric" ? "selected" : ""}
                onClick={() => {
                  stopAudio();
                  setShiftLayout("symmetric");
                }}
              >
                Chia đối xứng (-Δf/2 Trái · +Δf/2 Phải)
              </button>
            </div>

            <div className="sound-metrics-strip">
              <div>
                <small>Tai trái (L)</small>
                <strong>{displayLeftHz} Hz</strong>
              </div>
              <div>
                <small>Tai phải (R)</small>
                <strong>{displayRightHz} Hz</strong>
              </div>
              <div>
                <small>Độ lệch BB (Δf)</small>
                <strong>{beatHz.toFixed(1)} Hz · {liveBand}</strong>
              </div>
              <div>
                <small>Nốt gốc tham chiếu</small>
                <strong>{liveNote}</strong>
              </div>
            </div>

            <div className="sound-sliders">
              {!uploadedMono && (
                <label className="field">
                  <span>
                    Con trỏ Tần số gốc (Carrier f_c): <b>{carrierHz} Hz</b> · {liveNote}
                  </span>
                  <input
                    type="range"
                    min={96}
                    max={360}
                    step={1}
                    value={carrierHz}
                    onChange={(e) => {
                      if (isPlaying) stopAudio();
                      setCarrierHz(Number(e.target.value));
                    }}
                  />
                </label>
              )}

              <label className="field">
                <span>
                  Con trỏ Tần số Binaural Beat (Δf): <b>{beatHz.toFixed(1)} Hz</b> · Dải {liveBand}
                </span>
                <input
                  type="range"
                  min={0.5}
                  max={40}
                  step={0.5}
                  value={beatHz}
                  onChange={(e) => {
                    if (isPlaying) stopAudio();
                    setBeatHz(Number(e.target.value));
                  }}
                />
              </label>

              <div className="form-grid two">
                {!uploadedMono && (
                  <label className="field">
                    <span>Độ dày nền tự nhiên: {Math.round(textureLevel * 100)}%</span>
                    <input
                      type="range"
                      min={0}
                      max={0.6}
                      step={0.05}
                      value={textureLevel}
                      onChange={(e) => {
                        if (isPlaying) stopAudio();
                        setTextureLevel(Number(e.target.value));
                      }}
                    />
                  </label>
                )}
                <label className="field">
                  <span>Âm lượng nghe trực tiếp: {Math.round(masterVolume * 100)}%</span>
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={masterVolume}
                    onChange={(e) => setMasterVolume(Number(e.target.value))}
                  />
                </label>
              </div>
            </div>

            <div className="bmsep-actions" style={{ marginTop: 16 }}>
              <button
                type="button"
                className="button button-primary"
                disabled={isProcessing}
                onClick={handleBuildAndPlay}
              >
                {isPlaying ? (
                  <>
                    <Pause size={16} /> Dừng phát Stereo
                  </>
                ) : (
                  <>
                    <Play size={16} /> {isProcessing ? "Đang xử lý DSP..." : "Nghe & Kiểm định phổ ngay"}
                  </>
                )}
              </button>
              <button
                type="button"
                className="button button-secondary"
                disabled={isProcessing}
                onClick={handleDownloadWav}
              >
                <Download size={15} /> Tải file Stereo (.WAV)
              </button>
            </div>

            {statusMsg && (
              <div className="inline-alert info" style={{ marginTop: 12 }}>
                <Volume2 size={15} /> {statusMsg}
              </div>
            )}
          </Card>

          <Card>
            <div className="card-heading">
              <div>
                <div className="eyebrow">Bước 3 · Cơ sở âm học &amp; Nhạc lý</div>
                <h3>Giải thích tần số &amp; Phân loại 5 dải sóng não</h3>
              </div>
              <Sparkles size={19} />
            </div>
            <p className="side-description">{prescription.psychoacousticRationale}</p>
            <div className="lesson-note" style={{ marginTop: 10 }}>
              <b>Nguyên lý dịch tần đơn biên (SSB Hilbert Transform)</b>
              <p>{prescription.musicTheoryNote}</p>
            </div>

            <div className="brainwave-table-wrap" style={{ marginTop: 12 }}>
              <table className="brainwave-table">
                <thead>
                  <tr>
                    <th>Dải sóng</th>
                    <th>Khoảng Δf</th>
                    <th>Ứng dụng sinh lý</th>
                  </tr>
                </thead>
                <tbody>
                  {BRAINWAVE_BAND_TABLE.map((row) => (
                    <tr key={row.band} className={liveBand === row.band ? "active-band" : ""}>
                      <td><strong>{row.band}</strong></td>
                      <td>{row.range}</td>
                      <td>{row.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="inline-alert info" style={{ marginTop: 12 }}>
              <Info size={15} /> Dùng tai nghe stereo ở mức âm lượng dịu (&lt; 60 dB), thời lượng gợi ý ~{prescription.sessionMinutes} phút. Không nghe khi lái xe hoặc vận hành máy móc.
            </div>
          </Card>
        </div>
      </div>

      {/* LIVE WELCH PSD SPECTRUM & BINAURAL VERIFICATION (MIRRORS GOOGLE COLAB CELLS 4-9) */}
      <Card style={{ marginTop: 18 }}>
        <div className="card-heading">
          <div>
            <div className="eyebrow">Kiểm định phổ Stereo trực tiếp (Welch PSD · Tương đương Google Colab)</div>
            <h3>Phân tích đỉnh phổ Tai trái vs. Tai phải</h3>
            <p>
              Nhấn &ldquo;Nghe &amp; Kiểm định phổ ngay&rdquo; hoặc &ldquo;Tải file Stereo (.WAV)&rdquo; để kiểm tra ngay các cặp đỉnh tần số giữa 2 tai và xuất bảng CSV giống Google Colab.
            </p>
          </div>
          <div className="bmsep-actions">
            {analysis && analysis.candidates.length > 0 && (
              <button type="button" className="button button-secondary" onClick={handleDownloadCsv}>
                <Download size={14} /> Xuất CSV kiểm định
              </button>
            )}
            <Activity size={20} />
          </div>
        </div>

        {analysis ? (
          <div className="spectrum-verifier-grid">
            <div className="spectrum-chart-box">
              <div className="spectrum-legend">
                <span><i style={{ background: "#355C50" }} /> Kênh Trái (Left Channel)</span>
                <span><i style={{ background: "#B67449" }} /> Kênh Phải (Right Channel · +{beatHz} Hz)</span>
              </div>
              <svg viewBox="0 0 640 210" className="spectrum-svg" role="img" aria-label="Biểu đồ phổ tần số Stereo Left và Right">
                <rect x="0" y="0" width="640" height="210" rx="10" fill="#FAF7F2" stroke="#E6DFD5" />
                {[0.25, 0.5, 0.75].map((r) => (
                  <line key={r} x1="0" y1={r * 190} x2="640" y2={r * 190} stroke="#ECE5DA" strokeDasharray="4 4" />
                ))}
                <path
                  d={buildSvgPath(analysis.frequencies, analysis.leftDb, 640, 190, 40, 1000, -90, 5)}
                  fill="none"
                  stroke="#355C50"
                  strokeWidth="2"
                  opacity="0.9"
                />
                <path
                  d={buildSvgPath(analysis.frequencies, analysis.rightDb, 640, 190, 40, 1000, -90, 5)}
                  fill="none"
                  stroke="#B67449"
                  strokeWidth="1.8"
                  strokeDasharray="4 2"
                  opacity="0.92"
                />
                <text x="10" y="205" fontSize="11" fill="#6E6A63">40 Hz</text>
                <text x="205" y="205" fontSize="11" fill="#6E6A63">350 Hz</text>
                <text x="415" y="205" fontSize="11" fill="#6E6A63">680 Hz</text>
                <text x="588" y="205" fontSize="11" fill="#6E6A63">1000 Hz</text>
              </svg>
            </div>

            <div className="brainwave-table-wrap">
              <table className="brainwave-table">
                <thead>
                  <tr>
                    <th>Left (Hz)</th>
                    <th>Right (Hz)</th>
                    <th>Beat Δf (Hz)</th>
                    <th>Left (dB)</th>
                    <th>Right (dB)</th>
                    <th>Brainwave</th>
                  </tr>
                </thead>
                <tbody>
                  {analysis.candidates.length === 0 ? (
                    <tr>
                      <td colSpan={6}>Chưa phát hiện cặp đỉnh nào nằm trong khoảng 0.5–40 Hz.</td>
                    </tr>
                  ) : (
                    analysis.candidates.slice(0, 6).map((c, idx) => (
                      <tr key={`${c.leftFrequency}-${c.rightFrequency}-${idx}`} className={idx === 0 ? "active-band" : ""}>
                        <td>{c.leftFrequency.toFixed(2)}</td>
                        <td>{c.rightFrequency.toFixed(2)}</td>
                        <td><strong>{c.beatFrequency.toFixed(2)} Hz</strong></td>
                        <td>{c.leftPowerDb.toFixed(1)}</td>
                        <td>{c.rightPowerDb.toFixed(1)}</td>
                        <td>{c.band}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="inline-alert info">
            <Info size={15} /> Nhấn &ldquo;Nghe &amp; Kiểm định phổ ngay&rdquo; để xem biểu đồ mật độ phổ công suất (dB/Hz) của 2 tai và kiểm chứng từng đỉnh tần số cách nhau đúng Δf = {beatHz} Hz.
          </div>
        )}
      </Card>

      {/* CURATED YOUTUBE PLAYER + DIRECT YOUTUBE / GOOGLE SEARCH */}
      <Card style={{ marginTop: 18 }}>
        <div className="card-heading">
          <div>
            <div className="eyebrow">Nguồn nhạc thư giãn mở rộng · YouTube &amp; Google</div>
            <h3>Nghe nhanh nhạc nền thư giãn theo gu</h3>
            <p>Phát trực tiếp track gợi ý hoặc tìm thêm nguồn âm thanh theo đúng mục tiêu sóng não của bạn.</p>
          </div>
          <Music2 size={20} />
        </div>

        <div className="hotspot-bar" style={{ marginTop: 10, marginBottom: 12 }}>
          {prescription.curatedTracks.map((tr) => (
            <button
              type="button"
              key={tr.youtubeId}
              className={`hotspot-chip ${activeYoutubeId === tr.youtubeId ? "selected" : ""}`}
              onClick={() => setActiveYoutubeId(tr.youtubeId)}
            >
              {tr.title}
            </button>
          ))}
          <a
            className="button button-secondary"
            href={`https://www.youtube.com/results?search_query=${encodeURIComponent(prescription.youtubeQuery)}`}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={14} /> Tìm trên YouTube
          </a>
          <a
            className="button button-secondary"
            href={`https://www.google.com/search?q=${encodeURIComponent(prescription.googleQuery)}`}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={14} /> Tìm trên Google
          </a>
        </div>

        {activeYoutubeId && (
          <div className="youtube-embed-wrap">
            <iframe
              src={`https://www.youtube.com/embed/${activeYoutubeId}?rel=0`}
              title="BiWave Curated Sleep Audio Player"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}
      </Card>
    </AppShell>
  );
}
