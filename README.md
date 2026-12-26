# The New Year Gift

**Give More Than a Wish. Give a Memory.**

An immersive **New Year 2027** celebration platform to create personalized digital gifts, animated greetings, social media posts, memory capsules, resolutions, group celebration rooms, and playable New Year games — no account required.

## Core Experiences

- **Live Countdown & Crystal Hourglass (`/` & `/countdown`)** — Real-time timezone-aware countdown to 2027 with interactive 2026 → 2027 timepiece and click-to-launch fireworks.
- **Digital Gift Creator (`/create`)** — Personalized New Year 2027 keepsakes with private links, optional passcodes, scheduled reveal, and QR codes.
- **Social Media Studio (`/social-studio`)** — Exact-pixel PNG/JPEG export for Instagram Stories (`1080×1920`), Posts (`1080×1080`), Portrait Cards (`1080×1350`), and Facebook Posts (`1200×630`).
- **Animated Greeting & GIF Studio (`/gif-video-maker`)** — Real client-side GIF and WebM greeting exports.
- **New Year Games Arcade (`/games`)** — Six playable games: New Year Trivia (8 questions), Midnight Reaction, 2027 Word Scramble, Firework Grid, Memory Match, and New Year Bingo.
- **Memory Capsule (`/capsule`)** — 2026 reflections, highlights, and 2027 predictions with scheduled reveal link protection.
- **Public Wish Wall (`/wish-wall`)** — Categorized community wishes with anonymous option, likes, and moderation/auto-flagging.
- **Resolution Studio (`/resolutions`)** — Shareable 2027 goal boards with PNG card export.
- **Group Celebration Rooms (`/groups`)** — Shared room codes (`NY27-XXXXXX`) for friends and family wishes.

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, strict TypeScript, Tailwind CSS v4, Framer Motion
- **Backend & Storage:** Neon PostgreSQL, Drizzle ORM, Neon S3-compatible Object Storage
- **Security:** Zod validation, input sanitization, `scrypt` passcodes, HMAC `HttpOnly` cookies, Neon-backed distributed rate limiting
- **Testing:** Vitest, React Testing Library, Playwright

## Local Development

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and point `DATABASE_URL` to your **isolated Neon preview/development branch** (never Production `main`).

## Verification Commands

```bash
npm run typecheck   # Strict TypeScript check
npm test            # Full Vitest suite (17 files, 94 tests)
npm run build       # Production Next.js build
```

## Deployment & Isolation

- **Preview deployments** run against the isolated Neon `preview` branch (`br-small-leaf-bi6cp7f3`).
- **Production deployments** remain isolated on `main` (`br-green-water-bislohrp`) until schema migrations and merges are explicitly approved.
