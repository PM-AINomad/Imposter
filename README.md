# Imposter

A mobile-first social deduction PWA for remote, pass-the-phone, and mixed play.

## Included

- One-phone game with no typing: choose how many are playing, everyone taps their number to see their word, talk and vote out loud, then reveal the imposter
- Online game loop: private reveals, speaking order, voting, final guess, recap, and rematch
- About 470 everyday words in 13 packs, each with three hand-written hints (close, medium, vague) in `src/data/words.ts`; the rules for a good line are at the top of that file
- Auto difficulty that moves between the three hints as the imposters win or lose
- One to three Imposters with automatic scaling
- Convex room schema and server-authoritative room operations
- LiveKit token endpoint and reusable voice-room component with Open Mic, Push-to-Talk, and Listen Only
- Installable PWA shell and offline cache
- Local career title and stats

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
npm run validate:content
npm test
npm run typecheck
npm run lint
npm run build
```
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
