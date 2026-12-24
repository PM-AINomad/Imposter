# Imposter

A mobile-first social deduction PWA for remote, pass-the-phone, and mixed play.

## Included

- One-phone game with no typing: choose how many are playing, everyone taps their number to see their word, talk and vote out loud, then reveal the imposter
- Online game loop: private reveals, speaking order, voting, final guess, recap, and rematch
- Three one-phone games: Classic, Undercover (one word is different and nobody knows whose) and Wild Card (one imposter, two, none or everyone), dealt in `src/lib/one-phone.ts`
- 472 everyday words in 13 packs, each with a Classic, Storyteller and Sensory hint (`src/data/words.ts`), and 168 Undercover pairs (`src/data/pairs.ts`); the rules for a good line are at the top of each file
- One to three Imposters with automatic scaling
- Convex room schema and server-authoritative room operations
- LiveKit token endpoint and reusable voice-room component with Open Mic, Push-to-Talk, and Listen Only
- Installable PWA shell and offline cache

## Run locally

The repository keeps no credentials. Copy `.env.example` to `.env.local`, then:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Remote rooms

1. Create a Convex project with `npx convex dev`; set `NEXT_PUBLIC_CONVEX_URL`.
2. Create a LiveKit Cloud project (or self-host it) and set the three LiveKit variables in `.env.local`.
3. Deploy the Next.js app to Vercel. With `CONVEX_DEPLOY_KEY` set there, a production build also deploys the Convex functions; otherwise run `npx convex deploy`.

Without those credentials, the full pass-the-phone experience and local game engine still work.

## Quality checks

```bash
npm test
npm run typecheck
npm run lint
npm run build
```
