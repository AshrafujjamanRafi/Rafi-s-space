import { test } from "node:test";
import assert from "node:assert/strict";
import { pct, saturday, progress, sum, shift } from "./src/model.ts";
test("Saturday boundary", () => {
  assert.equal(saturday("2026-12-25"), "2026-12-19");
  assert.equal(saturday("2026-12-26"), "2026-12-26");
});
test("FDE lessons", () =>
  assert.equal(pct(Array(20).fill({ done: true }), 50), 40));
test("BDT precision", () =>
  assert.equal(
    sum([0.1, 0.2].map((amount) => ({ kind: "expense", amount }))),
    0.3,
  ));
test("milestones", () =>
  assert.equal(
    progress(
      [
        { goal: "a", done: true },
        { goal: "a", done: false },
        { goal: "b", done: false },
      ],
      { id: "a" },
    ),
    50,
  ));
test("year boundary", () =>
  assert.equal(shift("2026-12-01", 0, 1), "2027-01-01"));
