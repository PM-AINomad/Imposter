"use client";

import { useRef, useState } from "react";
import { Person } from "@/components/person";

const CELLS = 90;
/** Cells that are on screen at every width, so the imposter can always be found. */
const HIDING_PLACES = [13, 7, 12, 8, 11];
/** Faces in the crowd. No bun: it pokes up over the chin of whoever is behind. */
const FACES = [0, 5, 10, 2, 1, 8, 7, 6, 9, 11];
const LINES = [
  "One of these people is faking it.",
  "Got it. It moved.",
  "Again? You're good at this.",
  "People are harder.",
];

/** Everyone in the crowd wears the same jumper, so only the disguise stands out. */
const JUMPER = ["#c6d23c", "#a3b02a"] as const;

/** The crowd on the front page: find the imposter and they hide somewhere else. */
export function Crowd() {
  const [found, setFound] = useState(0);
  const grid = useRef<HTMLDivElement>(null);
  const hiding = HIDING_PLACES[found % HIDING_PLACES.length];

  const nudge = (cell: HTMLElement) => {
    cell.classList.remove("nudge");
    void cell.offsetWidth;
    cell.classList.add("nudge");
  };

  return (
    <div className="crowd">
      <div className="crowd-grid" ref={grid}>
        {Array.from({ length: CELLS }, (_, index) => {
          const tilt = { "--tilt": `${((index * 37) % 9) - 4}deg` } as React.CSSProperties;
          if (index === hiding) {
            return (
              <button key={`imposter-${found}`} type="button" className="crowd-cell crowd-odd" style={tilt} aria-label="The odd one out" onClick={() => setFound((count) => count + 1)}>
                <Person look={4} jumper={JUMPER} disguised />
              </button>
            );
          }
          return (
            <span key={index} className="crowd-cell" style={tilt} aria-hidden="true" onClick={(event) => nudge(event.currentTarget)}>
              <Person look={FACES[(index * 7 + Math.floor(index / 3)) % FACES.length]} jumper={JUMPER} />
            </span>
          );
        })}
      </div>
      <p className="crowd-line" role="status">{LINES[Math.min(found, LINES.length - 1)]}</p>
    </div>
  );
}
