import assert from "node:assert/strict";
import test from "node:test";

import { imposterCount, pickStarter } from "./rules";

test("auto deals 1, 2 or 3 imposters as the table grows", () => {
  assert.deepEqual([3, 5, 6, 8, 9, 12].map((players) => imposterCount("auto", players)), [1, 1, 2, 2, 3, 3]);
});

test("a host's pick never makes imposters more than half the table", () => {
  assert.equal(imposterCount(3, 3), 1);
  assert.equal(imposterCount(3, 4), 2);
  assert.equal(imposterCount(3, 6), 3);
});

test("an imposter rarely speaks first, but it can happen", () => {
  let first = 0;
  for (let game = 0; game < 8000; game += 1) if (pickStarter(() => Math.floor(Math.random() * 4), (seat) => seat === 0) === 0) first += 1;
  assert.ok(first > 0 && first < 8000 * 0.1, String(first)); // About 1 in 16 instead of 1 in 4.
});
