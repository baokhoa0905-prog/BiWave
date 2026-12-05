import test from "node:test";
import assert from "node:assert/strict";
import { calculateSleepMetrics, formatDuration } from "../src/core/sleep-calculations";

const sample = {
  bedTime: "22:50",
  attemptTime: "23:00",
  sleepOnsetTime: "23:30",
  awakeningsMinutes: 20,
  finalAwakeningTime: "06:30",
  outOfBedTime: "06:45",
};

test("calculates a sleep interval crossing midnight", () => {
  const result = calculateSleepMetrics(sample);
  assert.equal(result.tibMinutes, 475);
  assert.equal(result.solMinutes, 30);
  assert.equal(result.wasoMinutes, 20);
  assert.equal(result.terminalWakeMinutes, 15);
  assert.equal(result.tstMinutes, 400);
  assert.equal(Number(result.sleepEfficiency?.toFixed(2)), 84.21);
});

test("supports an interval contained within the same day", () => {
  const result = calculateSleepMetrics({
    bedTime: "12:50", attemptTime: "13:00", sleepOnsetTime: "13:10", awakeningsMinutes: 0,
    finalAwakeningTime: "14:00", outOfBedTime: "14:05",
  });
  assert.equal(result.tibMinutes, 75);
  assert.equal(result.tstMinutes, 50);
});

test("rejects impossible component totals", () => {
  assert.throws(() => calculateSleepMetrics({ ...sample, awakeningsMinutes: 500 }), /exceed/);
});

test("formats minutes clearly", () => {
  assert.equal(formatDuration(425), "7 giờ 5 phút");
  assert.equal(formatDuration(35), "35 phút");
});
