import assert from "node:assert/strict";
import test from "node:test";

import { getHint } from "./content";

const bathroom = ["towel", "soap", "shower", "mirror", "toothbrush"];

test("a toothbrush hint is another bathroom item", () => {
  for (const strength of ["strong", "balanced", "indirect"] as const) {
    const hint = getHint({ word: "clean toothbrush", style: "classic", strength });
    assert.ok(bathroom.includes(hint), hint);
    assert.notEqual(hint, "toothbrush");
    assert.equal(hint.includes(" "), false);
  }
});

test("personalities use different rungs and strength does not wrap easier", () => {
  assert.equal(getHint({ word: "clean toothbrush", style: "classic", strength: "strong" }), "towel");
  assert.equal(getHint({ word: "clean toothbrush", style: "classic", strength: "balanced" }), "mirror");
  assert.equal(getHint({ word: "clean toothbrush", style: "classic", strength: "indirect" }), "soap");
  assert.equal(getHint({ word: "clean toothbrush", style: "detective", strength: "balanced" }), "soap");
  assert.equal(getHint({ word: "clean toothbrush", style: "detective", strength: "indirect" }), "shower");
  assert.equal(getHint({ word: "clean toothbrush", style: "sensory", strength: "strong" }), "towel");
  assert.equal(getHint({ word: "clean toothbrush", style: "sensory", strength: "indirect" }), "fresh");
  assert.equal(getHint({ word: "clean toothbrush", style: "storyteller", strength: "indirect" }), "morning");
  assert.equal(getHint({ word: "clean toothbrush", style: "chaotic", strength: "strong" }), "soap");
  assert.equal(getHint({ word: "clean toothbrush", style: "chaotic", strength: "indirect" }), "splash");
  assert.equal(getHint({ word: "clean toothbrush", style: "cryptic", strength: "indirect" }), "reflection");
  for (const style of ["classic", "detective", "sensory", "storyteller", "chaotic", "cryptic"] as const) {
    assert.notEqual(
      getHint({ word: "clean toothbrush", style, strength: "strong" }),
      getHint({ word: "clean toothbrush", style, strength: "indirect" }),
    );
  }
});

test("hints stay inside the secret's category for every style", () => {
  const styles = ["classic", "detective", "sensory", "storyteller", "chaotic", "cryptic"] as const;
  const allowed = new Set([...bathroom, "wash", "droplet", "fresh", "morning", "splash", "reflection"]);
  for (const style of styles) {
    for (const strength of ["strong", "balanced", "indirect"] as const) {
      const hint = getHint({ word: "blue toothbrush", style, strength });
      assert.ok(allowed.has(hint), `${style}/${strength}:${hint}`);
      assert.notEqual(hint, "toothbrush");
    }
  }
});
