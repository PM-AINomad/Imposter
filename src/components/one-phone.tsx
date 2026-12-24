"use client";

import { Check, ChevronDown, Eye, EyeOff, Minus, Plus } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { Person } from "@/components/person";
import { Big, Choices, HintSelect, ImposterSelect, Packs, Screen, Secret, Token, roleSecret, type SecretText } from "@/components/table";
import { HINT_OPTIONS, WORD_PACKS } from "@/lib/content";
import { deal as dealGame, GAMES, type Deal, type Setup } from "@/lib/one-phone";
import { imposterCount, MAX_PLAYERS, MIN_PLAYERS, ROUNDS_PER_GAME } from "@/lib/rules";

/**
 * Everyone in one room with one phone. The phone deals the secrets and does the
 * reveal; talking, voting and guessing all happen out loud. Nobody types.
 */
type Step = "setup" | "board" | "secret" | "talk" | "judge" | "reveal";

const SETUP_KEY = "imposter-one-phone";
const PLAYED_KEY = "imposter-played-words";

function read<T>(key: string, fallback: T): T {
  try { return (JSON.parse(localStorage.getItem(key) ?? "null") as T) ?? fallback; } catch { return fallback; }
}
function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Private browsing: play on without memory. */ }
}

/** Last time's choices, checked in case an older version saved them. */
function loadSetup(): Setup {
  const saved = read<Partial<Setup>>(SETUP_KEY, {});
  return {
    players: Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, Math.trunc(Number(saved.players)) || 4)),
    game: GAMES.find(({ id }) => id === saved.game)?.id ?? "classic",
    imposters: ([1, 2, 3] as const).find((count) => count === saved.imposters) ?? "auto",
    hints: HINT_OPTIONS.find(({ id }) => id === saved.hints)?.id ?? "classic",
    packs: Array.isArray(saved.packs) ? saved.packs.filter((pack) => WORD_PACKS.includes(pack)) : [],
  };
}

const nameOf = (seat: number) => `Player ${seat + 1}`;
const seatsOf = (count: number) => Array.from({ length: count }, (_, seat) => seat);

function secretFor(deal: Deal, seat: number): SecretText {
  const word = deal.secrets[seat];
  // Undercover says the same to everyone: the odd one out has to work it out.
  if (deal.game === "undercover") return {
    title: "Here’s your word", label: "Your word", word,
    help: "Someone’s word is slightly different, and it might be yours. Keep your clues vague and listen.",
  };
  const role = deal.imposters.includes(seat) ? "imposter" : "civilian";
  if (deal.game === "classic") {
    const team = deal.imposters.filter((other) => other !== seat).map(nameOf);
    return roleSecret(role === "imposter" ? { role, category: deal.category, word, team } : { role, category: deal.category, word });
  }
  return {
    ...roleSecret({ role, category: deal.category, word, team: [] }),
    help: role === "imposter"
      ? "Your hint is close to the word. Bluff, and listen: you may not be the only one."
      : "Describe it without giving it away. There might be one imposter, more, or none at all.",
  };
}

function ending(deal: Deal, players: number) {
  const several = deal.imposters.length > 1;
  const steal = `Did you catch ${several ? "one" : "them"}? Then they get one guess at `;
  if (deal.game === "undercover") return {
    title: "had the odd word",
    line: `${steal}everyone else’s word. If they’re right, they steal the win.`,
  };
  if (deal.imposters.length === 0) return { title: "There was no imposter", line: "You all had the same word. Anyone who pointed up wins." };
  if (deal.imposters.length === players) return { title: "You were all imposters", line: "Nobody had the word. Everyone gets one guess before you look." };
  return {
    title: several ? "were the imposters" : "was the imposter",
    line: `${steal}the word. If they’re right, they steal the win.`,
  };
}

export function OnePhone({ onHome }: { onHome: () => void }) {
  const [setup, setSetup] = useState(loadSetup);
  const [step, setStep] = useState<Step>("setup");
  const [deal, setDeal] = useState<Deal | null>(null);
  const [seen, setSeen] = useState<number[]>([]);
  const [seat, setSeat] = useState(0);
  /** Someone tapped a number that has already been looked at. */
  const [checking, setChecking] = useState(false);
  const [talking, setTalking] = useState(false);
  const [wordShown, setWordShown] = useState(false);

  const change = (next: Partial<Setup>) => setSetup((current) => ({ ...current, ...next }));

  const start = () => {
    const played = read<string[]>(PLAYED_KEY, []);
    const next = dealGame(setup, played, deal?.twist);
    write(SETUP_KEY, setup);
    write(PLAYED_KEY, [...played.filter((id) => id !== next.id), next.id]);
    setDeal(next);
    setSeen([]);
    setTalking(false);
    setWordShown(false);
    setStep("board");
  };

  if (step === "setup" || !deal) {
    const count = imposterCount(setup.imposters, setup.players);
    const summary = [
      setup.game !== "wild" && (setup.game === "undercover" ? `${count} odd ${count === 1 ? "word" : "words"}` : `${count} ${count === 1 ? "imposter" : "imposters"}`),
      setup.packs.length ? `${setup.packs.length} of ${WORD_PACKS.length} word packs` : "all word packs",
    ].filter(Boolean).join(", ");
    return (
      <Screen key="setup" onLeave={onHome} leaveLabel="Back" actions={<button className="btn" onClick={start}>Deal the words</button>}>
        <h1 className="title">How many are playing?</h1>
        <div className="stepper">
          <button type="button" aria-label="One fewer player" disabled={setup.players <= MIN_PLAYERS} onClick={() => change({ players: setup.players - 1 })}><Minus size={28} strokeWidth={3} aria-hidden="true"/></button>
          <output aria-live="polite" aria-label={`${setup.players} players`}>{setup.players}</output>
          <button type="button" aria-label="One more player" disabled={setup.players >= MAX_PLAYERS} onClick={() => change({ players: setup.players + 1 })}><Plus size={28} strokeWidth={3} aria-hidden="true"/></button>
        </div>
        <Choices legend="Which game?" name="game" value={setup.game} options={GAMES} onChange={(game) => change({ game })}/>
        <details className="settings">
          <summary>
            <span><strong>Settings</strong><small>{summary[0].toUpperCase() + summary.slice(1)}</small></span>
            <ChevronDown size={22} aria-hidden="true"/>
          </summary>
          <div className="settings-body">
            {setup.game !== "wild" && <ImposterSelect label={setup.game === "undercover" ? "People with the odd word" : "Imposters"} value={setup.imposters} onChange={(imposters) => change({ imposters })}/>}
            {setup.game !== "undercover" && <HintSelect value={setup.hints} onChange={(hints) => change({ hints })}/>}
            <Packs packs={WORD_PACKS} enabled={setup.packs} onChange={(packs) => change({ packs })}/>
          </div>
        </details>
      </Screen>
    );
  }

  const seats = seatsOf(deal.secrets.length);

  if (step === "board") {
    const left = seats.length - seen.length;
    return (
      <Screen key="board" onLeave={onHome} status={left > 0 ? `${seen.length} of ${seats.length} ready` : "Everyone’s ready"} actions={
        <button className="btn" disabled={left > 0} onClick={() => { setTalking(true); setStep("talk"); }}>
          {left > 0 ? `${left} still to look` : talking ? "Back to the game" : "Start talking"}
        </button>
      }>
        <div>
          <h1 className="title">{left > 0 ? "Tap your number" : "Everyone’s looked"}</h1>
          <p className="lede">{left > 0 ? "Look on your own, hide it, then pass the phone on." : "Forgot yours? Tap your number to look again."}</p>
        </div>
        <div className="suspects seats">
          {seats.map((index) => {
            const done = seen.includes(index);
            return (
              <button type="button" key={index} data-done={done} aria-label={`${nameOf(index)}${done ? ", has looked" : ""}`} onClick={() => { setSeat(index); setChecking(done); setStep("secret"); }}>
                <Person look={index}/>
                <strong>{index + 1}</strong>
                {done && <span className="seat-done"><Check size={18} strokeWidth={3.5} aria-hidden="true"/></span>}
              </button>
            );
          })}
        </div>
      </Screen>
    );
  }

  if (step === "secret") {
    if (checking) return (
      <Screen key="check" ground="private" center actions={<>
        <button className="btn btn-quiet" onClick={() => setStep("board")}>No, go back</button>
        <button className="btn" onClick={() => setChecking(false)}><Eye size={22} aria-hidden="true"/>Yes, show me again</button>
      </>}>
        <div className="pass-person"><Person look={seat}/></div>
        <p>This one’s been looked at. Are you</p>
        <Big>{nameOf(seat)}</Big>
      </Screen>
    );
    return (
      <Screen key={`secret-${seat}`} ground="private" center status={nameOf(seat)} actions={
        <button className="btn" onClick={() => { setSeen((all) => all.includes(seat) ? all : [...all, seat]); setStep("board"); }}><EyeOff size={22} aria-hidden="true"/>Got it, hide it</button>
      }>
        <Secret look={seat} {...secretFor(deal, seat)}/>
      </Screen>
    );
  }

  if (step === "talk") return (
    <Screen key="talk" onLeave={onHome} actions={<>
      <button className="btn btn-quiet" onClick={() => setStep("board")}><Eye size={20} aria-hidden="true"/>Forgot your word?</button>
      <button className="btn" onClick={() => setStep("judge")}>Judgment time</button>
    </>}>
      <div className="speaker">
        <Person look={deal.starter}/>
        <Big>{nameOf(deal.starter)}</Big>
        <h2 className="subtitle">goes first</h2>
        <p className="lede">Say one word about {deal.game === "undercover" ? "your word" : "the secret"}, then the next person goes. Do {ROUNDS_PER_GAME} rounds, then judge.</p>
      </div>
    </Screen>
  );

  if (step === "judge") return (
    <Screen key="judge" center onLeave={() => setStep("talk")} leaveLabel="Keep talking" actions={
      <button className="btn" onClick={() => setStep("reveal")}>Reveal the truth</button>
    }>
      <div className="heads" aria-hidden="true">{seats.map((index) => <Person key={index} look={index}/>)}</div>
      <h1 className="title">{deal.game === "undercover" ? "Who’s the odd one out?" : "Who’s faking it?"}</h1>
      <p className="lede">Argue it out. Then count to three and everyone points at once.{deal.game === "wild" && " Think there’s no imposter? Point up."}</p>
    </Screen>
  );

  const { title, line } = ending(deal, seats.length);
  const crowd = deal.imposters.length === 0 || deal.imposters.length === seats.length;
  const hints = [...new Set(deal.imposters.map((index) => deal.secrets[index]))];
  return (
    <Screen key="reveal" onLeave={onHome} leaveLabel="Home" actions={wordShown
      ? <>
          <button className="btn btn-quiet" onClick={() => setStep("setup")}>Change game or players</button>
          <button className="btn" onClick={start}>Play again</button>
        </>
      : <button className="btn" onClick={() => setWordShown(true)}>Show the {deal.game === "undercover" ? "words" : "word"}</button>
    }>
      <div className="result">
        {crowd
          ? <div className="heads" aria-hidden="true">{seats.map((index) => <Person key={index} look={index} disguised={deal.imposters.length > 0}/>)}</div>
          : <div className="result-cast" style={{ "--cast": deal.imposters.length } as CSSProperties}>
              {deal.imposters.map((index) => <Token key={index} name={nameOf(index)} look={index} unmasked/>)}
            </div>}
        <h1 className="title">{title}</h1>
        {wordShown
          ? <dl className="facts">
              <div><dt>{deal.game === "undercover" ? "Everyone else had" : "The word"}</dt><dd>{deal.word}</dd></div>
              {hints.length > 0 && <div><dt>{deal.game === "undercover" ? "The odd word" : hints.length > 1 ? "The hints" : "The hint"}</dt><dd>{hints.join(", ")}</dd></div>}
            </dl>
          : <p className="lede">{line}</p>}
      </div>
    </Screen>
  );
}
