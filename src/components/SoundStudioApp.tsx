"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Download,
  ExternalLink,
  Headphones,
  Info,
  Music2,
  Pause,
  Play,
  Sliders,
  Sparkles,
  Volume2,
} from "lucide-react";
import { AppShell, Card, PageHeading } from "./AppShell";
import {
  buildSoundPrescription,
  encodeStereoWav,
  frequencyToMusicalNote,
  type SoundGoal,
  type SoundPreference,
  type SoundProfileInput,
} from "@/features/sound/sound-engine";

const GOAL_OPTIONS: { id: SoundGoal; label: string; detail: string }[] = [
  { id: "sleep_onset", label: "Khó vào giấc ngủ (SOL dài)", detail: "Dẫn truyền Theta 5 Hz êm dịu" },
  { id: "deep_sleep", label: "Hay thức giữa đêm / Ngủ nông", detail: "Sóng chậm Delta 2 Hz + che phủ tạp âm" },
  { id: "anxiety_calm", label: "Căng thẳng / Suy nghĩ dồn dập", detail: "Alpha thấp 8.5 Hz hạ kích hoạt" },
  { id: "power_nap", label: "Nghỉ trưa ngắn 20 phút", detail: "Alpha 10 Hz phục hồi tỉnh táo" },
  { id: "tinnitus_mask", label: "Ù tai nhẹ / Phòng nhiều tiếng ồn", detail: "Lọc băng rộng che phủ tạp âm" },
];

const PREF_OPTIONS: { id: SoundPreference; label: string }[] = [
  { id: "rain", label: "Tiếng mưa rơi 3D" },
  { id: "pink", label: "Pink Noise (Ồn hồng)" },
  { id: "brown", label: "Brown Noise (Ồn nâu trầm)" },
  { id: "white", label: "White Noise (Ồn trắng)" },
  { id: "ocean", label: "Sóng biển dịu" },
  { id: "ambient", label: "Hợp âm Ambient Pad" },
];

function fillNoiseBuffer(buffer: AudioBuffer, type: SoundPreference) {
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const out = buffer.getChannelData(ch);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    let lastOut = 0;
    for (let i = 0; i < out.length; i++) {
      const white = Math.random() * 2 - 1;
      if (type === "white") {
        out[i] = white * 0.25;
      } else if (type === "brown" || type === "ocean") {
        lastOut = (lastOut + 0.02 * white) / 1.02;
        out[i] = lastOut * 2.2;
      } else {
        // Pink noise (-3dB/octave) also used as base for warm rain
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.055;
        b6 = white * 0.115926;
      }
    }
  }
}

export function SoundStudioApp() {
  const [profile, setProfile] = useState<SoundProfileInput>({
    age: 20,
    gender: "male",
    heightCm: 170,
    weightKg: 62,
    goal: "sleep_onset",
    preference: "rain",
    sensitivityToHighPitch: false,
  });

  const prescription = useMemo(() => buildSoundPrescription(profile), [profile]);

  // Interactive user cursors (defaults synced when prescription changes)
  const [carrierHz, setCarrierHz] = useState<number>(prescription.recommendedCarrierHz);
  const [beatHz, setBeatHz] = useState<number>(prescription.recommendedBeatHz);
  const [bbVolume, setBbVolume] = useState<number>(0.22);
  const [ambientVolume, setAmbientVolume] = useState<number>(0.38);
  const [spatialSpeed, setSpatialSpeed] = useState<number>(prescription.spatialPanSpeedHz);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRenderingWav, setIsRenderingWav] = useState(false);
  const [activeYoutubeId, setActiveYoutubeId] = useState<string>(prescription.curatedTracks[0]?.youtubeId ?? "");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    setCarrierHz(prescription.recommendedCarrierHz);
    setBeatHz(prescription.recommendedBeatHz);
    setSpatialSpeed(prescription.spatialPanSpeedHz);
    setActiveYoutubeId(prescription.curatedTracks[0]?.youtubeId ?? "");
  }, [prescription]);

  // Web Audio API refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const leftOscRef = useRef<OscillatorNode | null>(null);
  const rightOscRef = useRef<OscillatorNode | null>(null);
  const bbGainRef = useRef<GainNode | null>(null);
  const ambGainRef = useRef<GainNode | null>(null);
  const panLfoRef = useRef<OscillatorNode | null>(null);

  function stopAudio() {
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    leftOscRef.current = null;
    rightOscRef.current = null;
    bbGainRef.current = null;
    ambGainRef.current = null;
    panLfoRef.current = null;
    setIsPlaying(false);
  }

  function startAudio() {
    stopAudio();
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    audioCtxRef.current = ctx;

    // 1. True Stereo Binaural Beat (Left = fc - df/2, Right = fc + df/2)
    const leftOsc = ctx.createOscillator();
    const rightOsc = ctx.createOscillator();
    leftOsc.type = "sine";
    rightOsc.type = "sine";
    leftOsc.frequency.value = Math.max(40, carrierHz - beatHz / 2);
    rightOsc.frequency.value = carrierHz + beatHz / 2;

    const leftPan = ctx.createStereoPanner();
    const rightPan = ctx.createStereoPanner();
    leftPan.pan.value = -1;
    rightPan.pan.value = 1;

    const bbGain = ctx.createGain();
    bbGain.gain.value = bbVolume * 0.35;

    leftOsc.connect(leftPan).connect(bbGain).connect(ctx.destination);
    rightOsc.connect(rightPan).connect(bbGain).connect(ctx.destination);
    leftOsc.start();
    rightOsc.start();

    leftOscRef.current = leftOsc;
    rightOscRef.current = rightOsc;
    bbGainRef.current = bbGain;

    // 2. 3D Spatial Ambient Layer (Procedural Noise / Rain / Ocean / Warm Pad)
    const ambGain = ctx.createGain();
    ambGain.gain.value = ambientVolume * 0.5;
    ambGainRef.current = ambGain;

    const spatialPanner = ctx.createStereoPanner();
    const panLfo = ctx.createOscillator();
    const panDepth = ctx.createGain();
    panLfo.frequency.value = spatialSpeed;
    panDepth.gain.value = 0.55;
    panLfo.connect(panDepth).connect(spatialPanner.pan);
    panLfo.start();
    panLfoRef.current = panLfo;

    if (profile.preference === "ambient") {
      // Warm Perfect-5th + Major-7th soft pad around carrierHz
      const ratios = [1, 1.5, 1.875];
      ratios.forEach((ratio) => {
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.value = carrierHz * ratio;
        const filt = ctx.createBiquadFilter();
        filt.type = "lowpass";
        filt.frequency.value = 650;
        const g = ctx.createGain();
        g.gain.value = 0.14;
        osc.connect(filt).connect(g).connect(spatialPanner);
        osc.start();
      });
    } else {
      const bufSize = ctx.sampleRate * 4;
      const noiseBuf = ctx.createBuffer(2, bufSize, ctx.sampleRate);
      fillNoiseBuffer(noiseBuf, profile.preference);
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = profile.preference === "rain" ? "bandpass" : "lowpass";
      filter.frequency.value =
        profile.preference === "rain"
          ? 1200
          : profile.preference === "brown"
            ? 380
            : profile.preference === "ocean"
              ? 520
              : 2400;
      if (profile.preference === "rain") filter.Q.value = 0.55;

      src.connect(filter).connect(spatialPanner);
      src.start();
    }

    spatialPanner.connect(ambGain).connect(ctx.destination);
    setIsPlaying(true);
    setStatusMsg("Đang phát âm thanh 3D & Binaural Beat trực tiếp. Khuyên dùng tai nghe để cảm nhận rõ nhịp sóng não.");
  }

  // Real-time live cursor updates while playing
  useEffect(() => {
    if (!isPlaying || !audioCtxRef.current) return;
    const t = audioCtxRef.current.currentTime;
    leftOscRef.current?.frequency.setTargetAtTime(Math.max(40, carrierHz - beatHz / 2), t, 0.08);
    rightOscRef.current?.frequency.setTargetAtTime(carrierHz + beatHz / 2, t, 0.08);
    bbGainRef.current?.gain.setTargetAtTime(bbVolume * 0.35, t, 0.08);
    ambGainRef.current?.gain.setTargetAtTime(ambientVolume * 0.5, t, 0.08);
    panLfoRef.current?.frequency.setTargetAtTime(spatialSpeed, t, 0.08);
  }, [carrierHz, beatHz, bbVolume, ambientVolume, spatialSpeed, isPlaying]);

  useEffect(() => {
    return () => stopAudio();
  }, []);

  async function download3DWav() {
    setIsRenderingWav(true);
    setStatusMsg("Đang tổng hợp file âm thanh 3D Stereo WAV (30 giây · 44.1kHz)...");
    try {
      const sampleRate = 44100;
      const durationSec = 30;
      const offline = new OfflineAudioContext(2, sampleRate * durationSec, sampleRate);

      // Binaural oscillators
      const lOsc = offline.createOscillator();
      const rOsc = offline.createOscillator();
      lOsc.frequency.value = Math.max(40, carrierHz - beatHz / 2);
      rOsc.frequency.value = carrierHz + beatHz / 2;
      const lPan = offline.createStereoPanner();
      const rPan = offline.createStereoPanner();
      lPan.pan.value = -1;
      rPan.pan.value = 1;
      const bbG = offline.createGain();
      bbG.gain.setValueAtTime(0.001, 0);
      bbG.gain.linearRampToValueAtTime(bbVolume * 0.35, 2);
      bbG.gain.setValueAtTime(bbVolume * 0.35, durationSec - 2);
      bbG.gain.linearRampToValueAtTime(0.001, durationSec);

      lOsc.connect(lPan).connect(bbG).connect(offline.destination);
      rOsc.connect(rPan).connect(bbG).connect(offline.destination);
      lOsc.start(0);
      rOsc.start(0);

      // Ambient 3D spatial layer
      const ambG = offline.createGain();
      ambG.gain.value = ambientVolume * 0.45;
      const panner = offline.createStereoPanner();
      const lfo = offline.createOscillator();
      const lfoG = offline.createGain();
      lfo.frequency.value = spatialSpeed;
      lfoG.gain.value = 0.55;
      lfo.connect(lfoG).connect(panner.pan);
      lfo.start(0);

      const nBuf = offline.createBuffer(2, sampleRate * durationSec, sampleRate);
      fillNoiseBuffer(nBuf, profile.preference === "ambient" ? "pink" : profile.preference);
      const nSrc = offline.createBufferSource();
      nSrc.buffer = nBuf;
      const filt = offline.createBiquadFilter();
      filt.type = "lowpass";
      filt.frequency.value = profile.preference === "brown" ? 400 : 1600;
      nSrc.connect(filt).connect(panner).connect(ambG).connect(offline.destination);
      nSrc.start(0);

      const rendered = await offline.startRendering();
      const wavBlob = encodeStereoWav(rendered);
      const url = URL.createObjectURL(wavBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `biwave-3d-${profile.preference}-${carrierHz}Hz-BB${beatHz}Hz.wav`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      setStatusMsg("Đã xuất file âm thanh 3D Stereo (.wav) thành công!");
    } catch {
      setStatusMsg("Trình duyệt không hỗ trợ render OfflineAudioContext; bạn vẫn có thể nghe trực tiếp bằng nút Phát.");
    } finally {
      setIsRenderingWav(false);
    }
  }

  const liveNote = frequencyToMusicalNote(carrierHz);
  const liveBand = beatHz < 4 ? "Delta (0.5–4 Hz · Ngủ sâu)" : beatHz < 8 ? "Theta (4–8 Hz · Vào giấc & Thư giãn)" : "Alpha (8–14 Hz · Dịu lo âu & Tỉnh thức)";

  return (
    <AppShell>
      <PageHeading
        eyebrow="CUSTOMIZE YOUR SOUND · 3D AUDIO & BINAURAL BEATS"
        title="Tùy biến Âm thanh Giấc ngủ & Tần số Binaural 3D"
        description="Nhập chỉ số thể trạng, chọn vấn đề giấc ngủ và gu âm nhạc để thuật toán đề xuất tần số gốc (Carrier), nhịp Binaural Beat phù hợp, nghe trực tiếp 3D hoặc tải file WAV."
      />

      <div className="two-column-layout">
        {/* LEFT: PROFILE & PREFERENCE FORM */}
        <Card className="form-card">
          <div className="card-heading">
            <div>
              <div className="eyebrow">1 · PERSONAL ACOUSTIC PROFILE</div>
              <h3>Thông số cơ thể &amp; Mục tiêu giấc ngủ</h3>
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
            <span>Vấn đề giấc ngủ / sinh lý cần hỗ trợ</span>
            <div className="sound-choice-grid">
              {GOAL_OPTIONS.map((g) => (
                <button
                  type="button"
                  key={g.id}
                  className={`sci8-option ${profile.goal === g.id ? "selected" : ""}`}
                  onClick={() => setProfile((p) => ({ ...p, goal: g.id }))}
                >
                  <span>{g.label}</span>
                  <small>{g.detail}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="field" style={{ marginTop: 14 }}>
            <span>Gu âm thanh / nhạc nền 3D</span>
            <div className="sound-choice-grid">
              {PREF_OPTIONS.map((pr) => (
                <button
                  type="button"
                  key={pr.id}
                  className={`sci8-option ${profile.preference === pr.id ? "selected" : ""}`}
                  onClick={() => {
                    setProfile((p) => ({ ...p, preference: pr.id }));
                    if (isPlaying) stopAudio();
                  }}
                >
                  <span>{pr.label}</span>
                </button>
              ))}
            </div>
          </div>

          <label className="check-line" style={{ marginTop: 12 }}>
            <input
              type="checkbox"
              checked={profile.sensitivityToHighPitch}
              onChange={(e) => setProfile((p) => ({ ...p, sensitivityToHighPitch: e.target.checked }))}
            />
            <span>Tai nhạy cảm với âm tần số cao (tự động hạ tần số gốc trầm dịu hơn)</span>
          </label>
        </Card>

        {/* RIGHT: LIVE 3D SYNTHESIZER, CURSORS & MUSIC THEORY */}
        <div className="stack-column">
          <Card>
            <div className="card-heading">
              <div>
                <div className="eyebrow">2 · LIVE 3D BINAURAL SYNTHESIZER &amp; CURSORS</div>
                <h3>Bảng điều khiển tần số thời gian thực</h3>
                <p>
                  {prescription.ambientLabel} {prescription.bmi ? `· BMI ${prescription.bmi}` : ""}
                </p>
              </div>
              <Headphones size={20} />
            </div>

            <div className="sound-metrics-strip">
              <div><small>Tai trái (L)</small><strong>{(carrierHz - beatHz / 2).toFixed(1)} Hz</strong></div>
              <div><small>Tai phải (R)</small><strong>{(carrierHz + beatHz / 2).toFixed(1)} Hz</strong></div>
              <div><small>Nhịp BB (Δf)</small><strong>{beatHz.toFixed(1)} Hz</strong></div>
              <div><small>Nốt nhạc gốc</small><strong>{liveNote}</strong></div>
            </div>

            <div className="sound-sliders">
              <label className="field">
                <span>Cursor Tần số gốc (Carrier f_c): <b>{carrierHz} Hz</b> · {liveNote}</span>
                <input
                  type="range"
                  min={100}
                  max={360}
                  step={1}
                  value={carrierHz}
                  onChange={(e) => setCarrierHz(Number(e.target.value))}
                />
              </label>

              <label className="field">
                <span>Cursor Tần số Binaural Beat (Δf): <b>{beatHz.toFixed(1)} Hz</b> · {liveBand}</span>
                <input
                  type="range"
                  min={0.5}
                  max={14}
                  step={0.5}
                  value={beatHz}
                  onChange={(e) => setBeatHz(Number(e.target.value))}
                />
              </label>

              <div className="form-grid two">
                <label className="field">
                  <span>Âm lượng Binaural: {Math.round(bbVolume * 100)}%</span>
                  <input type="range" min={0} max={1} step={0.05} value={bbVolume} onChange={(e) => setBbVolume(Number(e.target.value))} />
                </label>
                <label className="field">
                  <span>Âm lượng Môi trường 3D: {Math.round(ambientVolume * 100)}%</span>
                  <input type="range" min={0} max={1} step={0.05} value={ambientVolume} onChange={(e) => setAmbientVolume(Number(e.target.value))} />
                </label>
              </div>
            </div>

            <div className="bmsep-actions" style={{ marginTop: 14 }}>
              <button
                type="button"
                className="button button-primary"
                onClick={isPlaying ? stopAudio : startAudio}
              >
                {isPlaying ? <><Pause size={16} /> Dừng phát 3D</> : <><Play size={16} /> Nghe thử Âm thanh 3D ngay</>}
              </button>
              <button
                type="button"
                className="button button-secondary"
                disabled={isRenderingWav}
                onClick={download3DWav}
              >
                <Download size={15} /> {isRenderingWav ? "Đang xuất WAV..." : "Tải file âm thanh 3D (.WAV)"}
              </button>
            </div>
            {statusMsg && <div className="inline-alert info" style={{ marginTop: 10 }}><Volume2 size={15} /> {statusMsg}</div>}
          </Card>

          <Card>
            <div className="card-heading">
              <div>
                <div className="eyebrow">3 · PSYCHOACOUSTICS &amp; MUSIC THEORY</div>
                <h3>Thông tin âm thanh &amp; Nhạc lý đề xuất</h3>
              </div>
              <Sparkles size={19} />
            </div>
            <p className="side-description">{prescription.psychoacousticRationale}</p>
            <div className="lesson-note" style={{ marginTop: 10 }}>
              <b>Cơ sở nhạc lý &amp; sóng mang</b>
              <p>{prescription.musicTheoryNote}</p>
            </div>
            <div className="inline-alert info" style={{ marginTop: 10 }}>
              <Info size={15} /> Khuyên dùng tai nghe stereo ở mức âm lượng êm (&lt; 60 dB), thời lượng gợi ý ~{prescription.sessionMinutes} phút trước ngủ. Không nghe khi lái xe hoặc vận hành máy móc.
            </div>
          </Card>
        </div>
      </div>

      {/* CURATED YOUTUBE PLAYER + DIRECT YOUTUBE / GOOGLE SEARCH */}
      <Card style={{ marginTop: 16 }}>
        <div className="card-heading">
          <div>
            <div className="eyebrow">4 · INTEGRATED MUSIC SOURCES · LISTEN IMMEDIATELY</div>
            <h3>Nguồn nhạc thư giãn tích hợp (YouTube &amp; Google Search)</h3>
            <p>Phát trực tiếp track nhạc phù hợp gu của bạn ngay tại đây (có thể bật song song với lớp Binaural Beat ở trên).</p>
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
            <ExternalLink size={14} /> Tìm thêm trên YouTube
          </a>
          <a
            className="button button-secondary"
            href={`https://www.google.com/search?q=${encodeURIComponent(prescription.googleQuery)}`}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={14} /> Tìm nguồn trên Google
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
