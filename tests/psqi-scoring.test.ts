import assert from "node:assert/strict";
import test from "node:test";
import { scorePsqi } from "../src/features/assessments/psqi/scoring";

test("PSQI computes exact 7 components and good sleep quality (<= 5) across midnight", () => {
  const result = scorePsqi({
    q1_bedTime: "23:00",
    q2_latencyMinutes: 15, // score 0
    q3_wakeTime: "07:00", // TIB = 8.0h
    q4_sleepHours: 7.5, // >7 -> C3 = 0; HSE = 93.8% -> C4 = 0
    q5a: 0, // C2 sum = 0 -> C2 = 0
    q5b: 1,
    q5c: 0,
    q5d: 0,
    q5e: 0,
    q5f: 0,
    q5g: 0,
    q5h: 0,
    q5i: 0,
    q5j: 0, // C5 sum = 1 -> C5 = 1
    q6_quality: 0, // C1 = 0
    q7_medication: 0, // C6 = 0
    q8_stayAwake: 0,
    q9_enthusiasm: 1, // C7 sum = 1 -> C7 = 1
  });

  assert.equal(result.isComplete, true);
  assert.equal(result.timeInBedHours, 8);
  assert.equal(result.habitualSleepEfficiencyPercent, 93.8);
  assert.equal(result.globalScore, 2);
  assert.equal(result.clinicalRiskLevel, "low");
});

test("PSQI detects poor sleep quality (> 5) and accurate boundary thresholds", () => {
  const result = scorePsqi({
    q1_bedTime: "00:30",
    q2_latencyMinutes: 45, // score 2
    q3_wakeTime: "07:30", // TIB = 7.0h
    q4_sleepHours: 5.0, // >=5 & <6 -> C3 = 2; HSE = 71.4% -> C4 = 2
    q5a: 3, // C2 sum = 5 -> C2 = 3
    q5b: 3,
    q5c: 2,
    q5d: 1,
    q5e: 2,
    q5f: 0,
    q5g: 1,
    q5h: 1,
    q5i: 1,
    q5j: 0, // C5 sum = 11 -> C5 = 2
    q6_quality: 2, // C1 = 2
    q7_medication: 1, // C6 = 1
    q8_stayAwake: 2,
    q9_enthusiasm: 2, // C7 sum = 4 -> C7 = 2
  });

  assert.equal(result.isComplete, true);
  assert.equal(result.timeInBedHours, 7);
  assert.equal(result.habitualSleepEfficiencyPercent, 71.4);
  const compMap = Object.fromEntries(result.components.map((c) => [c.id, c.score]));
  assert.deepEqual(compMap, { C1: 2, C2: 3, C3: 2, C4: 2, C5: 2, C6: 1, C7: 2 });
  assert.equal(result.globalScore, 14);
  assert.equal(result.clinicalRiskLevel, "high");
});

test("PSQI flags sleepExceedsTibWarning when Q4 > TIB and handles incomplete form", () => {
  const incomplete = scorePsqi({ q1_bedTime: "23:00", q3_wakeTime: "06:00", q4_sleepHours: 8 });
  assert.equal(incomplete.isComplete, false);
  assert.equal(incomplete.sleepExceedsTibWarning, true);
  assert.equal(incomplete.habitualSleepEfficiencyPercent, 100);
  assert.equal(incomplete.globalScore, null);
});
