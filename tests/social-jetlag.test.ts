import test from "node:test";
import assert from "node:assert/strict";
import { calculateRawSocialJetlag } from "../src/core/circadian";
import type { SleepDiaryEntry } from "../src/types";

function entry(id: string, date: string, dayType: "workday" | "freeDay", attemptTime: string, onset: string, final: string, out: string): SleepDiaryEntry {
  return { id, date, dayType, bedTime: attemptTime, attemptTime, sleepOnsetTime: onset, awakeningsMinutes: 0, finalAwakeningTime: final, outOfBedTime: out, napMinutes: 0, caffeineAfterNoon: false, createdAt: "", updatedAt: "" };
}

test("returns null when the diary lacks workday or free-day information", () => {
  const result = calculateRawSocialJetlag([entry("1", "2026-01-01", "workday", "23:00", "23:20", "06:00", "06:10")]);
  assert.equal(result.rawDifferenceMinutes, null);
  assert.equal(result.sufficientData, false);
});

test("computes absolute midpoint difference when each day type is represented", () => {
  const result = calculateRawSocialJetlag([
    entry("1", "2026-01-01", "workday", "22:30", "23:00", "06:00", "06:15"),
    entry("2", "2026-01-02", "workday", "22:40", "23:05", "06:10", "06:20"),
    entry("3", "2026-01-03", "freeDay", "00:30", "00:50", "08:00", "08:15"),
  ]);
  assert.ok(result.rawDifferenceMinutes !== null);
  assert.equal(result.sufficientData, true);
});
