import assert from "node:assert/strict";
import test from "node:test";

import { SECRET_WORDS, WORD_PAIRS } from "./content";
import { deal, pickTwist, type Setup, type Twist } from "./one-phone";

const setup = (over: Partial<Setup>): Setup => ({ players: 5, game: "classic", imposters: "auto", hints: "mixed", packs: [], ...over });

test("classic: imposters get a hint for the word everyone else has", () => {
  for (let players = 3; players <= 12; players += 1) {
    for (let round = 0; round < 50; round += 1) {
      const dealt = deal(setup({ players }), []);
      const hints = Object.values(SECRET_WORDS.find((word) => word.word === dealt.word)!.hints);
      assert.equal(dealt.secrets.length, players);
      assert.ok(dealt.starter < players);
      dealt.secrets.forEach((secret, seat) => {
        if (dealt.imposters.includes(seat)) assert.ok(hints.includes(secret));
        else assert.equal(secret, dealt.word);
      });
    }
  }
});

test("undercover: the odd ones share one word, and either side of a pair can be odd", () => {
  const odd = new Set<string>();
  for (let round = 0; round < 400; round += 1) {
    const dealt = deal(setup({ players: 6, game: "undercover", packs: ["Food"] }), []);
    const oddWords = new Set(dealt.imposters.map((seat) => dealt.secrets[seat]));
    assert.equal(dealt.imposters.length, 2);
    assert.equal(oddWords.size, 1);
    const [other] = oddWords;
    assert.ok(WORD_PAIRS.some(({ words }) => words.includes(other) && words.includes(dealt.word) && other !== dealt.word));
    if (dealt.id === "Food:Coffee/Tea") odd.add(other);
  }
  assert.deepEqual([...odd].sort(), ["Coffee", "Tea"]);
});

test("wild card: each twist deals what it says, and strange ones never repeat", () => {
  const sizes = { one: 1, two: 2, none: 0, everyone: 7 };
  const seen = new Map<Twist, number>();
  let last: Twist | undefined;
  for (let round = 0; round < 4000; round += 1) {
    const dealt = deal(setup({ players: 7, game: "wild" }), [], last);
    assert.equal(dealt.imposters.length, sizes[dealt.twist!]);
    if (dealt.twist !== "one") assert.notEqual(dealt.twist, last);
    last = dealt.twist;
    seen.set(last!, (seen.get(last!) ?? 0) + 1);
  }
  assert.equal(seen.size, 4);
  assert.ok(seen.get("one")! > 4000 * 0.45, "one imposter stays the usual game");
  for (let round = 0; round < 500; round += 1) assert.notEqual(pickTwist(4), "two");
});
