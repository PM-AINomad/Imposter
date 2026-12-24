# Design

An odd-one-out picture page. Everyone at the table is a person; the imposter is the one in a joke-shop disguise.

## Rules that carry meaning
- **Guava ground = the whole table can look. Plum ground = one pair of eyes only.** Never put a secret on guava without a deliberate tap (the peek panel is plum).
- **Civilian and imposter reveal screens share one layout, ground and picture (the player's own face).** Nobody should be able to read a role from across the table. Do not colour-code roles.
- **Nobody wears the disguise during a game.** It drops onto the imposters on the result screen, and marks the odd one out in the front page crowd. That is the one big animation; keep others small.
- Each player keeps the same face for the whole session.
- The main action sits at the bottom of the screen, full width.

## Colour (`src/app/globals.css`)
| Token | Value | Use |
|---|---|---|
| guava | `#f7a1b5` | shared ground |
| guava-lift | `#fbc3cf` | quiet buttons, notices |
| guava-pale | `#ffe8ed` | inputs, text on plum |
| plum | `#3a1130` | text and main buttons on guava, private ground |
| plum-lift | `#54204a` | tiles on plum |
| lime | `#c6d23c` | main button on plum, the crowd's matching jumpers |

Use the roles (`--ground`, `--ink`, `--quiet`, `--action`), which switch with `data-ground`.

## Type
- **Bagel Fat One**: names, secret words, screen titles, codes, vote counts. Nothing else.
- **Figtree**: everything else.
- `Big` sizes a name or word to fit by its longest part.

## Components
`src/components/person.tsx` (artwork), `table.tsx` (screen shell and shared pieces), `crowd.tsx` (front page). Local and online play use the same pieces.

## Avoid
Glow, glass, gradient text, small caps labels above headings, icon-card grids, spacemen and noir masks, exposing settings before they are needed.
