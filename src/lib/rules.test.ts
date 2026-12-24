import assert from "node:assert/strict";
import test from "node:test";

import { imposterCount } from "./rules";

test("auto deals 1, 2 or 3 imposters as the table grows", () => {
  assert.deepEqual([3, 5, 6, 8, 9, 12].map((players) => imposterCount("auto", players)), [1, 1, 2, 2, 3, 3]);
});

test("a host's pick never makes imposters more than half the table", () => {
  assert.equal(imposterCount(3, 3), 1);
  assert.equal(imposterCount(3, 4), 2);
  assert.equal(imposterCount(3, 6), 3);
});
