import test from "node:test";
import assert from "node:assert/strict";
import { BMSEP_ITEMS } from "../src/features/assessments/monthly-profile/items";
import { calculateBmsepDomainReliability } from "../src/features/assessments/research/bmsep-reliability";

test("BMSEP reliability helper analyzes the three domains separately", () => {
  const rows = Array.from({ length: 5 }, (_, rowIndex) =>
    Object.fromEntries(BMSEP_ITEMS.map((item, itemIndex) => [
      item.id,
      Math.min(4, Math.max(0, rowIndex + (itemIndex % 2))),
    ])),
  );
  const result = calculateBmsepDomainReliability(rows);
  assert.equal(result.sleep_initiation_continuity.nItems, 4);
  assert.equal(result.perceived_restoration.nItems, 4);
  assert.equal(result.daytime_function.nItems, 4);
  assert.equal(result.sleep_initiation_continuity.nCompleteCases, 5);
});
