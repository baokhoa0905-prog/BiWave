import test from "node:test";
import assert from "node:assert/strict";
import { BMSEP_ITEMS } from "../src/features/assessments/monthly-profile/items";
import { scoreBmsep } from "../src/features/assessments/monthly-profile/scoring";

const complete = Object.fromEntries(BMSEP_ITEMS.map((item, index) => [item.id, index % 5]));

test("BMSEP reports complete raw domain and descriptive totals without cut-offs", () => {
  const result = scoreBmsep(complete);
  assert.equal(result.isComplete, true);
  assert.equal(result.answeredItems, 12);
  assert.equal(result.totalRawScore, 21);
  assert.equal(result.maximumTotalRawScore, 48);
  assert.equal(result.domains.length, 3);
  assert.ok(result.interpretation.includes("chưa được kiểm định"));
});

test("BMSEP does not impute missing responses or report an incomplete domain score", () => {
  const responses: Record<string, number | undefined> = { ...complete };
  responses[BMSEP_ITEMS[0].id] = undefined;
  const result = scoreBmsep(responses);
  assert.equal(result.isComplete, false);
  assert.equal(result.totalRawScore, null);
  assert.equal(result.domains[0].rawScore, null);
});

test("BMSEP rejects response values outside the five-category ordinal response", () => {
  assert.throws(
    () => scoreBmsep({ [BMSEP_ITEMS[0].id]: 5 }),
    /expected integer 0\.\.4/,
  );
});

test("BMSEP rejects unknown item identifiers to prevent silent schema drift", () => {
  assert.throws(() => scoreBmsep({ not_a_bmsep_item: 2 }), /Unknown BMSEP item/);
});
