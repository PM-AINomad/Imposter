import assert from "node:assert/strict";
import test from "node:test";

import {
  autoImposterCount,
  clampStrengthStep,
  desiredStrengthFromSignals,
  guessesMatch,
  MAX_PLAYERS,
  MIN_PLAYERS,
  normalizeGuess,
  resolveImposterCount,
  roomHintStrength,
} from "./rules";

test("auto Imposter counts scale 1/2/3 including nine players", () => {
  assert.equal(MIN_PLAYERS, 3);
  assert.equal(MAX_PLAYERS, 12);
  assert.equal(autoImposterCount(3), 1);
  assert.equal(autoImposterCount(5), 1);
  assert.equal(autoImposterCount(6), 2);
  assert.equal(autoImposterCount(8), 2);
  assert.equal(autoImposterCount(9), 3);
  assert.equal(autoImposterCount(12), 3);
  assert.throws(() => autoImposterCount(2), RangeError);
  assert.throws(() => autoImposterCount(13), RangeError);
});

test("four players cannot be dealt three Imposters", () => {
  assert.equal(resolveImposterCount("auto", 4), 1);
  assert.equal(resolveImposterCount(3, 4), 2);
  assert.equal(resolveImposterCount(3, 5), 2);
  assert.equal(resolveImposterCount(3, 6), 3);
  assert.equal(resolveImposterCount("auto", 9), 3);
  assert.ok(resolveImposterCount(3, 4) <= Math.floor(4 / 2));
});

test("one round does not leave balanced", () => {
  assert.equal(desiredStrengthFromSignals([]), "balanced");
  assert.equal(desiredStrengthFromSignals(["caught"]), "balanced");
  assert.equal(desiredStrengthFromSignals(["won"]), "balanced");
  assert.deepEqual(
    roomHintStrength({
      mode: "auto",
      current: "balanced",
      imposterSignals: [["caught"]],
    }),
    { strength: "balanced", adjusted: false },
  );
});

test("two consecutive catches request stronger hints", () => {
  assert.equal(desiredStrengthFromSignals(["caught", "caught"]), "strong");
  assert.deepEqual(
    roomHintStrength({
      mode: "auto",
      current: "balanced",
      imposterSignals: [["caught", "caught"]],
    }),
    { strength: "strong", adjusted: true },
  );
});

test("two consecutive wins request more indirect hints", () => {
  assert.equal(desiredStrengthFromSignals(["won", "won"]), "indirect");
  assert.deepEqual(
    roomHintStrength({
      mode: "auto",
      current: "balanced",
      imposterSignals: [["won", "won"]],
    }),
    { strength: "indirect", adjusted: true },
  );
});

test("a three-round 2/3 trend adapts without needing a streak", () => {
  assert.equal(
    desiredStrengthFromSignals(["caught", "won", "caught"]),
    "strong",
  );
  assert.equal(desiredStrengthFromSignals(["won", "caught", "won"]), "indirect");
});

test("Auto uses the median desired band of a mixed Imposter team", () => {
  assert.deepEqual(
    roomHintStrength({
      mode: "auto",
      current: "balanced",
      imposterSignals: [["caught", "caught"], ["won", "won"], []],
    }),
    { strength: "balanced", adjusted: false },
  );
});

test("a short history keeps the current strength for returning players", () => {
  assert.deepEqual(
    roomHintStrength({
      mode: "auto",
      current: "strong",
      imposterSignals: [[], ["caught"]],
    }),
    { strength: "strong", adjusted: false },
  );
});

test("strength moves at most one band and never jumps from strong to indirect", () => {
  assert.equal(clampStrengthStep("strong", "indirect"), "balanced");
  assert.equal(clampStrengthStep("indirect", "strong"), "balanced");
  assert.equal(clampStrengthStep("balanced", "balanced"), "balanced");
  assert.deepEqual(
    roomHintStrength({
      mode: "auto",
      current: "strong",
      imposterSignals: [["won", "won"]],
    }),
    { strength: "balanced", adjusted: true },
  );
  assert.deepEqual(
    roomHintStrength({
      mode: "indirect",
      current: "strong",
      imposterSignals: [["caught", "caught"]],
    }),
    { strength: "indirect", adjusted: false },
  );
});

test("guesses match after NFKC, trim, whitespace collapse, and lowercasing", () => {
  assert.equal(normalizeGuess("  GREEN   APPLE "), "green apple");
  assert.equal(normalizeGuess("Ａpple"), "apple");
  assert.equal(guessesMatch("Green Apple", "  GREEN   APPLE "), true);
  assert.equal(guessesMatch("Green Apple", "red apple"), false);
});
