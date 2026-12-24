import assert from "node:assert/strict";
import test from "node:test";

import {
  addPlayer,
  castVote,
  continueAfterVotes,
  createGame,
  getPlayerView,
  getPublicView,
  imposterCountFor,
  reconnectPlayer,
  requestRematch,
  resetForRematch,
  continueClueRound,
  revealRole,
  setPlayerConnected,
  startGame,
  submitClue,
  submitGuess,
} from "./game-engine";
import {
  GameEngineError,
  type ContentSelector,
  type GameState,
  type RandomSource,
} from "./game-types";

const zeroRandom: RandomSource = {
  integer(maxExclusive) {
    assert.ok(maxExclusive > 0);
    return 0;
  },
};

const content: ContentSelector = ({ difficulty }) => ({
  id: `apple-${difficulty}`,
  answer: "Green Apple",
  civilianHint: "A fruit",
  imposterHint: "It is edible",
});

function lobby(count: number): GameState {
  let state = createGame({ roomId: "room", random: zeroRandom });
  for (let index = 0; index < count; index += 1) {
    state = addPlayer(state, `Player ${index + 1}`, {
      id: `p${index + 1}`,
      reconnectId: `r${index + 1}`,
      seat: index % 2 === 0 ? "remote" : "hotseat",
      random: zeroRandom,
    });
  }
  return state;
}

function finishClues(state: GameState): GameState {
  while (state.phase === "clues" || state.phase === "round-break") {
    if (state.phase === "round-break") {
      state = continueClueRound(state);
      continue;
    }
    for (const playerId of state.speakingOrder) {
      if (!Object.hasOwn(state.clues, playerId)) {
        state = submitClue(state, playerId, `clue from ${playerId}`);
      }
    }
  }
  return state;
}

function reachVote(count = 3): GameState {
  let state = startGame(lobby(count), content, zeroRandom);
  for (const player of state.players) state = revealRole(state, player.id);
  assert.equal(state.phase, "clues");
  state = finishClues(state);
  assert.equal(state.phase, "vote");
  assert.equal(state.clueRound, 3);
  return state;
}

function catchImposter(state: GameState): GameState {
  const imposterId = state.players.find(
    (player) => state.roles[player.id] === "imposter",
  )!.id;
  const fallback = state.players.find((player) => player.id !== imposterId)!.id;
  for (const player of state.players) {
    state = castVote(
      state,
      player.id,
      player.id === imposterId ? fallback : imposterId,
    );
  }
  assert.equal(state.phase, "vote-reveal");
  state = continueAfterVotes(state);
  assert.equal(state.phase, "guess");
  return state;
}

function readyRematch(state: GameState): GameState {
  for (const player of state.players) {
    state = requestRematch(state, player.id);
  }
  assert.equal(state.rematch.ready, true);
  return resetForRematch(state);
}

test("assigns 1/2/3 imposters and permits an imposter to speak first", () => {
  assert.equal(imposterCountFor(3), 1);
  assert.equal(imposterCountFor(5), 1);
  assert.equal(imposterCountFor(6), 2);
  assert.equal(imposterCountFor(9), 3);
  assert.equal(imposterCountFor(10), 3);
  assert.equal(imposterCountFor(12), 3);

  const state = startGame(lobby(6), content, zeroRandom);
  assert.equal(
    Object.values(state.roles).filter((role) => role === "imposter").length,
    2,
  );
  assert.equal(state.roles[state.speakingOrder[0]], "imposter");
  assert.deepEqual(
    new Set(state.speakingOrder),
    new Set(state.players.map((player) => player.id)),
  );
});

test("exposes only each player's private role information", () => {
  const state = startGame(lobby(6), content, zeroRandom);
  const civilian = state.players.find(
    (player) => state.roles[player.id] === "civilian",
  )!;
  const imposter = state.players.find(
    (player) => state.roles[player.id] === "imposter",
  )!;

  const publicJson = JSON.stringify(getPublicView(state));
  assert.equal(publicJson.includes("Green Apple"), false);
  assert.equal(publicJson.includes("reconnectId"), false);

  const civilianView = getPlayerView(state, civilian.id);
  assert.equal(civilianView.role?.answer, "Green Apple");
  assert.equal(civilianView.role?.fellowImposterIds.length, 0);

  const imposterView = getPlayerView(state, imposter.id);
  assert.equal(imposterView.role?.answer, undefined);
  assert.equal(imposterView.role?.hint, "It is edible");
  assert.equal(imposterView.role?.fellowImposterIds.length, 1);
});

test("enforces clue order, one vote, and no self-voting", () => {
  let state = startGame(lobby(3), content, zeroRandom);
  for (const player of state.players) state = revealRole(state, player.id);

  const first = state.speakingOrder[0];
  const second = state.speakingOrder[1];
  assert.throws(
    () => submitClue(state, second, "too soon"),
    (error) =>
      error instanceof GameEngineError && error.code === "not-your-turn",
  );
  state = submitClue(state, first, "first clue");
  state = submitClue(state, second, "second clue");
  state = submitClue(state, state.speakingOrder[2], "third clue");
  assert.equal(state.phase, "round-break");
  assert.equal(state.clueRound, 1);
  state = finishClues(state);
  assert.equal(state.phase, "vote");

  assert.throws(
    () => castVote(state, "p1", "p1"),
    (error) => error instanceof GameEngineError && error.code === "self-vote",
  );
  state = castVote(state, "p1", "p2");
  assert.throws(
    () => castVote(state, "p1", "p3"),
    (error) =>
      error instanceof GameEngineError && error.code === "already-submitted",
  );
});

test("a tied vote or civilian accusation gives imposters the win", () => {
  let tied = reachVote(4);
  tied = castVote(tied, "p1", "p2");
  tied = castVote(tied, "p2", "p1");
  tied = castVote(tied, "p3", "p4");
  tied = castVote(tied, "p4", "p3");
  assert.equal(tied.phase, "vote-reveal");
  assert.equal(tied.votes.p1, "p2");
  tied = continueAfterVotes(tied);
  assert.equal(tied.phase, "recap");
  assert.equal(tied.result?.winner, "imposters");
  assert.equal(tied.result?.reason, "vote-tie");

  let accused = reachVote(3);
  const civilianId = accused.players.find(
    (player) => accused.roles[player.id] === "civilian",
  )!.id;
  const otherIds = accused.players
    .map((player) => player.id)
    .filter((id) => id !== civilianId);
  accused = castVote(accused, civilianId, otherIds[0]);
  accused = castVote(accused, otherIds[0], civilianId);
  accused = castVote(accused, otherIds[1], civilianId);
  assert.equal(accused.phase, "vote-reveal");
  accused = continueAfterVotes(accused);
  assert.equal(accused.phase, "recap");
  assert.equal(accused.result?.reason, "civilian-accused");
});

test("a caught imposter team receives one exact normalized guess", () => {
  let state = catchImposter(reachVote(6));
  const imposters = state.players.filter(
    (player) => state.roles[player.id] === "imposter",
  );
  assert.equal(imposters.length, 2);
  assert.throws(
    () =>
      submitGuess(
        state,
        state.players.find((player) => state.roles[player.id] === "civilian")!
          .id,
        "Green Apple",
      ),
    (error) => error instanceof GameEngineError && error.code === "not-imposter",
  );

  state = submitGuess(state, imposters[1].id, "  GREEN   APPLE ");
  assert.equal(state.phase, "recap");
  assert.equal(state.guessUsed, true);
  assert.equal(state.result?.reason, "correct-guess");
  assert.equal(state.result?.winner, "imposters");
});

test("difficulty changes only after repeated outcomes and survives rematches", () => {
  let state = catchImposter(reachVote(3));
  const imposterId = state.players.find(
    (player) => state.roles[player.id] === "imposter",
  )!.id;
  state = submitGuess(state, imposterId, "wrong");
  assert.equal(state.sessionDifficulty.current, "balanced");
  assert.equal(state.sessionDifficulty.consecutiveEarlyCatches, 1);

  state = readyRematch(state);
  state = startGame(state, content, zeroRandom);
  for (const player of state.players) state = revealRole(state, player.id);
  state = finishClues(state);
  state = catchImposter(state);
  const nextImposterId = state.players.find(
    (player) => state.roles[player.id] === "imposter",
  )!.id;
  state = submitGuess(state, nextImposterId, "still wrong");
  assert.equal(state.sessionDifficulty.current, "strong");
  assert.equal(state.sessionDifficulty.consecutiveEarlyCatches, 0);

  let selectedDifficulty = "";
  state = readyRematch(state);
  state = startGame(
    state,
    (context) => {
      selectedDifficulty = context.difficulty;
      return { id: "strong-card", answer: "Answer" };
    },
    zeroRandom,
  );
  assert.equal(selectedDifficulty, "strong");
  assert.equal(state.rematch.round, 3);
});

test("reconnect identifiers restore seats and remain stable on rematch", () => {
  let state = lobby(3);
  state = setPlayerConnected(state, "p2", false);
  assert.equal(state.players[1].connected, false);
  const reconnected = reconnectPlayer(state, "r2");
  assert.equal(reconnected.playerId, "p2");
  assert.equal(reconnected.state.players[1].connected, true);
  assert.equal(reconnected.state.players[1].seat, "hotseat");

  assert.throws(
    () => reconnectPlayer(state, "not-valid"),
    (error) =>
      error instanceof GameEngineError &&
      error.code === "invalid-reconnect-id",
  );
});
