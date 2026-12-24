"use client";

import { ChevronDown, Eye, EyeOff, Plus, Share2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { chooseNonRepeatingWord, CONTENT_GROUPS, getHint, selectHintStyle } from "@/lib/content";
import type { SecretWord } from "@/lib/content-types";
import { loadCareer, loadHintMemory, recordCareer, rememberHintGame, type CareerStats } from "@/lib/career";
import { guessesMatch, resolveImposterCount, ROUNDS_PER_MATCH, roomHintStrength, type OutcomeSignal } from "@/lib/rules";
import { HINT_PERSONALITIES } from "@/lib/personalities";
import { Crate } from "@/components/crate";
import { Fruit } from "@/components/fruit";
import { Ballots, Big, Choices, Packs, Queue, Result, RoleSecret, Screen as GameScreen, Token, Verdict, type RoleInfo } from "@/components/table";

type Screen = "home" | "setup" | "lobby" | "reveal" | "clues" | "round-break" | "vote" | "vote-reveal" | "guess" | "recap";
type Mode = "remote" | "hotseat" | "mixed";
type VoiceMode = "open" | "push" | "listen";
type Style = "classic" | "detective" | "sensory" | "storyteller" | "chaotic" | "cryptic" | "mixed";
type Band = "strong" | "balanced" | "indirect";
type Player = { id: string; name: string; local: boolean; voice: VoiceMode; variety: number; imposter?: boolean };

const MODES = [
  { id: "hotseat", label: "One phone", line: "Pass it around the table" },
  { id: "remote", label: "Everyone on their own phone", line: "Share a code, near or far" },
  { id: "mixed", label: "A bit of both", line: "Some share this phone, others join with a code" },
] as const;

const uid = () => Math.random().toString(36).slice(2, 9);
const shuffle = <T,>(items: T[]) => {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
};

/** The lowest pear nobody else is using, so players keep theirs between games. */
const nextVariety = (players: Player[]) => {
  const taken = new Set(players.map((player) => player.variety));
  let variety = 0;
  while (taken.has(variety)) variety += 1;
  return variety;
};

export default function ImposterApp() {
  const router = useRouter();
  const [screen, setScreen] = useState<Screen>("home");
  const [name, setName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [mode, setMode] = useState<Mode>("hotseat");
  const [roomCode] = useState(() => Math.random().toString(36).slice(2,8).toUpperCase());
  const [players, setPlayers] = useState<Player[]>([]);
  const [localName, setLocalName] = useState("");
  const [style, setStyle] = useState<Style>("mixed");
  const [difficulty, setDifficulty] = useState<"auto" | Band>("auto");
  const [imposterSetting, setImposterSetting] = useState<"auto" | "1" | "2" | "3">("auto");
  const [voiceMode, setVoiceMode] = useState<VoiceMode>("push");
  const [round, setRound] = useState(1);
  const [clueRound, setClueRound] = useState(1);
  const [usedWords, setUsedWords] = useState<string[]>([]);
  const [currentWord, setCurrentWord] = useState<SecretWord>(() => chooseNonRepeatingWord({ seed: "opening-round" })!);
  const [turnOrder, setTurnOrder] = useState<Player[]>([]);
  const [revealIndex, setRevealIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [turn, setTurn] = useState(0);
  const [peek, setPeek] = useState(false);
  const [votes, setVotes] = useState<Record<string,string>>({});
  const [voterIndex, setVoterIndex] = useState(0);
  const [guess, setGuess] = useState("");
  const [winner, setWinner] = useState<"civilians" | "imposters">("imposters");
  const [accusedId, setAccusedId] = useState<string>();
  const [toast, setToast] = useState("");
  const [history, setHistory] = useState<CareerStats>({ games: 0, imposterWins: 0, civilianWins: 0, catches: 0, steals: 0, titles: "New Face" });
  const [playerSignals, setPlayerSignals] = useState<Record<string, OutcomeSignal[]>>({});
  const [currentBand, setCurrentBand] = useState<Band>("balanced");
  const [roundBand, setRoundBand] = useState<Band>("balanced");
  const [enabledGroups, setEnabledGroups] = useState<string[]>([]);
  const [winReason, setWinReason] = useState<string>("");

  const secret = currentWord;
  const activeStyle = selectHintStyle(style, secret, `${roomCode}-${round}`);
  const band: Band = roundBand;
  const hint = getHint({ word: secret, style: activeStyle, strength: band, seed: `${roomCode}-${round}` });
  const gamesPlayed = history.games;
  const careerTitle = history.titles;
  const currentReveal = turnOrder[revealIndex];
  const currentTurn = turnOrder[turn];

  useEffect(() => {
    const saved = localStorage.getItem("imposter-profile");
    queueMicrotask(() => {
      setHistory(loadCareer());
      setCurrentBand(loadHintMemory().strength);
      if (!saved) return;
      try {
        const profile = JSON.parse(saved);
        setName(profile.name || "");
        setVoiceMode(profile.voice || "push");
      } catch {}
    });
  }, []);

  useEffect(() => {
    if (!name) return;
    localStorage.setItem("imposter-profile", JSON.stringify({ name, voice: voiceMode }));
  }, [name, voiceMode]);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 1800);
  };

  const enterLobby = () => {
    const convexReady = Boolean(process.env.NEXT_PUBLIC_CONVEX_URL);
    if (joining) {
      if (!convexReady) {
        notify("Online rooms aren't available right now. Play on one phone instead.");
        return;
      }
      sessionStorage.setItem("imposter-remote-pending", JSON.stringify({ action: "join", name: name.trim(), code: joinCode, voiceMode }));
      sessionStorage.removeItem("imposter-remote-credentials");
      router.push("/remote");
      return;
    }
    if ((mode === "remote" || mode === "mixed") && convexReady) {
      sessionStorage.setItem("imposter-remote-pending", JSON.stringify({ action: "create", name: name.trim(), mode, voiceMode }));
      sessionStorage.removeItem("imposter-remote-credentials");
      router.push("/remote");
      return;
    }
    if (mode === "remote") notify("Online rooms aren't available right now, so this is a one-phone game.");
    const host = { id: uid(), name: name.trim() || "Host", local: true, voice: voiceMode, variety: 0 };
    setPlayers([host]);
    setScreen("lobby");
  };

  const addLocal = () => {
    if (!localName.trim()) return;
    if (players.length >= 12) return notify("12 players max");
    setPlayers(p => [...p, { id: uid(), name: localName.trim(), local: true, voice: "listen", variety: nextVariety(p) }]);
    setLocalName("");
  };

  const imposterCount = useMemo(() => {
    if (players.length < 3) return 1;
    return resolveImposterCount(
      imposterSetting === "auto" ? "auto" : (Number(imposterSetting) as 1 | 2 | 3),
      players.length,
    );
  }, [imposterSetting, players.length]);

  const startRound = (nextRound = 1) => {
    if (players.length < 3) return notify("Add at least 3 players");
    const nextWord = chooseNonRepeatingWord({
      seed: `${roomCode}-${nextRound}-${usedWords.length}`,
      excludeWords: usedWords,
      recentCategories: [currentWord.categoryId],
      categoryCooldown: 1,
      groups: enabledGroups.length ? enabledGroups : undefined,
    });
    if (nextWord) {
      setCurrentWord(nextWord);
      setUsedWords(words => [...words, nextWord.id]);
    }
    const roleOrder = shuffle(players);
    const imposters = new Set(roleOrder.slice(0, imposterCount).map(p => p.id));
    const dealt = shuffle(players.map(p => ({...p, imposter: imposters.has(p.id)})));
    const nextBand = difficulty === "auto"
      ? roomHintStrength({
          mode: "auto",
          current: currentBand,
          imposterSignals: dealt.filter(p => p.imposter).map(p => playerSignals[p.id] ?? []),
        }).strength
      : difficulty;
    setRoundBand(nextBand);
    if (difficulty === "auto") setCurrentBand(nextBand);
    setPlayers(dealt);
    setTurnOrder(dealt);
    setRound(nextRound);
    setClueRound(1);
    setRevealIndex(0); setTurn(0); setRevealed(false); setVotes({}); setVoterIndex(0); setGuess(""); setAccusedId(undefined);
    setScreen("reveal");
  };

  const continueFromVotes = () => {
    const tally: Record<string,number> = {};
    Object.values(votes).forEach(id => { tally[id] = (tally[id] || 0) + 1; });
    const sorted = Object.entries(tally).sort((a,b) => b[1] - a[1]);
    const tie = sorted.length > 1 && sorted[0][1] === sorted[1][1];
    const accused = tie ? undefined : sorted[0]?.[0];
    setAccusedId(accused);
    const caught = accused && players.find(p => p.id === accused)?.imposter;
    if (caught) setScreen("guess");
    else completeRound("imposters", accused ? "civilian-accused" : "vote-tie");
  };

  const castVote = (target: string) => {
    const voter = turnOrder[voterIndex];
    if (target === voter.id) return notify("You cannot vote for yourself");
    const next = {...votes, [voter.id]: target};
    setVotes(next);
    if (voterIndex === turnOrder.length - 1) setScreen("vote-reveal");
    else setVoterIndex(i => i + 1);
  };

  const completeRound = (who: "civilians" | "imposters", reason: string) => {
    setWinner(who);
    setWinReason(reason);
    const nextSignals = { ...playerSignals };
    for (const player of players.filter(p => p.imposter)) {
      nextSignals[player.id] = [...(nextSignals[player.id] ?? []), who === "imposters" ? "won" : "caught"];
    }
    setPlayerSignals(nextSignals);
    if (difficulty === "auto") {
      const adapted = roomHintStrength({
        mode: "auto",
        current: roundBand,
        imposterSignals: players.filter(p => p.imposter).map(p => nextSignals[p.id] ?? []),
      });
      setCurrentBand(adapted.strength);
    }
    setHistory(recordCareer({ winner: who, reason }));
    rememberHintGame({
      playedStrength: roundBand,
      imposterOutcome: who === "imposters" ? "won" : "caught",
    });
    setScreen("recap");
  };

  const submitGuess = () => completeRound(guessesMatch(guess, secret.word) ? "imposters" : "civilians", guessesMatch(guess, secret.word) ? "correct-guess" : "incorrect-guess");

  const shareRecap = async () => {
    const names = players.filter(p => p.imposter).map(p => p.name).join(" & ");
    const text = `${winner === "imposters" ? "The Imposters escaped" : "The civilians caught them"}! ${names}. ${secret.category}: ${secret.word} (hint: ${hint})`;
    if (navigator.share) await navigator.share({title:"Imposter recap",text});
    else { await navigator.clipboard.writeText(text); notify("Recap copied"); }
  };

  const quit = () => setScreen("home");
  const imposters = players.filter((player) => player.imposter);
  const roleOf = (player: Player): RoleInfo => player.imposter
    ? { role: "imposter", category: secret.category, word: hint, team: imposters.filter((other) => other.id !== player.id).map((other) => other.name) }
    : { role: "civilian", category: secret.category, word: secret.word };
  const ballots = turnOrder
    .filter((voter) => votes[voter.id])
    .map((voter) => {
      const target = players.find((player) => player.id === votes[voter.id]);
      return { voter: voter.name, target: target?.name ?? "Nobody", variety: target?.variety ?? 0 };
    });

  if (screen === "home") return (
    <main className="home">
      <Crate/>
      <div className="home-panel">
        <div>
          <h1 className="home-name">Imposter</h1>
          <p className="lede">Everyone gets the same secret word, except the imposter. Talk it out, then vote.</p>
        </div>
        <div className="home-actions">
          <button className="btn" onClick={() => { setJoining(false); setScreen("setup"); }}>Start a game</button>
          <button className="btn btn-quiet" onClick={() => { setJoining(true); setScreen("setup"); }}>Join with a code</button>
          {gamesPlayed > 0 && <p className="career"><strong>{careerTitle}.</strong> {gamesPlayed} {gamesPlayed === 1 ? "game" : "games"} played, imposters won {history.imposterWins}.</p>}
        </div>
      </div>
    </main>
  );

  if (screen === "setup") {
    const ready = Boolean(name.trim()) && (!joining || joinCode.length >= 4);
    return (
      <form onSubmit={(event) => { event.preventDefault(); if (ready) enterLobby(); }}>
        <GameScreen key="setup" onLeave={quit} leaveLabel="Back" toast={toast} actions={
          <button className="btn" type="submit" disabled={!ready}>{joining ? "Join the game" : "Next: add players"}</button>
        }>
          <h1 className="title">{joining ? "Join a game" : "Start a game"}</h1>
          <label className="field">Your name
            <input className="input" value={name} onChange={(event) => setName(event.target.value)} maxLength={20} autoComplete="given-name" enterKeyHint="next"/>
          </label>
          {joining
            ? <label className="field">Game code
                <input className="input input-code" value={joinCode} onChange={(event) => setJoinCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/gu, "").slice(0, 6))} placeholder="ABC123" autoCapitalize="characters" autoComplete="off" spellCheck={false}/>
              </label>
            : <Choices legend="Where is everyone?" name="mode" value={mode} options={MODES} onChange={setMode}/>}
        </GameScreen>
      </form>
    );
  }

  if (screen === "lobby") {
    const missing = 3 - players.length;
    return (
      <GameScreen key="lobby" onLeave={quit} status={`${players.length} of 12`} toast={toast} actions={
        <button className="btn" onClick={() => startRound(1)} disabled={missing > 0}>{missing > 0 ? `Add ${missing} more to start` : "Deal the words"}</button>
      }>
        <h1 className="title">Who’s playing?</h1>
        <form className="field-row" onSubmit={(event) => { event.preventDefault(); addLocal(); }}>
          <input className="input" aria-label="Player name" value={localName} onChange={(event) => setLocalName(event.target.value)} placeholder="Player name" maxLength={20} autoComplete="off" enterKeyHint="done"/>
          <button className="btn btn-small" type="submit" disabled={!localName.trim()}><Plus size={20} aria-hidden="true"/>Add</button>
        </form>
        <div className="lineup">
          {players.map((player) => (
            <Token key={player.id} name={player.name} variety={player.variety}>
              {players.length > 1 && player.variety !== 0 && (
                <button type="button" className="token-remove" aria-label={`Remove ${player.name}`} onClick={() => setPlayers((all) => all.filter((other) => other.id !== player.id))}><span><X size={16} strokeWidth={3} aria-hidden="true"/></span></button>
              )}
            </Token>
          ))}
          {Array.from({ length: Math.max(0, missing) }, (_, index) => (
            <div className="token is-empty" key={`empty-${index}`} aria-hidden="true"><Fruit variety={players.length + index}/><strong>Free seat</strong></div>
          ))}
        </div>
        <details className="settings">
          <summary>
            <span><strong>Game settings</strong><small>{imposterCount} {imposterCount === 1 ? "imposter" : "imposters"}, {enabledGroups.length ? `${enabledGroups.length} of ${CONTENT_GROUPS.length}` : "all"} word packs</small></span>
            <ChevronDown size={22} aria-hidden="true"/>
          </summary>
          <div className="settings-body">
            <div className="pair">
              <label className="field">Imposters
                <select className="input" value={imposterSetting} onChange={(event) => setImposterSetting(event.target.value as typeof imposterSetting)}><option value="auto">Auto</option><option value="1">1</option><option value="2">2</option><option value="3">3</option></select>
              </label>
              <label className="field">Hint strength
                <select className="input" value={difficulty} onChange={(event) => setDifficulty(event.target.value as typeof difficulty)}><option value="auto">Auto</option><option value="strong">Strong</option><option value="balanced">Balanced</option><option value="indirect">Indirect</option></select>
              </label>
            </div>
            <Packs groups={CONTENT_GROUPS} enabled={enabledGroups} onChange={setEnabledGroups}/>
            <Choices legend="Hint style" name="style" value={style} options={HINT_PERSONALITIES.map((item) => ({ id: item.id, label: item.name, line: item.line }))} onChange={setStyle}/>
          </div>
        </details>
      </GameScreen>
    );
  }

  if (screen === "reveal" && currentReveal) {
    const last = revealIndex === turnOrder.length - 1;
    const status = `${revealIndex + 1} of ${turnOrder.length}`;
    if (!revealed) return (
      <GameScreen key={`pass-${revealIndex}`} ground="private" center onLeave={quit} status={status} actions={
        <button className="btn" onClick={() => setRevealed(true)}><Eye size={22} aria-hidden="true"/>I’m {currentReveal.name}, show me</button>
      }>
        <div className="pass-fruit"><Fruit variety={currentReveal.variety}/></div>
        <p>Pass the phone to</p>
        <Big>{currentReveal.name}</Big>
      </GameScreen>
    );
    return (
      <GameScreen key={`role-${revealIndex}`} ground="private" center onLeave={quit} status={status} actions={
        <button className="btn" onClick={() => { setRevealed(false); if (last) setScreen("clues"); else setRevealIndex((index) => index + 1); }}><EyeOff size={22} aria-hidden="true"/>{last ? "Hide it and start talking" : "Hide it and pass on"}</button>
      }>
        <RoleSecret info={roleOf(currentReveal)}/>
      </GameScreen>
    );
  }

  if (screen === "clues" && currentTurn) {
    const lastSpeaker = turn === turnOrder.length - 1;
    const label = !lastSpeaker ? `Done. Next is ${turnOrder[turn + 1].name}` : clueRound < ROUNDS_PER_MATCH ? `Finish round ${clueRound}` : "Time to vote";
    const role = roleOf(currentTurn);
    return (
      <GameScreen key={`clue-${clueRound}-${turn}`} onLeave={quit} status={`Round ${clueRound} of ${ROUNDS_PER_MATCH}`} actions={<>
        {peek && <p className="peek"><span>{role.role === "imposter" ? "You’re an imposter. Your hint:" : "You’re a civilian. The word:"}</span><strong>{role.word}</strong></p>}
        <button className="btn btn-quiet" aria-pressed={peek} onClick={() => setPeek((value) => !value)}>{peek ? <EyeOff size={20} aria-hidden="true"/> : <Eye size={20} aria-hidden="true"/>}{peek ? "Hide it" : "Forgot? Peek again"}</button>
        <button className="btn" onClick={() => {
          setPeek(false);
          if (!lastSpeaker) setTurn((index) => index + 1);
          else if (clueRound < ROUNDS_PER_MATCH) setScreen("round-break");
          else { setVoterIndex(0); setScreen("vote"); }
        }}>{label}</button>
      </>}>
        <Queue people={turnOrder} at={turn}/>
        <div className="speaker">
          <Fruit variety={currentTurn.variety}/>
          <Big>{currentTurn.name}</Big>
          <p className="lede">Say one clue out loud.</p>
        </div>
      </GameScreen>
    );
  }

  if (screen === "round-break") {
    const left = ROUNDS_PER_MATCH - clueRound;
    return (
      <GameScreen key={`break-${clueRound}`} onLeave={quit} status={`Round ${clueRound} of ${ROUNDS_PER_MATCH}`} actions={
        <button className="btn" onClick={() => { setPeek(false); setTurn(0); setClueRound((value) => value + 1); setScreen("clues"); }}>Start round {clueRound + 1}</button>
      }>
        <div>
          <h1 className="title">Who sounded off?</h1>
          <p className="lede">Talk it over. {left === 1 ? "One more round" : `${left} more rounds`} with the same word, then you vote.</p>
        </div>
        <div className="lineup">{turnOrder.map((player) => <Token key={player.id} name={player.name} variety={player.variety}/>)}</div>
      </GameScreen>
    );
  }

  if (screen === "vote") {
    const voter = turnOrder[voterIndex];
    return (
      <GameScreen key={`vote-${voterIndex}`} ground="private" onLeave={quit} status={`Vote ${voterIndex + 1} of ${turnOrder.length}`} toast={toast}>
        <div>
          <h1 className="title">{voter.name}, who’s the imposter?</h1>
          <p className="lede">Pass the phone to {voter.name}. One tap casts the vote, and it stays secret until everyone is done.</p>
        </div>
        <div className="suspects">
          {players.filter((player) => player.id !== voter.id).map((player) => (
            <button type="button" key={player.id} onClick={() => castVote(player.id)}><Token name={player.name} variety={player.variety}/></button>
          ))}
        </div>
      </GameScreen>
    );
  }

  if (screen === "vote-reveal") {
    const counts = new Map<string, number>();
    for (const target of Object.values(votes)) counts.set(target, (counts.get(target) ?? 0) + 1);
    const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]);
    const tied = ranked.length > 1 && ranked[0][1] === ranked[1][1];
    const picked = ranked.filter(([, count]) => count === ranked[0][1]).flatMap(([id]) => players.filter((player) => player.id === id));
    return (
      <GameScreen key="vote-reveal" onLeave={quit} status="Votes are in" actions={<button className="btn" onClick={continueFromVotes}>{tied ? "See who it was" : "Were you right?"}</button>}>
        <Verdict picked={picked}/>
        <Ballots rows={ballots}/>
      </GameScreen>
    );
  }

  if (screen === "guess") return (
    <form onSubmit={(event) => { event.preventDefault(); if (guess.trim()) submitGuess(); }}>
      <GameScreen key="guess" onLeave={quit} status="Last chance" actions={<button className="btn" type="submit" disabled={!guess.trim()}>Lock in the guess</button>}>
        <div>
          <h1 className="title">Caught! Now steal it.</h1>
          <p className="lede">{players.find((player) => player.id === accusedId)?.name} is an imposter. Guess the exact word and the imposters still win.</p>
        </div>
        <label className="field">What’s the secret word?
          <input className="input" value={guess} onChange={(event) => setGuess(event.target.value)} autoFocus autoComplete="off" maxLength={100}/>
        </label>
        <dl className="facts" style={{ marginTop: 0 }}>
          <div><dt>Category</dt><dd>{secret.category}</dd></div>
          <div><dt>The hint</dt><dd>{hint}</dd></div>
        </dl>
      </GameScreen>
    </form>
  );

  if (screen !== "recap") return null;
  const accused = players.find((player) => player.id === accusedId)?.name;
  return (
    <GameScreen key={`recap-${round}`} onLeave={quit} toast={toast} actions={
      <button className="btn" onClick={() => startRound(round + 1)}>Play again</button>
    }>
      <Result imposters={imposters} winner={winner} reason={winReason} rows={ballots} facts={[
        ["The word", secret.word],
        ["Their hint", hint],
        ...(accused ? [["You picked", accused] as [string, string]] : []),
      ]}/>
      <div className="pair">
        <button className="btn btn-quiet btn-small" onClick={shareRecap}><Share2 size={18} aria-hidden="true"/>Share result</button>
        <button className="btn btn-quiet btn-small" onClick={() => setScreen("lobby")}>Players and settings</button>
      </div>
    </GameScreen>
  );
}
