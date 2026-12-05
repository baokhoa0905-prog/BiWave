import type { SoundPreference } from "./sound-engine";

export type BrainwaveBand = "Delta" | "Theta" | "Alpha" | "Beta" | "Gamma" | "Outside standard bands";

export interface SpectrumPeak {
  frequency: number;
  powerDb: number;
}

export interface BinauralCandidate {
  leftFrequency: number;
  rightFrequency: number;
  beatFrequency: number;
  leftPowerDb: number;
  rightPowerDb: number;
  band: BrainwaveBand;
}

export interface BinauralSpectrumAnalysis {
  frequencies: number[];
  leftDb: number[];
  rightDb: number[];
  peaksLeft: SpectrumPeak[];
  peaksRight: SpectrumPeak[];
  candidates: BinauralCandidate[];
}

export function classifyBrainwaveBand(freqHz: number): BrainwaveBand {
  if (freqHz >= 0.5 && freqHz < 4) return "Delta";
  if (freqHz >= 4 && freqHz < 8) return "Theta";
  if (freqHz >= 8 && freqHz < 13) return "Alpha";
  if (freqHz >= 13 && freqHz < 30) return "Beta";
  if (freqHz >= 30 && freqHz <= 40) return "Gamma";
  return "Outside standard bands";
}

/**
 * In-place iterative Radix-2 Cooley-Tukey FFT / IFFT.
 * Length of `re` and `im` must be a power of 2.
 */
export function fftRadix2(re: Float64Array, im: Float64Array, inverse = false): void {
  const n = re.length;
  if (n <= 1) return;

  // Bit-reversal permutation
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) {
      j ^= bit;
    }
    j ^= bit;
    if (i < j) {
      const tr = re[i];
      re[i] = re[j];
      re[j] = tr;
      const ti = im[i];
      im[i] = im[j];
      im[j] = ti;
    }
  }

  const sign = inverse ? 1 : -1;
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1;
    const ang = (sign * 2 * Math.PI) / len;
    const wLenRe = Math.cos(ang);
    const wLenIm = Math.sin(ang);

    for (let i = 0; i < n; i += len) {
      let wRe = 1;
      let wIm = 0;
      for (let j = 0; j < half; j++) {
        const uRe = re[i + j];
        const uIm = im[i + j];
        const vRe = re[i + j + half] * wRe - im[i + j + half] * wIm;
        const vIm = re[i + j + half] * wIm + im[i + j + half] * wRe;
        re[i + j] = uRe + vRe;
        im[i + j] = uIm + vIm;
        re[i + j + half] = uRe - vRe;
        im[i + j + half] = uIm - vIm;
        const nextWRe = wRe * wLenRe - wIm * wLenIm;
        wIm = wRe * wLenIm + wIm * wLenRe;
        wRe = nextWRe;
      }
    }
  }

  if (inverse) {
    for (let i = 0; i < n; i++) {
      re[i] /= n;
      im[i] /= n;
    }
  }
}

/**
 * Overlap-Add (75% overlap, Hann window) discrete Hilbert Transform.
 * Computes the quadrature component H{x[n]} with continuous phase across frames.
 */
export function computeHilbertTransform(signal: Float32Array, fftSize = 8192): Float32Array {
  const n = signal.length;
  if (n === 0) return new Float32Array(0);

  const hop = fftSize >> 2;
  const pad = fftSize >> 1;
  const paddedLen = n + pad * 2;
  const padded = new Float32Array(paddedLen);

  // Reflect-pad edges to suppress boundary ringing
  for (let i = 0; i < pad; i++) {
    const srcIdx = Math.min(n - 1, Math.max(0, pad - i));
    padded[i] = signal[srcIdx];
  }
  padded.set(signal, pad);
  for (let i = 0; i < pad; i++) {
    const srcIdx = Math.max(0, n - 2 - i);
    padded[pad + n + i] = signal[srcIdx];
  }

  const win = new Float64Array(fftSize);
  for (let i = 0; i < fftSize; i++) {
    win[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / fftSize));
  }

  const outPad = new Float64Array(paddedLen);
  const normPad = new Float64Array(paddedLen);
  const re = new Float64Array(fftSize);
  const im = new Float64Array(fftSize);
  const half = fftSize >> 1;

  for (let start = 0; start + fftSize <= paddedLen; start += hop) {
    for (let i = 0; i < fftSize; i++) {
      re[i] = padded[start + i] * win[i];
      im[i] = 0;
    }

    fftRadix2(re, im, false);

    // Hilbert multiplier: H(k) = -j for 0 < k < N/2, +j for N/2 < k < N, 0 at DC and Nyquist
    re[0] = 0;
    im[0] = 0;
    re[half] = 0;
    im[half] = 0;
    for (let k = 1; k < half; k++) {
      const r = re[k];
      const m = im[k];
      re[k] = m;
      im[k] = -r;
    }
    for (let k = half + 1; k < fftSize; k++) {
      const r = re[k];
      const m = im[k];
      re[k] = -m;
      im[k] = r;
    }

    fftRadix2(re, im, true);

    for (let i = 0; i < fftSize; i++) {
      const w = win[i];
      outPad[start + i] += re[i] * w;
      normPad[start + i] += w * w;
    }
  }

  const hilbert = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const denom = normPad[pad + i];
    hilbert[i] = denom > 1e-8 ? outPad[pad + i] / denom : 0;
  }
  return hilbert;
}

/**
 * Single-Sideband (SSB) Analytic-Signal Constant Frequency Shifter.
 *
 * Takes a mono signal x[n], splits it into stereo, and shifts EVERY spectral peak
 * by an exact constant offset Δf = beatHz (Hz) via the Hilbert transform:
 *   - "right_up": Left = x[n], Right = Re{ (x[n] + j·H{x[n]}) · exp(+j·2π·Δf·n/fs) }
 *     → Every peak f_k on Left appears at exactly f_k + Δf on Right.
 *   - "symmetric": Left shifted by -Δf/2, Right shifted by +Δf/2.
 */
export function applyBinauralFrequencyShift(
  mono: Float32Array,
  sampleRate: number,
  beatHz: number,
  mode: "right_up" | "symmetric" = "right_up"
): { left: Float32Array; right: Float32Array } {
  const n = mono.length;
  const hilbert = computeHilbertTransform(mono, 8192);
  const left = new Float32Array(n);
  const right = new Float32Array(n);

  const twoPiOverFs = (2 * Math.PI) / sampleRate;

  if (mode === "right_up") {
    left.set(mono);
    const omega = twoPiOverFs * beatHz;
    for (let i = 0; i < n; i++) {
      const phase = omega * i;
      right[i] = mono[i] * Math.cos(phase) - hilbert[i] * Math.sin(phase);
    }
  } else {
    const halfOmega = twoPiOverFs * (beatHz / 2);
    for (let i = 0; i < n; i++) {
      const phase = halfOmega * i;
      const c = Math.cos(phase);
      const s = Math.sin(phase);
      // Left: -Δf/2  => x*cos(-p) - h*sin(-p) = x*cos(p) + h*sin(p)
      left[i] = mono[i] * c + hilbert[i] * s;
      // Right: +Δf/2 => x*cos(p) - h*sin(p)
      right[i] = mono[i] * c - hilbert[i] * s;
    }
  }

  return { left, right };
}

/**
 * Deterministic PRNG (Mulberry32) for clean, reproducible ambient textures.
 */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates a clean, musical MONO soundscape x[n] prior to SSB Hilbert frequency shifting.
 * Because the texture is generated as a single coherent mono track before stereo Hilbert shifting,
 * every harmonic peak in the Left ear shifts cleanly by exactly +Δf Hz in the Right ear
 * without uncorrelated stereo noise artifacts.
 */
export function generateMonoSoundscape(
  preference: SoundPreference,
  carrierHz: number,
  durationSec: number,
  sampleRate = 44100,
  textureLevel = 0.22
): Float32Array {
  const n = Math.max(1, Math.floor(sampleRate * durationSec));
  const out = new Float32Array(n);
  const rand = mulberry32(Math.round(carrierHz * 100) + preference.length * 997);

  // Harmonic partials tailored to each acoustic preference
  let partials: { ratio: number; amp: number; phase: number }[];
  let noiseStyle: "pink" | "brown" | "white" | "rain" | "ocean" | "none" = "pink";
  let noiseWeight = textureLevel;

  switch (preference) {
    case "ambient":
      partials = [
        { ratio: 1.0, amp: 0.42, phase: 0.0 },
        { ratio: 1.5, amp: 0.28, phase: 0.5 }, // Perfect 5th
        { ratio: 2.0, amp: 0.20, phase: 1.1 }, // Octave
        { ratio: 2.5, amp: 0.12, phase: 1.9 }, // Major 10th
      ];
      noiseStyle = "pink";
      noiseWeight = textureLevel * 0.35;
      break;
    case "bowl":
      partials = [
        { ratio: 1.0, amp: 0.44, phase: 0.0 },
        { ratio: 2.0, amp: 0.24, phase: 0.8 },
        { ratio: 2.756, amp: 0.16, phase: 1.6 }, // Classic Tibetan singing bowl modal ratio
        { ratio: 3.0, amp: 0.09, phase: 2.3 },
      ];
      noiseStyle = "none";
      noiseWeight = 0;
      break;
    case "rain":
      partials = [
        { ratio: 1.0, amp: 0.38, phase: 0.0 },
        { ratio: 1.5, amp: 0.24, phase: 0.4 },
        { ratio: 2.0, amp: 0.16, phase: 1.2 },
      ];
      noiseStyle = "rain";
      noiseWeight = textureLevel * 0.55;
      break;
    case "ocean":
      partials = [
        { ratio: 1.0, amp: 0.40, phase: 0.0 },
        { ratio: 1.5, amp: 0.22, phase: 0.7 },
        { ratio: 2.0, amp: 0.14, phase: 1.5 },
      ];
      noiseStyle = "ocean";
      noiseWeight = textureLevel * 0.55;
      break;
    case "brown":
      partials = [
        { ratio: 1.0, amp: 0.40, phase: 0.0 },
        { ratio: 1.5, amp: 0.22, phase: 0.3 },
      ];
      noiseStyle = "brown";
      noiseWeight = textureLevel * 0.5;
      break;
    case "white":
      partials = [
        { ratio: 1.0, amp: 0.38, phase: 0.0 },
        { ratio: 2.0, amp: 0.22, phase: 0.9 },
      ];
      noiseStyle = "white";
      noiseWeight = textureLevel * 0.4;
      break;
    case "pink":
    default:
      partials = [
        { ratio: 1.0, amp: 0.40, phase: 0.0 },
        { ratio: 1.5, amp: 0.24, phase: 0.6 },
        { ratio: 2.0, amp: 0.16, phase: 1.4 },
      ];
      noiseStyle = "pink";
      noiseWeight = textureLevel * 0.45;
      break;
  }

  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  let brownState = 0;
  let rainLp = 0;
  const twoPiOverFs = (2 * Math.PI) / sampleRate;
  const fadeSamples = Math.min(Math.floor(sampleRate * 0.4), Math.floor(n / 6));

  for (let i = 0; i < n; i++) {
    // 1. Coherent harmonic body
    let sample = 0;
    for (let p = 0; p < partials.length; p++) {
      const part = partials[p];
      sample += part.amp * Math.sin(twoPiOverFs * (carrierHz * part.ratio) * i + part.phase);
    }

    // 2. Gentle mono organic ambient texture (shifted coherently with the harmonic body)
    if (noiseStyle !== "none" && noiseWeight > 0) {
      const white = rand() * 2 - 1;
      let tex = 0;
      if (noiseStyle === "white") {
        rainLp = rainLp + 0.18 * (white - rainLp);
        tex = rainLp * 0.7;
      } else if (noiseStyle === "brown") {
        brownState = (brownState + 0.02 * white) / 1.02;
        tex = brownState * 2.4;
      } else if (noiseStyle === "ocean") {
        brownState = (brownState + 0.025 * white) / 1.025;
        const surfEnv = 0.55 + 0.45 * Math.sin(twoPiOverFs * 0.125 * i);
        tex = brownState * 2.5 * surfEnv;
      } else {
        // Pink noise (-3 dB/octave) and warm filtered rain
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
        b6 = white * 0.115926;
        if (noiseStyle === "rain") {
          rainLp = rainLp + 0.12 * (pink - rainLp);
          tex = rainLp * 1.4;
        } else {
          tex = pink;
        }
      }
      sample += tex * noiseWeight;
    }

    // 3. Smooth fade-in and fade-out to avoid click artifacts
    let env = 1;
    if (i < fadeSamples) {
      env = 0.5 * (1 - Math.cos((Math.PI * i) / fadeSamples));
    } else if (i >= n - fadeSamples) {
      env = 0.5 * (1 - Math.cos((Math.PI * (n - 1 - i)) / fadeSamples));
    }
    out[i] = sample * env;
  }

  // Normalize peak to 0.82 (-1.7 dBFS) for clean headroom
  let peak = 0;
  for (let i = 0; i < n; i++) {
    const a = Math.abs(out[i]);
    if (a > peak) peak = a;
  }
  if (peak > 1e-6) {
    const scale = 0.82 / peak;
    for (let i = 0; i < n; i++) out[i] *= scale;
  }

  return out;
}

/**
 * Computes Welch-style averaged Power Spectral Density (dB/Hz) for a single channel.
 */
function computeWelchPsd(
  signal: Float32Array,
  sampleRate: number,
  minFreq: number,
  maxFreq: number
): { frequencies: number[]; powerDb: number[]; peaks: SpectrumPeak[] } {
  // Choose largest power-of-2 segment up to 65536 (~0.67 Hz resolution at 44.1kHz, fast in browser)
  let nperseg = 65536;
  while (nperseg > signal.length && nperseg > 1024) {
    nperseg >>= 1;
  }
  const hop = nperseg >> 1;
  const win = new Float64Array(nperseg);
  let winPower = 0;
  for (let i = 0; i < nperseg; i++) {
    const w = 0.5 * (1 - Math.cos((2 * Math.PI * i) / nperseg));
    win[i] = w;
    winPower += w * w;
  }

  const half = nperseg >> 1;
  const psdAccum = new Float64Array(half + 1);
  const re = new Float64Array(nperseg);
  const im = new Float64Array(nperseg);
  let segments = 0;

  for (let start = 0; start + nperseg <= signal.length; start += hop) {
    for (let i = 0; i < nperseg; i++) {
      re[i] = signal[start + i] * win[i];
      im[i] = 0;
    }
    fftRadix2(re, im, false);
    for (let k = 0; k <= half; k++) {
      const mag2 = re[k] * re[k] + im[k] * im[k];
      const scale = k === 0 || k === half ? 1 : 2;
      psdAccum[k] += (scale * mag2) / (sampleRate * winPower);
    }
    segments++;
  }

  if (segments === 0) {
    return { frequencies: [], powerDb: [], peaks: [] };
  }

  const freqStep = sampleRate / nperseg;
  const frequencies: number[] = [];
  const powerDb: number[] = [];

  for (let k = 0; k <= half; k++) {
    const f = k * freqStep;
    if (f >= minFreq && f <= maxFreq) {
      frequencies.push(Number(f.toFixed(3)));
      powerDb.push(10 * Math.log10(psdAccum[k] / segments + 1e-20));
    }
  }

  // Local peak detection with prominence >= 6 dB above local neighborhood
  const peaks: SpectrumPeak[] = [];
  const winRadius = 6;
  for (let i = 2; i < powerDb.length - 2; i++) {
    const val = powerDb[i];
    if (val > powerDb[i - 1] && val >= powerDb[i + 1]) {
      let localFloor = val;
      const lo = Math.max(0, i - winRadius);
      const hi = Math.min(powerDb.length - 1, i + winRadius);
      for (let j = lo; j <= hi; j++) {
        if (powerDb[j] < localFloor) localFloor = powerDb[j];
      }
      if (val - localFloor >= 6) {
        // Parabolic interpolation for sub-bin frequency precision
        const y0 = powerDb[i - 1];
        const y1 = val;
        const y2 = powerDb[i + 1];
        const denom = y0 - 2 * y1 + y2;
        const delta = Math.abs(denom) > 1e-9 ? 0.5 * ((y0 - y2) / denom) : 0;
        const refinedFreq = frequencies[i] + Math.max(-0.5, Math.min(0.5, delta)) * freqStep;
        peaks.push({
          frequency: Number(refinedFreq.toFixed(2)),
          powerDb: Number(val.toFixed(2)),
        });
      }
    }
  }

  peaks.sort((a, b) => b.powerDb - a.powerDb);
  return { frequencies, powerDb, peaks: peaks.slice(0, 10) };
}

/**
 * In-browser Stereo Binaural Beat Spectrum Verifier (mirrors Google Colab Welch PSD Cells 4-7).
 */
export function analyzeStereoBinauralSpectrum(
  left: Float32Array,
  right: Float32Array,
  sampleRate: number,
  minFreq = 40,
  maxFreq = 1200
): BinauralSpectrumAnalysis {
  const resL = computeWelchPsd(left, sampleRate, minFreq, maxFreq);
  const resR = computeWelchPsd(right, sampleRate, minFreq, maxFreq);

  const candidates: BinauralCandidate[] = [];
  for (const L of resL.peaks) {
    for (const R of resR.peaks) {
      const diff = Number(Math.abs(R.frequency - L.frequency).toFixed(2));
      if (diff >= 0.5 && diff <= 40) {
        candidates.push({
          leftFrequency: L.frequency,
          rightFrequency: R.frequency,
          beatFrequency: diff,
          leftPowerDb: L.powerDb,
          rightPowerDb: R.powerDb,
          band: classifyBrainwaveBand(diff),
        });
      }
    }
  }

  candidates.sort((a, b) => b.leftPowerDb + b.rightPowerDb - (a.leftPowerDb + a.rightPowerDb));

  return {
    frequencies: resL.frequencies,
    leftDb: resL.powerDb,
    rightDb: resR.powerDb,
    peaksLeft: resL.peaks,
    peaksRight: resR.peaks,
    candidates: candidates.slice(0, 8),
  };
}

/**
 * Encodes stereo Float32Arrays directly into a standard 16-bit PCM Stereo WAV Blob.
 * Does not require OfflineAudioContext, guaranteeing reliable export across all browsers.
 */
export function encodeStereoPcmWav(
  left: Float32Array,
  right: Float32Array,
  sampleRate = 44100
): Blob {
  const numChannels = 2;
  const length = Math.min(left.length, right.length);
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

export function binauralAnalysisToCsv(candidates: BinauralCandidate[]): string {
  const header = "Left Frequency (Hz),Right Frequency (Hz),Beat Frequency (Hz),Left Power (dB),Right Power (dB),Brainwave Band";
  const rows = candidates.map(
    (c) =>
      `${c.leftFrequency},${c.rightFrequency},${c.beatFrequency},${c.leftPowerDb},${c.rightPowerDb},${c.band}`
  );
  return `\uFEFF${header}\n${rows.join("\n")}`;
}

export interface FrequencyBandMetric {
  id: string;
  label: string;
  rangeLabel: string;
  minHz: number;
  maxHz: number;
  leftDb: number;
  rightDb: number;
  energySharePct: number;
}

export interface HarmonicComponent {
  order: number;
  label: string;
  leftHz: number;
  rightHz: number;
  shiftHz: number;
  leftDb: number;
  rightDb: number;
}

export interface FundamentalHarmonicReport {
  f0LeftHz: number;
  f0RightHz: number;
  timbreSummary: string;
  harmonics: HarmonicComponent[];
}

export interface SpectrogramData {
  timesSec: number[];
  freqsHz: number[];
  leftDbFrames: number[][];
  rightDbFrames: number[][];
  minDb: number;
  maxDb: number;
}

export interface FullAcousticAnalysis {
  welch: BinauralSpectrumAnalysis;
  bands: FrequencyBandMetric[];
  leftRmsDb: number;
  rightRmsDb: number;
  leftPeakDb: number;
  rightPeakDb: number;
  harmonicsReport: FundamentalHarmonicReport;
  spectrogram: SpectrogramData;
}

function calcRmsAndPeakDb(sig: Float32Array): { rmsDb: number; peakDb: number } {
  if (sig.length === 0) return { rmsDb: -96, peakDb: -96 };
  let sumSq = 0;
  let peak = 0;
  for (let i = 0; i < sig.length; i++) {
    const v = sig[i];
    sumSq += v * v;
    const a = Math.abs(v);
    if (a > peak) peak = a;
  }
  const rms = Math.sqrt(sumSq / sig.length);
  return {
    rmsDb: Number((20 * Math.log10(rms + 1e-9)).toFixed(1)),
    peakDb: Number((20 * Math.log10(peak + 1e-9)).toFixed(1)),
  };
}

/**
 * Computes comprehensive acoustic analytics:
 * 1) Welch PSD (20–4000 Hz) + Binaural Beat pairs
 * 2) 6-band Bass / Mid / Treble energy distribution (dB & % share)
 * 3) Fundamental F0 & Harmonics (2F0..5F0) timbre breakdown
 * 4) STFT Spectrogram matrix (Time x Frequency x dB)
 */
export function computeFullAcousticAnalysis(
  left: Float32Array,
  right: Float32Array,
  sampleRate: number
): FullAcousticAnalysis {
  const welch = analyzeStereoBinauralSpectrum(left, right, sampleRate, 20, 4000);
  const lStats = calcRmsAndPeakDb(left);
  const rStats = calcRmsAndPeakDb(right);

  // 1. 6-Band Bass / Mid / Treble Energy
  const bandDefs = [
    { id: "sub_bass", label: "Sub-Bass (Siêu trầm)", rangeLabel: "20–60 Hz", minHz: 20, maxHz: 60 },
    { id: "bass", label: "Bass (Trầm)", rangeLabel: "60–250 Hz", minHz: 60, maxHz: 250 },
    { id: "low_mid", label: "Low-Mid (Trung trầm)", rangeLabel: "250–500 Hz", minHz: 250, maxHz: 500 },
    { id: "mid", label: "Mid (Trung)", rangeLabel: "500–2000 Hz", minHz: 500, maxHz: 2000 },
    { id: "high_mid", label: "High-Mid (Trung cao)", rangeLabel: "2–4 kHz", minHz: 2000, maxHz: 4000 },
    { id: "treble", label: "Treble (Bổng)", rangeLabel: "4–12 kHz", minHz: 4000, maxHz: 12000 },
  ];

  // Use a single 32768-point FFT snapshot for wide-band energy up to 12 kHz
  const wideN = Math.min(32768, 1 << Math.floor(Math.log2(Math.max(1024, left.length))));
  const halfW = wideN >> 1;
  const reL = new Float64Array(wideN);
  const imL = new Float64Array(wideN);
  const reR = new Float64Array(wideN);
  const imR = new Float64Array(wideN);
  const startOff = Math.max(0, Math.floor((left.length - wideN) / 2));

  for (let i = 0; i < wideN; i++) {
    const w = 0.5 * (1 - Math.cos((2 * Math.PI * i) / wideN));
    reL[i] = left[startOff + i] * w;
    reR[i] = right[startOff + i] * w;
  }
  fftRadix2(reL, imL, false);
  fftRadix2(reR, imR, false);

  const dfWide = sampleRate / wideN;
  const rawBandPowers: { leftLin: number; rightLin: number }[] = bandDefs.map(() => ({ leftLin: 0, rightLin: 0 }));
  let totalLin = 1e-18;

  for (let k = 1; k <= halfW; k++) {
    const f = k * dfWide;
    const pL = (reL[k] * reL[k] + imL[k] * imL[k]) / (wideN * wideN);
    const pR = (reR[k] * reR[k] + imR[k] * imR[k]) / (wideN * wideN);
    for (let b = 0; b < bandDefs.length; b++) {
      if (f >= bandDefs[b].minHz && f < bandDefs[b].maxHz) {
        rawBandPowers[b].leftLin += pL;
        rawBandPowers[b].rightLin += pR;
        totalLin += pL;
        break;
      }
    }
  }

  const bands: FrequencyBandMetric[] = bandDefs.map((bd, idx) => ({
    ...bd,
    leftDb: Number((10 * Math.log10(rawBandPowers[idx].leftLin + 1e-12)).toFixed(1)),
    rightDb: Number((10 * Math.log10(rawBandPowers[idx].rightLin + 1e-12)).toFixed(1)),
    energySharePct: Number(((rawBandPowers[idx].leftLin / totalLin) * 100).toFixed(1)),
  }));

  // 2. Fundamental F0 & Harmonics (2F0..5F0)
  // Pick the lowest strong peak within 14 dB of the strongest peak as F0
  const maxPeakDb = welch.peaksLeft[0]?.powerDb ?? -60;
  const strongLowPeaks = welch.peaksLeft
    .filter((p) => p.powerDb >= maxPeakDb - 14 && p.frequency >= 50 && p.frequency <= 600)
    .sort((a, b) => a.frequency - b.frequency);
  const f0LeftHz = strongLowPeaks[0]?.frequency ?? welch.peaksLeft[0]?.frequency ?? 174;
  const matchedR0 = welch.candidates.find((c) => Math.abs(c.leftFrequency - f0LeftHz) < 2)?.rightFrequency ?? f0LeftHz;
  const beatEst = matchedR0 - f0LeftHz;

  const sampleNearestDb = (freqs: number[], dbs: number[], targetHz: number): number => {
    if (freqs.length === 0) return -90;
    let bestIdx = 0;
    let bestDiff = Infinity;
    for (let i = 0; i < freqs.length; i++) {
      const d = Math.abs(freqs[i] - targetHz);
      if (d < bestDiff) {
        bestDiff = d;
        bestIdx = i;
      }
    }
    // Check small ±2 bin neighborhood for exact peak top
    let maxVal = dbs[bestIdx];
    for (let j = Math.max(0, bestIdx - 2); j <= Math.min(dbs.length - 1, bestIdx + 2); j++) {
      if (dbs[j] > maxVal) maxVal = dbs[j];
    }
    return Number(maxVal.toFixed(1));
  };

  const harmonics: HarmonicComponent[] = [1, 2, 3, 4, 5].map((order) => {
    const lHz = Number((f0LeftHz * order).toFixed(2));
    const rHz = Number((lHz + beatEst).toFixed(2));
    return {
      order,
      label: order === 1 ? "F0 (Cơ bản)" : `${order}·F0 (Hài âm bậc ${order})`,
      leftHz: lHz,
      rightHz: rHz,
      shiftHz: Number(Math.abs(rHz - lHz).toFixed(2)),
      leftDb: sampleNearestDb(welch.frequencies, welch.leftDb, lHz),
      rightDb: sampleNearestDb(welch.frequencies, welch.rightDb, rHz),
    };
  });

  const h2Diff = harmonics[1] ? harmonics[0].leftDb - harmonics[1].leftDb : 0;
  const timbreSummary =
    h2Diff > 12
      ? "Âm sắc ấm, thuần mượt (năng lượng tập trung chủ yếu ở F0, ít hài âm cao gây chói)."
      : "Âm sắc giàu họa âm (hài âm bậc 2–3 rõ, tạo chiều sâu nhạc cụ và cảm giác không gian).";

  // 3. STFT Spectrogram Matrix (Time x Frequency x dB)
  const stftSize = 4096;
  const maxFrames = 64;
  const hop = Math.max(stftSize >> 2, Math.floor((left.length - stftSize) / maxFrames));
  const dfStft = sampleRate / stftSize;
  const maxBin = Math.min(stftSize >> 1, Math.ceil(2000 / dfStft));
  const win = new Float64Array(stftSize);
  for (let i = 0; i < stftSize; i++) {
    win[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / stftSize));
  }

  const freqsHz: number[] = [];
  for (let k = 1; k <= maxBin; k++) freqsHz.push(Number((k * dfStft).toFixed(1)));

  const timesSec: number[] = [];
  const leftDbFrames: number[][] = [];
  const rightDbFrames: number[][] = [];
  const sRe = new Float64Array(stftSize);
  const sIm = new Float64Array(stftSize);

  for (let start = 0; start + stftSize <= left.length && timesSec.length < maxFrames; start += hop) {
    timesSec.push(Number((start / sampleRate).toFixed(2)));

    // Left frame
    for (let i = 0; i < stftSize; i++) {
      sRe[i] = left[start + i] * win[i];
      sIm[i] = 0;
    }
    fftRadix2(sRe, sIm, false);
    const lRow: number[] = [];
    for (let k = 1; k <= maxBin; k++) {
      const mag = (sRe[k] * sRe[k] + sIm[k] * sIm[k]) / (stftSize * stftSize);
      lRow.push(10 * Math.log10(mag + 1e-12));
    }
    leftDbFrames.push(lRow);

    // Right frame
    for (let i = 0; i < stftSize; i++) {
      sRe[i] = right[start + i] * win[i];
      sIm[i] = 0;
    }
    fftRadix2(sRe, sIm, false);
    const rRow: number[] = [];
    for (let k = 1; k <= maxBin; k++) {
      const mag = (sRe[k] * sRe[k] + sIm[k] * sIm[k]) / (stftSize * stftSize);
      rRow.push(10 * Math.log10(mag + 1e-12));
    }
    rightDbFrames.push(rRow);
  }

  return {
    welch,
    bands,
    leftRmsDb: lStats.rmsDb,
    rightRmsDb: rStats.rmsDb,
    leftPeakDb: lStats.peakDb,
    rightPeakDb: rStats.peakDb,
    harmonicsReport: {
      f0LeftHz,
      f0RightHz: Number(matchedR0.toFixed(2)),
      timbreSummary,
      harmonics,
    },
    spectrogram: {
      timesSec,
      freqsHz,
      leftDbFrames,
      rightDbFrames,
      minDb: -95,
      maxDb: -10,
    },
  };
}
