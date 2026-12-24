# Design

An odd-one-out picture page. Everyone at the table is a pear; the imposter is an avocado.

## Rules that carry meaning
- **Guava ground = the whole table can look. Plum ground = one pair of eyes only.** Never put a secret on guava without a deliberate tap (the peek panel is plum).
- **Civilian and imposter reveal screens share one layout, ground and near-matching fruit.** Nobody should be able to read a role from across the table. Do not colour-code roles.
- **Players are always drawn as pears** until the result screen, where imposters turn into avocados. That is the one big animation; keep others small.
- Each player keeps the same pear for the whole session.
- The main action sits at the bottom of the screen, full width.

## Colour (`src/app/globals.css`)
| Token | Value | Use |
|---|---|---|
| guava | `#f7a1b5` | shared ground |
| guava-lift | `#fbc3cf` | quiet buttons, notices |
| guava-pale | `#ffe8ed` | inputs, text on plum |
| plum | `#3a1130` | text and main buttons on guava, private ground |
| plum-lift | `#54204a` | tiles on plum |
| pear | `#c6d23c` | main button on plum |

Use the roles (`--ground`, `--ink`, `--quiet`, `--action`), which switch with `data-ground`.

## Type
- **Bagel Fat One**: names, secret words, screen titles, codes, vote counts. Nothing else.
- **Figtree**: everything else.
- `Big` sizes a name or word to fit by its longest part.

## Components
`src/components/fruit.tsx` (artwork), `table.tsx` (screen shell and shared pieces), `crate.tsx` (front page). Local and online play use the same pieces.

## Avoid
Glow, glass, gradient text, small caps labels above headings, icon-card grids, masks and spacemen, exposing settings before they are needed.
