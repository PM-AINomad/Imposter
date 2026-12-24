"use client";

import { ArrowLeft } from "lucide-react";
import { useEffect, type CSSProperties, type ReactNode } from "react";
import { Person, Unmasked } from "@/components/person";
import { HINT_OPTIONS, type HintStyle } from "@/lib/content";
import type { ImposterSetting } from "@/lib/rules";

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

export function Token({ name, look, note, unmasked, children }: {
  name: string; look: number; note?: string; unmasked?: boolean; children?: ReactNode;
}) {
  return (
    <div className="token">
      {unmasked ? <Unmasked look={look}/> : <Person look={look}/>}
      <strong>{name}</strong>
      {note && <small>{note}</small>}
      {children}
    </div>
  );
}

/** Speaking order: done, speaking now, still to come. */
export function Queue({ people, at }: { people: { id: string; name: string; look: number }[]; at: number }) {
  return (
    <ol className="queue" aria-label="Speaking order">
      {people.map((person, index) => (
        <li key={person.id} data-state={index < at ? "done" : index === at ? "now" : "next"} aria-current={index === at ? "step" : undefined}>
          <Person look={person.look}/>
          <span>{person.name}</span>
        </li>
      ))}
    </ol>
  );
}

export type RoleInfo =
  | { role: "civilian"; word: string }
  | { role: "imposter"; word: string; team: string[]; style?: HintStyle };

export interface SecretText { title: string; label: string; word: string; help: string }

/** What one player sees on their own. Same layout and picture for everyone, so it gives nothing away from across the table. */
export function Secret({ look, title, label, word, help }: SecretText & { look: number }) {
  return (
    <div className="role">
      <Person look={look} className="role-person"/>
      <h1 className="role-line">{title}</h1>
      <div className="role-word">
        <p>{label}</p>
        <Big as="p">{word}</Big>
      </div>
      <p className="role-help">{help}</p>
    </div>
  );
}

export function roleSecret(info: RoleInfo): SecretText {
  const { word } = info;
  return info.role === "imposter"
    ? { title: "You’re an imposter", label: info.style ? `Your ${info.style} hint` : "Your hint", word, help: `The others all have the same word. Your hint is close to it. Bluff, and work out what it is.${info.team.length ? ` On your side: ${info.team.join(", ")}.` : ""}` }
    : { title: "You’re a civilian", label: "The word", word, help: "Describe it in one word at a time, without giving it away. Somebody here doesn’t know it." };
}

export interface Ballot { voter: string; target: string; look: number }

/** What the vote settled on, drawn large enough to point at. */
export function Verdict({ picked }: { picked: { name: string; look: number }[] }) {
  const tied = picked.length !== 1;
  return (
    <div className="picked">
      {tied
        ? <div className="picked-pair">{picked.slice(0, 4).map((person) => <Person key={person.name} look={person.look}/>)}</div>
        : <Person look={picked[0].look}/>}
      <h1 className="title">{tied ? "It’s a tie" : `You picked ${picked[0].name}`}</h1>
    </div>
  );
}

/** Ballots grouped by who they were cast against, most votes first. */
export function Ballots({ rows }: { rows: readonly Ballot[] }) {
  const piles = new Map<string, string[]>();
  const looks = new Map<string, number>();
  for (const row of rows) {
    piles.set(row.target, [...(piles.get(row.target) ?? []), row.voter]);
    looks.set(row.target, row.look);
  }
  const sorted = [...piles.entries()].sort((a, b) => b[1].length - a[1].length);
  return (
    <ul className="ballots" aria-label="Who voted for whom">
      {sorted.map(([target, voters]) => (
        <li key={target}>
          <Person look={looks.get(target)}/>
          <span><strong>{target}</strong><small>from {voters.join(", ")}</small></span>
          <span className="ballots-count">{voters.length}</span>
        </li>
      ))}
    </ul>
  );
}

export function Choices<T extends string>({ legend, name, value, options, onChange }: {
  legend: string;
  name: string;
  value: T;
  options: readonly { id: T; label: string; line?: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="choices">
      <legend>{legend}</legend>
      {options.map((option) => (
        <label key={option.id}>
          <input type="radio" name={name} value={option.id} checked={value === option.id} onChange={() => onChange(option.id)}/>
          <span><strong>{option.label}</strong>{option.line && <small>{option.line}</small>}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function ImposterSelect({ label = "Imposters", value, onChange }: { label?: string; value: ImposterSetting; onChange: (value: ImposterSetting) => void }) {
  return (
    <label className="field">{label}
      <select className="input" value={value} onChange={(event) => onChange(event.target.value === "auto" ? "auto" : Number(event.target.value) as 1 | 2 | 3)}>
        <option value="auto">Auto</option><option value="1">1</option><option value="2">2</option><option value="3">3</option>
      </select>
    </label>
  );
}

export function HintSelect({ value, onChange }: { value: HintStyle; onChange: (value: HintStyle) => void }) {
  return (
    <fieldset className="packs hints">
      <legend>What kind of hint?</legend>
      <div>
        {HINT_OPTIONS.map(({ id, label }) => <button type="button" key={id} aria-pressed={id === value} onClick={() => onChange(id)}>{label}</button>)}
      </div>
      <p aria-live="polite">{HINT_OPTIONS.find(({ id }) => id === value)?.line}</p>
    </fieldset>
  );
}

export function Packs({ packs, enabled, onChange }: {
  packs: readonly string[]; enabled: readonly string[]; onChange: (next: string[]) => void;
}) {
  const current = enabled.length === 0 ? [...packs] : [...enabled];
  return (
    <fieldset className="packs">
      <legend>Word packs</legend>
      <div>
        {packs.map((pack) => {
          const on = current.includes(pack);
          return (
            <button type="button" key={pack} aria-pressed={on} disabled={on && current.length === 1} onClick={() => {
              const next = on ? current.filter((item) => item !== pack) : [...current, pack];
              onChange(next.length === packs.length ? [] : next);
            }}>{pack}</button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function Result({ imposters, winner, reason, facts, rows }: {
  imposters: { name: string; look: number }[];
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
        {imposters.map((person) => <Token key={person.name} name={person.name} look={person.look} unmasked/>)}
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
