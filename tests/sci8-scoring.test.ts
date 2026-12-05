import test from "node:test";
import assert from "node:assert/strict";
import { SCI8_ITEMS } from "../src/features/assessments/sci8/items";
import { scoreSci8 } from "../src/features/assessments/sci8/scoring";

const allFavourable = Object.fromEntries(SCI8_ITEMS.map((item) => [item.id, 4]));

test("SCI-8 returns the original raw-score direction without screening interpretation", () => {
  const result = scoreSci8(allFavourable);
  assert.equal(result.isComplete, true);
  assert.equal(result.rawScore, 32);
  assert.equal(result.maximumRawScore, 32);
  assert.equal(result.direction, "higher_is_more_favourable");
  assert.match(result.note, /chưa được kiểm định/);
  assert.match(result.note, /không áp dụng ngưỡng sàng lọc/);
  assert.match(result.note, /chưa được kiểm định/);
});

test("SCI-8 does not impute partial responses", () => {
  const partial = { ...allFavourable };
  delete partial[SCI8_ITEMS[7].id];
  const result = scoreSci8(partial);
  assert.equal(result.isComplete, false);
  assert.equal(result.rawScore, null);
  assert.equal(result.answeredItems, 7);
});

test("SCI-8 rejects unknown items and invalid response values", () => {
  assert.throws(() => scoreSci8({ ...allFavourable, unknown: 2 }), /Unknown SCI-8 item/);
  assert.throws(() => scoreSci8({ ...allFavourable, [SCI8_ITEMS[0].id]: 5 }), /expected integer 0..4/);
});


test("SCI-8 item 8 preserves the documented duration response intervals", () => {
  const item8 = SCI8_ITEMS.find((item) => item.id === "sci8_08_duration_of_problem");
  assert.ok(item8);
  assert.deepEqual(item8.options.map((option) => option.label), [
    "Không có vấn đề / dưới 1 tháng",
    "1–2 tháng",
    "3–6 tháng",
    "7–12 tháng",
    "Trên 1 năm",
  ]);
  assert.deepEqual(item8.options.map((option) => option.value), [4, 3, 2, 1, 0]);
});
