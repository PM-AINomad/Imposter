"use client";

import { useRef, useState } from "react";
import { Fruit } from "@/components/fruit";

const CELLS = 90;
/** Cells that are on screen at every width, so the avocado can always be found. */
const HIDING_PLACES = [13, 7, 12, 8, 11];
const LINES = [
  "One of these is not a pear.",
  "Got it. It moved.",
  "Again? You're good at this.",
  "People are harder.",
];

/** The crate on the front page: find the avocado and it hides somewhere else. */
export function Crate() {
  const [found, setFound] = useState(0);
  const grid = useRef<HTMLDivElement>(null);
  const hiding = HIDING_PLACES[found % HIDING_PLACES.length];

  const nudge = (cell: HTMLElement) => {
    cell.classList.remove("nudge");
    void cell.offsetWidth;
    cell.classList.add("nudge");
  };

  return (
    <div className="crate">
      <div className="crate-grid" ref={grid}>
        {Array.from({ length: CELLS }, (_, index) => {
          const tilt = { "--tilt": `${((index * 37) % 23) - 11}deg` } as React.CSSProperties;
          if (index === hiding) {
            return (
              <button key={`avocado-${found}`} type="button" className="crate-cell crate-odd" style={tilt} aria-label="The odd one out" onClick={() => setFound((count) => count + 1)}>
                <Fruit kind="avocado" />
              </button>
            );
          }
          return (
            <span key={index} className="crate-cell" style={tilt} aria-hidden="true" onClick={(event) => nudge(event.currentTarget)}>
              <Fruit variety={(index * 7) % 5 === 0 ? 6 : 0} />
            </span>
          );
        })}
      </div>
      <p className="crate-line" role="status">{LINES[Math.min(found, LINES.length - 1)]}</p>
    </div>
  );
}
