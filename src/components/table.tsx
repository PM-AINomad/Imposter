"use client";

import { ArrowLeft } from "lucide-react";
import { useEffect, type CSSProperties, type ReactNode } from "react";
import { Fruit, Unmasked } from "@/components/fruit";

/**
 * Every game screen. `ground` carries meaning: "table" is safe for everyone to
 * see, "private" is for one pair of eyes. The primary action always sits in the
 * same place at the bottom, within reach of a thumb.
 */
export function Screen({
  ground = "table",
  status,
  onLeave,
  leaveLabel = "Quit",
  actions,
  toast,
  center = false,
  step,
  children,
}: {
  ground?: "table" | "private";
  status?: string;
  onLeave?: () => void;
  leaveLabel?: string;
  actions?: ReactNode;
  toast?: string;
  center?: boolean;
  /** Changes when the same mounted screen moves on, so it starts from the top. */
  step?: string;
  children: ReactNode;
}) {
  useEffect(() => { window.scrollTo(0, 0); }, [step]);
  return (
    <main className="screen" data-ground={ground}>
      <header className="screen-top">
        {onLeave
          ? <button type="button" className="quit" onClick={onLeave}><ArrowLeft size={20} aria-hidden="true"/>{leaveLabel}</button>
          : <span className="wordmark">Imposter</span>}
        {status && <span className="screen-status">{status}</span>}
      </header>
      <div className={`screen-body ${center ? "is-centered" : ""}`}>{children}</div>
      {actions && <div className="screen-actions">{actions}</div>}
      {toast && <div className="toast" role="status">{toast}</div>}
    </main>
  );
}

/** A name or a word, as large as its longest part allows. */
export function Big({ children, as: Tag = "h1", className = "" }: { children: string; as?: "h1" | "p"; className?: string }) {
  const longest = Math.max(...children.split(/[\s-]+/u).map((part) => part.length));
  const size = longest <= 6 ? "xl" : longest <= 9 ? "l" : longest <= 13 ? "m" : "s";
  return <Tag className={`big ${className}`} data-size={size}>{children}</Tag>;
}

export function Token({ name, variety, note, unmasked, children }: {
  name: string; variety: number; note?: string; unmasked?: boolean; children?: ReactNode;
}) {
  return (
    <div className="token">
      {unmasked ? <Unmasked variety={variety}/> : <Fruit variety={variety}/>}
      <strong>{name}</strong>
      {note && <small>{note}</small>}
      {children}
    </div>
  );
}

/** Speaking order: done, speaking now, still to come. */
export function Queue({ people, at }: { people: { id: string; name: string; variety: number }[]; at: number }) {
  return (
    <ol className="queue" aria-label="Speaking order">
      {people.map((person, index) => (
        <li key={person.id} data-state={index < at ? "done" : index === at ? "now" : "next"} aria-current={index === at ? "step" : undefined}>
          <Fruit variety={person.variety}/>
          <span>{person.name}</span>
        </li>
      ))}
    </ol>
  );
}

export type RoleInfo =
  | { role: "civilian"; category: string; word: string }
  | { role: "imposter"; category: string; word: string; team: string[] };

/** Both roles share one layout, so the screen looks the same from any distance. */
export function RoleSecret({ info }: { info: RoleInfo }) {
  const imposter = info.role === "imposter";
  return (
    <div className="role">
      <Fruit kind={imposter ? "avocado" : "pear"} variety={4} className="role-fruit"/>
      <h1 className="role-line">{imposter ? "You’re an imposter" : "You’re a civilian"}</h1>
      <div className="role-word">
        <p>{imposter ? "Your hint" : "The word"}</p>
        <Big as="p">{info.word}</Big>
        <p>Category: {info.category}</p>
      </div>
      <p className="role-help">
        {imposter
          ? `Everyone else has the real word. Blend in, and don’t say your hint out loud.${info.team.length ? ` On your side: ${info.team.join(", ")}.` : ""}`
          : "Describe it without giving it away. Somebody here doesn’t know it."}
      </p>
    </div>
  );
}

export interface Ballot { voter: string; target: string; variety: number }

/** What the vote settled on, drawn large enough to point at. */
export function Verdict({ picked }: { picked: { name: string; variety: number }[] }) {
  const tied = picked.length !== 1;
  return (
    <div className="picked">
      {tied
        ? <div className="picked-pair">{picked.slice(0, 4).map((person) => <Fruit key={person.name} variety={person.variety}/>)}</div>
        : <Fruit variety={picked[0].variety}/>}
      <h1 className="title">{tied ? "It’s a tie" : `You picked ${picked[0].name}`}</h1>
    </div>
  );
}

/** Ballots grouped by who they were cast against, most votes first. */
export function Ballots({ rows }: { rows: readonly Ballot[] }) {
  const piles = new Map<string, string[]>();
  const varieties = new Map<string, number>();
  for (const row of rows) {
    piles.set(row.target, [...(piles.get(row.target) ?? []), row.voter]);
    varieties.set(row.target, row.variety);
  }
  const sorted = [...piles.entries()].sort((a, b) => b[1].length - a[1].length);
  return (
    <ul className="ballots" aria-label="Who voted for whom">
      {sorted.map(([target, voters]) => (
        <li key={target}>
          <Fruit variety={varieties.get(target)}/>
          <span><strong>{target}</strong><small>from {voters.join(", ")}</small></span>
          <span className="ballots-count">{voters.length}</span>
        </li>
      ))}
    </ul>
  );
}

export function Choices<T extends string>({ legend, name, value, options, onChange, hideLegend = false }: {
  legend: string;
  name: string;
  value: T;
  options: readonly { id: T; label: string; line?: string }[];
  onChange: (value: T) => void;
  hideLegend?: boolean;
}) {
  return (
    <fieldset className="choices">
      <legend className={hideLegend ? "visually-hidden" : undefined}>{legend}</legend>
      {options.map((option) => (
        <label key={option.id}>
          <input type="radio" name={name} value={option.id} checked={value === option.id} onChange={() => onChange(option.id)}/>
          <span><strong>{option.label}</strong>{option.line && <small>{option.line}</small>}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function Packs({ groups, enabled, onChange }: {
  groups: readonly string[]; enabled: readonly string[]; onChange: (next: string[]) => void;
}) {
  const current = enabled.length === 0 ? [...groups] : [...enabled];
  return (
    <fieldset className="packs">
      <legend>Word packs</legend>
      <div>
        {groups.map((group) => {
          const on = current.includes(group);
          return (
            <button type="button" key={group} aria-pressed={on} disabled={on && current.length === 1} onClick={() => {
              const next = on ? current.filter((item) => item !== group) : [...current, group];
              onChange(next.length === groups.length ? [] : next);
            }}>{group}</button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function Result({ imposters, winner, reason, facts, rows }: {
  imposters: { name: string; variety: number }[];
  winner: "civilians" | "imposters";
  reason?: string;
  facts: [string, string][];
  rows: readonly Ballot[];
}) {
  const why = reason === "vote-tie" ? "The vote was a tie, so nobody got caught."
    : reason === "civilian-accused" ? "The table picked the wrong person."
    : reason === "correct-guess" ? "Caught, then guessed the word and stole it."
    : reason === "incorrect-guess" ? "Caught, and the last guess was wrong."
    : "";
  return (
    <div className="result">
      <div className="result-cast" style={{ "--cast": imposters.length } as CSSProperties}>
        {imposters.map((person) => <Token key={person.name} name={person.name} variety={person.variety} unmasked/>)}
      </div>
      <h1 className="title">{winner === "imposters"
        ? (imposters.length > 1 ? "The imposters win" : "The imposter wins")
        : "Civilians win"}</h1>
      {why && <p className="lede">{why}</p>}
      <dl className="facts">
        {facts.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
      </dl>
      <h2 className="subtitle">The votes</h2>
      <Ballots rows={rows}/>
    </div>
  );
}
