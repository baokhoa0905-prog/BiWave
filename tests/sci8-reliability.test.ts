import test from "node:test";
import assert from "node:assert/strict";
import { SCI8_ITEMS } from "../src/features/assessments/sci8/items";
import { calculateSci8Reliability } from "../src/features/assessments/research/sci8-reliability";

test("SCI-8 reliability helper uses the eight item columns and reports caveats", () => {
  const rows = Array.from({ length: 6 }, (_, rowIndex) =>
    Object.fromEntries(SCI8_ITEMS.map((item, itemIndex) => [
      item.id,
      (rowIndex + itemIndex) % 5,
    ])),
  );
  const result = calculateSci8Reliability(rows);
  assert.equal(result.nItems, 8);
  assert.equal(result.nCompleteCases, 6);
  assert.match(result.note, /working translation/);
});
