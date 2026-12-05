import assert from "node:assert/strict";
import test from "node:test";
import { scoreIsi } from "../src/features/assessments/clinical-scales/isi";
import { scoreEss } from "../src/features/assessments/clinical-scales/ess";
import { scoreStopBang } from "../src/features/assessments/clinical-scales/stop-bang";
import { scorePhq4 } from "../src/features/assessments/clinical-scales/phq4";
import { scoreRmeq } from "../src/features/assessments/clinical-scales/rmeq";
import { scoreKss } from "../src/features/assessments/clinical-scales/kss";
import { scoreDbas16 } from "../src/features/assessments/clinical-scales/dbas16";
import { scoreIrlssg } from "../src/features/assessments/clinical-scales/irlssg";
import { evaluateSleepScheduleEducation } from "../src/features/cbti/sleep-restriction-engine";
import { buildSoundPrescription, frequencyToMusicalNote } from "../src/features/sound/sound-engine";
import { analyzeStereoBinauralSpectrum, applyBinauralFrequencyShift, classifyBrainwaveBand, computeFullAcousticAnalysis, generateMonoSoundscape } from "../src/features/sound/dsp-hilbert";
import { scoreNeutralReframe, selectMatchedNegativeThoughts } from "../src/features/cbti/cognitive-reframing";
import { evaluateSleepInertia, summarizePvtSession } from "../src/features/lab/vigilance-engine";
import { buildCaffeineNapPlan, computeAdaptiveEmaSol, simulateCaffeinePharmacokinetics } from "../src/features/lab/caffeine-pk";
import { calculateResonanceBreathing, rankProtocolsMcdm } from "../src/features/lab/mcdm-protocols";
import { assignResearchCohortArm, computePearsonCorrelation } from "../src/features/lab/research-stats";

test("ISI scores moderate clinical insomnia (15-21) correctly", () => {
  const res = scoreIsi({ isi1: 3, isi2: 2, isi3: 2, isi4: 3, isi5: 2, isi6: 3, isi7: 2 });
  assert.equal(res.isComplete, true);
  assert.equal(res.totalScore, 17);
  assert.equal(res.clinicalRiskLevel, "high");
});

test("ESS detects excessive daytime sleepiness (>10) and traffic safety alert", () => {
  const res = scoreEss({ ess1: 2, ess2: 2, ess3: 2, ess4: 1, ess5: 2, ess6: 0, ess7: 2, ess8: 2 });
  assert.equal(res.isComplete, true);
  assert.equal(res.totalScore, 13);
  assert.equal(res.clinicalRiskLevel, "high");
  assert.equal(res.trafficSafetyAlert, true);
});

test("STOP-Bang 2-step rule classifies STOP>=2 + Male as High Risk even with total=3", () => {
  const res = scoreStopBang({ S: true, T: true, O: false, P: false, B: false, A: false, N: false, G: true });
  assert.equal(res.isComplete, true);
  assert.equal(res.totalScore, 3);
  assert.equal(res.riskTier, "high");
  assert.equal(res.twoStepHighRiskTriggered, true);
});

test("PHQ-4 separates GAD-2 and PHQ-2 positive screens (>=3)", () => {
  const res = scorePhq4({ phq4_1: 2, phq4_2: 2, phq4_3: 1, phq4_4: 0 });
  assert.equal(res.totalScore, 5);
  assert.equal(res.gad2Score, 4);
  assert.equal(res.phq2Score, 1);
  assert.equal(res.anxietyPositiveScreen, true);
  assert.equal(res.depressionPositiveScreen, false);
});

test("rMEQ computes non-uniform chronotype weights (4-25)", () => {
  const evening = scoreRmeq({ rmeq1: 1, rmeq2: 1, rmeq3: 1, rmeq4: 1, rmeq5: 0 });
  assert.equal(evening.totalScore, 4);
  const morning = scoreRmeq({ rmeq1: 5, rmeq2: 4, rmeq3: 5, rmeq4: 5, rmeq5: 6 });
  assert.equal(morning.totalScore, 25);
});

test("KSS flags physiological high sleepiness at >=7", () => {
  assert.equal(scoreKss(3).clinicalRiskLevel, "low");
  assert.equal(scoreKss(7).clinicalRiskLevel, "high");
  assert.equal(scoreKss(9).clinicalRiskLevel, "severe");
});

test("DBAS-16 computes exact 4 Morin et al. (2007) subscale means and elevated threshold (>3.8)", () => {
  const res = scoreDbas16({
    dbas1: 8, dbas2: 6, // expectations = 7.0
    dbas3: 6, dbas4: 6, dbas8: 6, dbas10: 6, dbas11: 6, dbas14: 6, // worry = 6.0
    dbas5: 5, dbas7: 5, dbas9: 5, dbas12: 5, dbas16: 5, // consequences = 5.0
    dbas6: 2, dbas13: 2, dbas15: 2, // medication = 2.0
  });
  assert.equal(res.isComplete, true);
  assert.equal(res.meanScore, 5.06);
  assert.equal(res.clinicalRiskLevel, "moderate");
  const map = Object.fromEntries(res.subscales.map((s) => [s.id, s.meanScore]));
  assert.deepEqual(map, { consequences: 5, worry_helplessness: 6, expectations: 7, medication: 2 });
});

test("IRLSSG flags clinical safety gatekeeper when 4/4 core criteria are met", () => {
  const high = scoreIrlssg({ c1_urge: true, c2_rest: true, c3_relief: true, c4_circadian: true, c5_mimic_absent: true });
  assert.equal(high.allFiveMet, true);
  assert.equal(high.referralFlag, true);
  assert.equal(high.clinicalRiskLevel, "high");

  const low = scoreIrlssg({ c1_urge: false, c2_rest: false, c3_relief: false, c4_circadian: false, c5_mimic_absent: true });
  assert.equal(low.referralFlag, false);
  assert.equal(low.clinicalRiskLevel, "low");
});

test("Sleep Schedule Education enforces safety lock (autoPrescriptionDisabled = true)", () => {
  const res = evaluateSleepScheduleEducation([]);
  assert.equal(res.autoPrescriptionDisabled, true);
  assert.equal(res.clinicianReviewedProtocolRequired, true);
  assert.equal(res.titrationCategory, "insufficient_data");
});

test("Sound Engine maps 440Hz to A4 and computes valid left/right binaural carrier frequencies", () => {
  assert.equal(frequencyToMusicalNote(440), "A4 (0 cents)");
  const rx = buildSoundPrescription({
    age: 22,
    gender: "male",
    heightCm: 172,
    weightKg: 64,
    goal: "sleep_onset",
    preference: "rain",
    sensitivityToHighPitch: false,
  });
  assert.equal(rx.targetBand, "Theta");
  assert.equal(rx.recommendedBeatHz, 5);
  assert.equal(Number((rx.rightEarHz - rx.leftEarHz).toFixed(2)), 5);
});

test("Hilbert SSB frequency shifter shifts all spectral peaks by exact Δf Hz", () => {
  const sr = 22050;
  const mono = generateMonoSoundscape("ambient", 174, 4, sr, 0.05);
  const { left, right } = applyBinauralFrequencyShift(mono, sr, 6.0, "right_up");
  const spec = analyzeStereoBinauralSpectrum(left, right, sr, 40, 800);
  assert.ok(spec.candidates.length > 0, "Should detect binaural candidates");
  assert.ok(Math.abs(spec.candidates[0].beatFrequency - 6.0) < 0.35, `Expected ~6.0 Hz beat, got ${spec.candidates[0].beatFrequency}`);
  assert.equal(classifyBrainwaveBand(2.5), "Delta");
  assert.equal(classifyBrainwaveBand(6.0), "Theta");
  assert.equal(classifyBrainwaveBand(10.0), "Alpha");
  assert.equal(classifyBrainwaveBand(18.0), "Beta");
  assert.equal(classifyBrainwaveBand(36.0), "Gamma");
});

test("CBT Neutrality Scorer rewards balanced phrasing and flags catastrophic traps", () => {
  const matched = selectMatchedNegativeThoughts(["clock_pressure", "racing_mind"]);
  assert.ok(matched.length >= 6);
  const trapped = scoreNeutralReframe("Ngày mai tôi chắc chắn thất bại và sức khỏe sẽ sụp đổ hoàn toàn!");
  assert.equal(trapped.verdict, "still_trapped");
  assert.ok(trapped.score < 50);

  const balanced = scoreNeutralReframe("Đêm nay tôi có thể ngủ ít hơn một chút nhưng ngày mai vẫn xoay xở được và nghỉ ngơi bù tự nhiên.");
  assert.equal(balanced.verdict, "escaped");
  assert.ok(balanced.score >= 75);
});

test("Full Acoustic Analysis computes Bass/Mid/Treble bands, F0/Harmonics, and STFT Spectrogram", () => {
  const sr = 22050;
  const mono = generateMonoSoundscape("ambient", 174, 3, sr, 0.08);
  const { left, right } = applyBinauralFrequencyShift(mono, sr, 5.0, "right_up");
  const full = computeFullAcousticAnalysis(left, right, sr);
  assert.equal(full.bands.length, 6);
  assert.equal(full.harmonicsReport.harmonics.length, 5);
  assert.ok(full.spectrogram.leftDbFrames.length > 0);
});

test("PVT-B counts lapses (>500ms) and flags subjective-objective mismatch", () => {
  const res = summarizePvtSession([
    { trialIndex: 1, isiMs: 3000, rtMs: 280, isLapse: false, isFalseStart: false },
    { trialIndex: 2, isiMs: 4000, rtMs: 560, isLapse: true, isFalseStart: false },
    { trialIndex: 3, isiMs: 3500, rtMs: 620, isLapse: true, isFalseStart: false },
    { trialIndex: 4, isiMs: 5000, rtMs: 540, isLapse: true, isFalseStart: false },
  ], 7.5);
  assert.equal(res.lapsesCount, 3);
  assert.equal(res.vigilanceTier, "high_sleep_pressure");
  assert.ok(evaluateSleepInertia(10, 9, 9500).inertiaIndex < 30);
});

test("Caffeine PK models exponential decay, smoking CYP1A2 induction, and EMA Caffeine Nap", () => {
  const base = simulateCaffeinePharmacokinetics(
    { weightKg: 60, age: 18, gender: "male", isSmoker: false, bedtimeHour: 23, sensitivity: "normal" },
    [{ id: "1", name: "Phin", mg: 130, hourOfDay: 18 }]
  );
  assert.equal(base.exceedsBedtimeThreshold, true);
  const emaSol = computeAdaptiveEmaSol([20, 15, 10], 12, 0.3);
  assert.ok(emaSol >= 10 && emaSol <= 20);
  const nap = buildCaffeineNapPlan({ weightKg: 60, age: 18, gender: "male", isSmoker: false, bedtimeHour: 23, sensitivity: "normal" }, "mild", 13.0, emaSol);
  assert.equal(nap.safeToUseNow, true);
});

test("MCDM ranks 20 protocols by dot product and blocks contraindications", () => {
  const ranked = rankProtocolsMcdm({ SOL: 1, WASO: 0, Anxiety: 0, Daytime_Fatigue: 10 }, ["after_15pm"]);
  const caffNap = ranked.find((r) => r.protocol.id === "caffeine_nap");
  assert.ok(caffNap && caffNap.blockedReason !== null);
  const rb = calculateResonanceBreathing(170, "male");
  assert.ok(rb.breathsPerMin >= 4.5 && rb.breathsPerMin <= 6.5);
});

test("Research stats computes Pearson r and deterministic A/B cohort arm", () => {
  const corr = computePearsonCorrelation([10, 20, 40, 60], [95, 88, 76, 65], ["d1", "d2", "d3", "d4"]);
  assert.ok(corr.r < -0.95);
  assert.equal(assignResearchCohortArm("HS01"), assignResearchCohortArm("HS01"));
});
