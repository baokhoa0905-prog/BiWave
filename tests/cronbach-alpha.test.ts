import test from "node:test";
import assert from "node:assert/strict";
import { calculateCronbachAlpha } from "../src/features/assessments/research/cronbach-alpha";

test("calculates alpha for a perfectly aligned three-item example", () => {
  const rows = [
    { a: 0, b: 1, c: 0 },
    { a: 1, b: 2, c: 1 },
    { a: 2, b: 3, c: 2 },
    { a: 3, b: 4, c: 3 },
  ];
  const result = calculateCronbachAlpha(rows, ["a", "b", "c"]);
  assert.equal(result.nCompleteCases, 4);
  assert.equal(result.excludedIncompleteCases, 0);
  assert.ok(Math.abs((result.alpha ?? 0) - 1) < 1e-10);
});

test("uses listwise complete cases and reports the excluded count", () => {
  const rows = [
    { a: 0, b: 1 },
    { a: 1, b: 2 },
    { a: 2, b: undefined },
    { a: 3, b: 4 },
  ];
  const result = calculateCronbachAlpha(rows, ["a", "b"]);
  assert.equal(result.nCompleteCases, 3);
  assert.equal(result.excludedIncompleteCases, 1);
});

test("returns null when total score variance is zero", () => {
  const rows = [{ a: 2, b: 2 }, { a: 2, b: 2 }, { a: 2, b: 2 }];
  const result = calculateCronbachAlpha(rows, ["a", "b"]);
  assert.equal(result.alpha, null);
});

test("rejects duplicate item IDs and out-of-range ordinal values", () => {
  assert.throws(() => calculateCronbachAlpha([{ a: 1 }], ["a", "a"]), /unique/);
  assert.throws(() => calculateCronbachAlpha([{ a: 5, b: 1 }], ["a", "b"]), /integer within 0..4/);
});


test("Cronbach alpha rejects malformed non-missing responses instead of treating them as missing", () => {
  assert.throws(
    () => calculateCronbachAlpha([{ a: 1, b: 2 }, { a: 5, b: 2 }], ["a", "b"]),
    /integer within 0..4/,
  );
});
