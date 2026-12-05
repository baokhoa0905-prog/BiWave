import test from "node:test";
import assert from "node:assert/strict";
import { calculateCorrectedItemRestCorrelations, summarizeOrdinalItems } from "../src/features/assessments/research/item-analysis";

test("summarizes ordinal item category distributions and missingness", () => {
  const summary = summarizeOrdinalItems(
    [{ a: 0, b: 1 }, { a: 2, b: null }, { a: 4, b: 3 }],
    ["a", "b"],
  );
  assert.equal(summary[0].nAnswered, 3);
  assert.equal(summary[0].categoryCounts[4], 1);
  assert.equal(summary[1].nMissing, 1);
  assert.equal(summary[1].categoryCounts[2], 0);
});

test("supports non-zero ordinal minima such as a 1-to-5 response set", () => {
  const summary = summarizeOrdinalItems(
    [{ a: 1, b: 5 }, { a: 2, b: 4 }, { a: 3, b: 3 }],
    ["a", "b"],
    { minValue: 1, maxValue: 5 },
  );
  assert.equal(summary[0].categoryCounts[1], 1);
  assert.equal(summary[0].categoryCounts[0], undefined);
});

test("calculates corrected item-rest correlations on complete cases", () => {
  const rows = [
    { a: 0, b: 0, c: 0 },
    { a: 1, b: 1, c: 1 },
    { a: 2, b: 2, c: 2 },
    { a: 3, b: 3, c: 3 },
  ];
  const result = calculateCorrectedItemRestCorrelations(rows, ["a", "b", "c"]);
  assert.equal(result.length, 3);
  assert.ok(result.every((item) => Math.abs((item.correlation ?? 0) - 1) < 1e-10));
});

test("rejects invalid item IDs and out-of-range observed values", () => {
  assert.throws(() => summarizeOrdinalItems([{ a: 1 }], ["a"]), /at least two/);
  assert.throws(() => summarizeOrdinalItems([{ a: 5, b: 2 }], ["a", "b"]), /integer within 0\.\.4/);
});
