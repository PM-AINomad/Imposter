"use client";

import { Check, ChevronDown, Eye, EyeOff, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { Person } from "@/components/person";
import { Big, Packs, RoleSecret, Screen, Token, type RoleInfo } from "@/components/table";
import { loadPlayedWords, rememberPlayedWord } from "@/lib/career";
import { chooseNonRepeatingWord, CONTENT_GROUPS, getHint } from "@/lib/content";
import { HINT_STRENGTHS, type HintStrength, type SecretWord } from "@/lib/content-types";
import { resolveImposterCount, ROUNDS_PER_MATCH } from "@/lib/rules";

/**
 * Everyone in one room with one phone. The phone deals the secrets and does the
 * reveal; talking, voting and guessing all happen out loud. Nobody types.
 */
type Step = "count" | "board" | "secret" | "talk" | "judge" | "reveal";
type ImposterSetting = "auto" | "1" | "2" | "3";
interface Setup { count: number; imposters: ImposterSetting; strength: HintStrength; groups: string[] }
interface Deal { word: SecretWord; imposters: number[]; starter: number }

const SETUP_KEY = "imposter-one-phone";
const MIN = 3;
const MAX = 12;

function loadSetup(): Setup {
  const fallback: Setup = { count: 4, imposters: "auto", strength: "balanced", groups: [] };
  try {
    const saved = JSON.parse(localStorage.getItem(SETUP_KEY) ?? "{}") as Partial<Setup>;
    return {
      count: Number.isInteger(saved.count) ? Math.min(MAX, Math.max(MIN, saved.count!)) : fallback.count,
      imposters: ["1", "2", "3"].includes(saved.imposters ?? "") ? saved.imposters! : "auto",
      strength: HINT_STRENGTHS.includes(saved.strength!) ? saved.strength! : fallback.strength,
      groups: Array.isArray(saved.groups) ? saved.groups.filter((group) => CONTENT_GROUPS.includes(group)) : [],
    };
  } catch {
    return fallback;
  }
}

const nameOf = (seat: number) => `Player ${seat + 1}`;
const imposterCount = (setup: Setup) =>
  resolveImposterCount(setup.imposters === "auto" ? "auto" : (Number(setup.imposters) as 1 | 2 | 3), setup.count);

function dealWord(setup: Setup): Deal {
  const played = loadPlayedWords();
  const word = chooseNonRepeatingWord({
    seed: Math.random(),
    excludeWords: played,
    recentCategories: played.slice(-3).map((id) => id.split(":")[0]),
    groups: setup.groups,
  });
  rememberPlayedWord(word.id);
  const seats = Array.from({ length: setup.count }, (_, seat) => seat);
  for (let i = seats.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [seats[i], seats[j]] = [seats[j], seats[i]];
  }
  return {
    word,
    imposters: seats.slice(0, imposterCount(setup)).sort((a, b) => a - b),
    starter: Math.floor(Math.random() * setup.count),
  };
}

export function OnePhone({ onHome }: { onHome: () => void }) {
  const [setup, setSetup] = useState(loadSetup);
  const [step, setStep] = useState<Step>("count");
  const [deal, setDeal] = useState<Deal | null>(null);
  const [seen, setSeen] = useState<number[]>([]);
  const [seat, setSeat] = useState(0);
  /** Someone tapped a number that has already been looked at. */
  const [checking, setChecking] = useState(false);
  const [talking, setTalking] = useState(false);
  const [wordShown, setWordShown] = useState(false);

  const change = (next: Partial<Setup>) => setSetup((current) => ({ ...current, ...next }));

  const start = () => {
    try { localStorage.setItem(SETUP_KEY, JSON.stringify(setup)); } catch {}
    setDeal(dealWord(setup));
    setSeen([]);
    setTalking(false);
    setWordShown(false);
    setStep("board");
  };

  if (step === "count" || !deal) {
    const imposters = imposterCount(setup);
    return (
      <Screen key="count" onLeave={onHome} leaveLabel="Back" actions={
        <button className="btn" onClick={start}>Deal the words</button>
      }>
        <h1 className="title">How many are playing?</h1>
        <div className="stepper">
          <button type="button" aria-label="One fewer player" disabled={setup.count <= MIN} onClick={() => change({ count: setup.count - 1 })}><Minus size={30} strokeWidth={3} aria-hidden="true"/></button>
          <output aria-live="polite" aria-label={`${setup.count} players`}>{setup.count}</output>
          <button type="button" aria-label="One more player" disabled={setup.count >= MAX} onClick={() => change({ count: setup.count + 1 })}><Plus size={30} strokeWidth={3} aria-hidden="true"/></button>
        </div>
        <div className="heads" aria-hidden="true">
          {Array.from({ length: setup.count }, (_, index) => <Person key={index} look={index}/>)}
        </div>
        <details className="settings">
          <summary>
            <span><strong>Game settings</strong><small>{imposters} {imposters === 1 ? "imposter" : "imposters"}, {setup.groups.length ? `${setup.groups.length} of ${CONTENT_GROUPS.length}` : "all"} word packs</small></span>
            <ChevronDown size={22} aria-hidden="true"/>
          </summary>
          <div className="settings-body">
            <div className="pair">
              <label className="field">Imposters
                <select className="input" value={setup.imposters} onChange={(event) => change({ imposters: event.target.value as ImposterSetting })}><option value="auto">Auto</option><option value="1">1</option><option value="2">2</option><option value="3">3</option></select>
              </label>
              <label className="field">Imposter’s hint
                <select className="input" value={setup.strength} onChange={(event) => change({ strength: event.target.value as HintStrength })}><option value="strong">Close</option><option value="balanced">Medium</option><option value="indirect">Vague</option></select>
              </label>
            </div>
            <Packs groups={CONTENT_GROUPS} enabled={setup.groups} onChange={(groups) => change({ groups })}/>
          </div>
        </details>
      </Screen>
    );
  }

  const seats = Array.from({ length: setup.count }, (_, index) => index);
  const hint = getHint(deal.word, setup.strength);

  if (step === "board") {
    const left = setup.count - seen.length;
    return (
      <Screen key="board" onLeave={onHome} status={left > 0 ? `${seen.length} of ${setup.count} ready` : "Everyone’s ready"} actions={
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
    const imposter = deal.imposters.includes(seat);
    const info: RoleInfo = imposter
      ? { role: "imposter", category: deal.word.category, word: hint, team: deal.imposters.filter((other) => other !== seat).map(nameOf) }
      : { role: "civilian", category: deal.word.category, word: deal.word.word };
    return (
      <Screen key={`secret-${seat}`} ground="private" center status={nameOf(seat)} actions={
        <button className="btn" onClick={() => { setSeen((all) => all.includes(seat) ? all : [...all, seat]); setStep("board"); }}><EyeOff size={22} aria-hidden="true"/>Got it, hide it</button>
      }>
        <RoleSecret info={info} look={seat}/>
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
        <p className="lede">Say one word about the secret, then the next person goes. Do {ROUNDS_PER_MATCH} rounds, then judge.</p>
      </div>
    </Screen>
  );

  if (step === "judge") return (
    <Screen key="judge" center onLeave={() => setStep("talk")} leaveLabel="Keep talking" actions={
      <button className="btn" onClick={() => setStep("reveal")}>Reveal the {deal.imposters.length > 1 ? "imposters" : "imposter"}</button>
    }>
      <div className="heads" aria-hidden="true">{seats.map((index) => <Person key={index} look={index}/>)}</div>
      <h1 className="title">Who’s faking it?</h1>
      <p className="lede">Argue it out. Then count to three and everyone points at once.</p>
    </Screen>
  );

  const several = deal.imposters.length > 1;
  return (
    <Screen key="reveal" onLeave={onHome} leaveLabel="Home" actions={wordShown
      ? <>
          <button className="btn btn-quiet" onClick={() => setStep("count")}>Change players</button>
          <button className="btn" onClick={start}>Play again</button>
        </>
      : <button className="btn" onClick={() => setWordShown(true)}>Show the word</button>
    }>
      <div className="result">
        <div className="result-cast" style={{ "--cast": deal.imposters.length } as React.CSSProperties}>
          {deal.imposters.map((index) => <Token key={index} name={nameOf(index)} look={index} unmasked/>)}
        </div>
        <h1 className="title">{several ? "were the imposters" : "was the imposter"}</h1>
        {wordShown
          ? <dl className="facts">
              <div><dt>The word</dt><dd>{deal.word.word}</dd></div>
              <div><dt>{several ? "Their hint" : "The hint"}</dt><dd>{hint}</dd></div>
            </dl>
          : <p className="lede">Did you catch {several ? "one" : "them"}? Then they get one guess at the word. If they’re right, they steal the win.</p>}
      </div>
    </Screen>
  );
}
