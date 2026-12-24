import assert from "node:assert/strict";
import test from "node:test";

import { guessIsRight, HINT_STYLES, pickFresh, SECRET_WORDS, WORD_PACKS, WORD_PAIRS } from "./content";

const letters = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/gu, "");
const alike = (one: string, other: string) => {
  const [a, b] = [letters(one), letters(other)];
  return a.slice(0, 4) === b.slice(0, 4) || (a.length > 3 && b.includes(a)) || (b.length > 3 && a.includes(b));
};

test("every pack lasts an evening in every game", () => {
  assert.ok(SECRET_WORDS.length >= 450);
  assert.deepEqual([...new Set(WORD_PAIRS.map((pair) => pair.category))], WORD_PACKS);
  for (const pack of WORD_PACKS) {
    assert.ok(SECRET_WORDS.filter((word) => word.category === pack).length >= 20, pack);
    assert.ok(WORD_PAIRS.filter((pair) => pair.category === pack).length >= 12, pack);
  }
});

test("no word or accepted spelling appears twice", () => {
  const owners = new Map<string, string>();
  for (const { word, aliases } of SECRET_WORDS) {
    for (const name of [word, ...aliases]) {
      assert.equal(owners.get(letters(name)), undefined, `${name}: ${word} and ${owners.get(letters(name))}`);
      owners.set(letters(name), word);
    }
  }
});

test("each hint is one word, differs by style, and never contains the answer", () => {
  for (const { word, aliases, hints } of SECRET_WORDS) {
    const all = HINT_STYLES.map((style) => hints[style]);
    assert.equal(new Set(all.map(letters)).size, 3, word);
    for (const hint of all) {
      assert.match(hint, /^[A-Za-z]+$/u, `${word}: ${hint}`);
      for (const name of [word, ...aliases]) assert.ok(!alike(hint, name), `"${hint}" gives away ${word}`);
    }
  }
});

test("undercover pairs are two different words, and no pair appears twice", () => {
  const seen = new Set<string>();
  for (const { words } of WORD_PAIRS) {
    assert.ok(!alike(...(words as [string, string])), words.join("/"));
    const key = [...words].sort().join("/");
    assert.ok(!seen.has(key), key);
    seen.add(key);
  }
});

test("words do not repeat until a pack runs out, and never leave the pack", () => {
  const size = SECRET_WORDS.filter((word) => word.category === "Body").length;
  const played: string[] = [];
  for (let game = 0; game < size * 3; game += 1) {
    const word = pickFresh(SECRET_WORDS, played, ["Body"]);
    assert.equal(word.category, "Body");
    if (game < size) assert.ok(!played.includes(word.id), word.id);
    else assert.notEqual(word.id, played.at(-1));
    played.push(word.id);
  }
});

test("guesses forgive case, plurals, spacing and other names, but not wrong answers", () => {
  for (const [guess, answer] of [
    ["toothpaste ", "Toothpaste"], ["the loo", "Toilet"], ["icecream", "Ice cream"], ["pizzas", "Pizza"],
    ["strawberry", "Strawberry"], ["Strawberries", "Strawberry"], ["witches", "Witch"], ["t shirt", "T-shirt"],
    ["couch", "Sofa"], ["buses", "Bus"],
  ] as const) assert.ok(guessIsRight(guess, answer), `${guess} for ${answer}`);
  assert.equal(guessIsRight("toothbrush", "Toothpaste"), false);
  assert.equal(guessIsRight("", "Pizza"), false);
});
