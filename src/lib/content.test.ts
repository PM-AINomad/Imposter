import assert from "node:assert/strict";
import test from "node:test";

import { chooseNonRepeatingWord, CONTENT_GROUPS, getHint, guessIsRight, SECRET_WORDS } from "./content";
import { HINT_STRENGTHS } from "./content-types";

const letters = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/gu, "");
const find = (word: string) => SECRET_WORDS.find((entry) => entry.word === word)!;

test("the list is big enough, and every pack lasts an evening", () => {
  assert.ok(SECRET_WORDS.length >= 450);
  for (const group of CONTENT_GROUPS) {
    assert.ok(SECRET_WORDS.filter((word) => word.category === group).length >= 20, group);
  }
});

test("no word, id or accepted spelling appears twice", () => {
  const owners = new Map<string, string>();
  for (const word of SECRET_WORDS) {
    for (const name of [word.word, ...word.aliases]) {
      assert.equal(owners.get(letters(name)), undefined, `${name}: ${word.word} and ${owners.get(letters(name))}`);
      owners.set(letters(name), word.word);
    }
  }
});

test("each hint is one word, differs by strength, and never contains the answer", () => {
  for (const word of SECRET_WORDS) {
    const hints = HINT_STRENGTHS.map((strength) => getHint(word, strength));
    assert.equal(new Set(hints.map(letters)).size, 3, word.word);
    for (const hint of hints) {
      assert.match(hint, /^[A-Za-z]+$/u, `${word.word}: ${hint}`);
      for (const name of [word.word, ...word.aliases]) {
        const [a, b] = [letters(hint), letters(name)];
        const leaks = a.slice(0, 4) === b.slice(0, 4) || b.includes(a) || (b.length > 3 && a.includes(b));
        assert.ok(!leaks, `"${hint}" gives away ${word.word}`);
      }
    }
  }
});

test("the default hint for toothpaste is the room, not a rival object", () => {
  assert.equal(getHint(find("Toothpaste"), "balanced"), "bathroom");
});

test("words do not repeat until a pack runs out, and never leave the pack", () => {
  const size = SECRET_WORDS.filter((word) => word.category === "Body").length;
  const used: string[] = [];
  for (let game = 0; game < size * 3; game += 1) {
    const word = chooseNonRepeatingWord({ seed: `body-${game}`, excludeWords: used, groups: ["Body"], recentCategories: ["body"] });
    assert.equal(word.category, "Body");
    if (game < size) assert.ok(!used.includes(word.id), word.id);
    else assert.notEqual(word.id, used.at(-1));
    used.push(word.id);
  }
});

test("similar seeds spread across the whole list", () => {
  const seen = new Set<string>();
  for (let game = 0; game < 5000; game += 1) seen.add(chooseNonRepeatingWord({ seed: `room-${game}-0` }).id);
  assert.ok(seen.size > SECRET_WORDS.length * 0.98, String(seen.size));
});

test("guesses forgive case, plurals, spacing and other names, but not wrong answers", () => {
  for (const [guess, answer] of [
    ["toothpaste ", "Toothpaste"], ["the loo", "Toilet"], ["icecream", "Ice cream"], ["pizzas", "Pizza"],
    ["strawberry", "Strawberry"], ["Strawberries", "Strawberry"], ["witches", "Witch"], ["t shirt", "T-shirt"],
    ["sofas", "Sofa"], ["couch", "Sofa"], ["bus", "Bus"], ["buses", "Bus"],
  ] as const) assert.ok(guessIsRight(guess, answer), `${guess} for ${answer}`);
  assert.equal(guessIsRight("toothbrush", "Toothpaste"), false);
  assert.equal(guessIsRight("", "Pizza"), false);
});
