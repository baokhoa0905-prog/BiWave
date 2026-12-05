export type SoundGoal =
  | "sleep_onset"
  | "deep_sleep"
  | "anxiety_calm"
  | "power_nap"
  | "tinnitus_mask";

export type SoundPreference = "rain" | "pink" | "brown" | "white" | "ocean" | "ambient";

export interface SoundProfileInput {
  age: number;
  gender: "male" | "female" | "other";
  heightCm: number;
  weightKg: number;
  goal: SoundGoal;
  preference: SoundPreference;
  sensitivityToHighPitch: boolean;
}

export interface SoundPrescription {
  bmi: number | null;
  targetBand: "Delta" | "Theta" | "Alpha";
  recommendedBeatHz: number; // Binaural beat delta frequency (Hz)
  recommendedCarrierHz: number; // Base carrier frequency (Hz)
  leftEarHz: number;
  rightEarHz: number;
  musicalNote: string;
  chordHarmony: string;
  ambientLayer: SoundPreference;
  ambientLabel: string;
  spatialPanSpeedHz: number;
  sessionMinutes: number;
  psychoacousticRationale: string;
  musicTheoryNote: string;
  youtubeQuery: string;
  googleQuery: string;
  curatedTracks: { title: string; subtitle: string; youtubeId: string }[];
}

const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

/** Converts any frequency (Hz) to its nearest equal-temperament musical note (A4 = 440Hz). */
export function frequencyToMusicalNote(freqHz: number): string {
  if (!Number.isFinite(freqHz) || freqHz <= 20) return "—";
  const midi = Math.round(69 + 12 * Math.log2(freqHz / 440));
  const note = NOTE_NAMES[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;
  const exactFreq = 440 * Math.pow(2, (midi - 69) / 12);
  const cents = Math.round(1200 * Math.log2(freqHz / exactFreq));
  const sign = cents > 0 ? `+${cents}` : `${cents}`;
  return `${note}${octave} (${sign} cents)`;
}

const AMBIENT_LABELS: Record<SoundPreference, string> = {
  rain: "Mưa rơi sân vườn 3D (lọc băng thông ấm)",
  pink: "Tiếng ồn Hồng — Pink Noise (-3 dB/quãng tám)",
  brown: "Tiếng ồn Nâu — Brown Noise (-6 dB/quãng tám, trầm sâu)",
  white: "Tiếng ồn Trắng — White Noise (che phủ tạp âm đều)",
  ocean: "Sóng biển chậm nhịp hô hấp (0.12 Hz)",
  ambient: "Hợp âm Ambient Pad ấm (Quãng 5 đúng & Maj7)",
};

const CURATED_YOUTUBE: Record<SoundPreference, { title: string; subtitle: string; youtubeId: string }[]> = {
  rain: [
    { title: "Gentle Rain on Window for Deep Sleep", subtitle: "Tiếng mưa dịu không sấm chớp · Che tạp âm nhẹ", youtubeId: "mPZkdNFkNps" },
    { title: "Warm Night Rain in Forest Sanctuary", subtitle: "Mưa rừng đêm thư giãn tự nhiên", youtubeId: "q76bMs-NwRk" },
  ],
  pink: [
    { title: "Soft Pink Noise for Deep Slow-Wave Sleep", subtitle: "Phổ -3dB/octave giúp ổn định giấc ngủ sóng chậm", youtubeId: "ZXtimhT-ff4" },
  ],
  brown: [
    { title: "Deep Smooth Brown Noise (Low Frequency)", subtitle: "Âm trầm êm dịu giảm suy nghĩ dồn dập", youtubeId: "RqzGzwTY-6w" },
  ],
  white: [
    { title: "Clean White Noise — Acoustic Masking", subtitle: "Che phủ tiếng ồn giao thông & phòng ngủ", youtubeId: "nMfPqeZjc2c" },
  ],
  ocean: [
    { title: "Calm Ocean Waves at Dusk", subtitle: "Nhịp sóng biển chậm đồng bộ hơi thở sâu", youtubeId: "WHPEKLQID4U" },
  ],
  ambient: [
    { title: "Warm Ambient Piano & Soft Pads for Sleep", subtitle: "Hòa âm chậm 60 BPM · Không tiết tấu gắt", youtubeId: "1ZYbU82GVz4" },
  ],
};

/**
 * Deterministic Psychoacoustic & Binaural Beat Recommendation Algorithm.
 * Tailors carrier frequency (f_c), binaural beat difference (Δf), and 3D acoustic masking
 * to age, basic anthropometrics, sleep/physiological goal, and sound preference.
 */
export function buildSoundPrescription(input: SoundProfileInput): SoundPrescription {
  const hM = input.heightCm / 100;
  const bmi =
    hM > 0.5 && input.weightKg > 15
      ? Number((input.weightKg / (hM * hM)).toFixed(1))
      : null;

  let targetBand: "Delta" | "Theta" | "Alpha" = "Theta";
  let beatHz = 5.0;
  let carrierHz = 174;
  let chordHarmony = "Quãng 5 đúng (Perfect 5th · tỷ lệ 3:2) kết hợp quãng 8 êm dịu";
  let sessionMinutes = 25;
  let rationale = "";

  switch (input.goal) {
    case "sleep_onset":
      targetBand = "Theta";
      beatHz = 5.0;
      carrierHz = 174; // ~F3 warm soothing register
      sessionMinutes = 25;
      rationale =
        "Mục tiêu rút ngắn độ trễ vào giấc (SOL): Dải Theta 5.0 Hz giúp chuyển tiếp êm từ trạng thái tỉnh táo sang thiu thiu ngủ (giai đoạn N1), kết hợp tần số gốc trầm ấm hạn chế kích thích vỏ não thính giác.";
      break;
    case "deep_sleep":
      targetBand = "Delta";
      beatHz = 2.0;
      carrierHz = 136.1; // ~C#3 deep grounding register
      chordHarmony = "Âm nền trầm đơn điệu (Drone C#3 + G#3) hạn chế biến thiên giai điệu gây thức giấc";
      sessionMinutes = 40;
      rationale =
        "Mục tiêu duy trì giấc ngủ sâu (N3) và giảm WASO: Dải Delta 2.0 Hz kết hợp phổ âm trầm (Pink/Brown/Rain) giúp làm mượt biên độ tiếng ồn môi trường đột ngột.";
      break;
    case "anxiety_calm":
      targetBand = "Alpha";
      beatHz = 8.5;
      carrierHz = 196; // G3 warm soothing tone
      chordHarmony = "Hợp âm Gmaj7 mở (G3–B3–D4–F#4) tốc độ rất chậm (~55 BPM) giúp hạ căng cơ";
      sessionMinutes = 20;
      rationale =
        "Mục tiêu hạ lo âu & suy nghĩ dồn dập trước ngủ: Dải Alpha thấp (8.5 Hz) tạo cầu nối thư giãn tỉnh thức mà không gây cảm giác nặng đầu đột ngột.";
      break;
    case "power_nap":
      targetBand = "Alpha";
      beatHz = 10.0;
      carrierHz = 220; // A3 concert reference
      chordHarmony = "Hợp âm Aadd9 trong sáng nhẹ nhàng giúp nghỉ ngắn 20 phút không rơi vào quán tính giấc ngủ sâu";
      sessionMinutes = 20;
      rationale =
        "Mục tiêu nghỉ trưa 20 phút (Power Nap): Dải Alpha 10 Hz hỗ trợ phục hồi chú ý ngắn hạn mà vẫn dễ tỉnh táo lại sau khi kết thúc.";
      break;
    case "tinnitus_mask":
      targetBand = "Theta";
      beatHz = 6.0;
      carrierHz = 164.8; // E3
      chordHarmony = "Lớp lọc băng rộng (Rain/Pink Noise) che phủ nhẹ tiếng ù tai nền";
      sessionMinutes = 30;
      rationale =
        "Mục tiêu che phủ tạp âm / ù tai nhẹ ban đêm: Tần số gốc trầm kết hợp phổ âm liên tục đều giúp giảm độ tương phản giữa tiếng ù và không gian yên tĩnh.";
      break;
  }

  // Gentle physiological calibration for age, sensitivity, and gender acoustic comfort
  if (input.sensitivityToHighPitch || input.age >= 45) {
    carrierHz = Math.max(128, Math.round(carrierHz * 0.9));
  } else if (input.gender === "female" && input.goal === "power_nap") {
    carrierHz = Math.min(260, Math.round(carrierHz * 1.05));
  }

  const leftEarHz = Number((carrierHz - beatHz / 2).toFixed(2));
  const rightEarHz = Number((carrierHz + beatHz / 2).toFixed(2));
  const musicalNote = frequencyToMusicalNote(carrierHz);

  const musicTheoryNote = `Tần số gốc ${carrierHz} Hz gần nhất với nốt ${musicalNote}. Hai tai nhận độ lệch Δf = ${beatHz} Hz (${leftEarHz} Hz bên trái · ${rightEarHz} Hz bên phải), não bộ tự tổng hợp nhịp phách ảo (Binaural Beat) thuộc dải sóng ${targetBand} mà không cần âm lượng lớn. Cấu trúc hòa âm gợi ý: ${chordHarmony}.`;

  const prefSearchMap: Record<SoundPreference, string> = {
    rain: "gentle rain sounds sleep",
    pink: "soft pink noise sleep",
    brown: "deep brown noise sleep",
    white: "smooth white noise sleep",
    ocean: "calm ocean waves sleep",
    ambient: "ambient sleep piano 60 bpm",
  };

  const youtubeQuery = `${prefSearchMap[input.preference]} ${beatHz}Hz ${targetBand.toLowerCase()} binaural beats`;
  const googleQuery = `${AMBIENT_LABELS[input.preference]} ${targetBand} ${beatHz}Hz sleep audio`;

  return {
    bmi,
    targetBand,
    recommendedBeatHz: beatHz,
    recommendedCarrierHz: carrierHz,
    leftEarHz,
    rightEarHz,
    musicalNote,
    chordHarmony,
    ambientLayer: input.preference,
    ambientLabel: AMBIENT_LABELS[input.preference],
    spatialPanSpeedHz: input.goal === "deep_sleep" ? 0.08 : 0.14,
    sessionMinutes,
    psychoacousticRationale: rationale,
    musicTheoryNote,
    youtubeQuery,
    googleQuery,
    curatedTracks: CURATED_YOUTUBE[input.preference],
  };
}

/** Encodes a stereo AudioBuffer into a standard 16-bit PCM WAV Blob for offline download. */
export function encodeStereoWav(buffer: AudioBuffer): Blob {
  const numChannels = 2;
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = length * blockAlign;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  const left = buffer.getChannelData(0);
  const right = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : left;
  let offset = 44;
  for (let i = 0; i < length; i++) {
    const l = Math.max(-1, Math.min(1, left[i]));
    const r = Math.max(-1, Math.min(1, right[i]));
    view.setInt16(offset, l < 0 ? l * 0x8000 : l * 0x7fff, true);
    view.setInt16(offset + 2, r < 0 ? r * 0x8000 : r * 0x7fff, true);
    offset += 4;
  }

  return new Blob([arrayBuffer], { type: "audio/wav" });
}
