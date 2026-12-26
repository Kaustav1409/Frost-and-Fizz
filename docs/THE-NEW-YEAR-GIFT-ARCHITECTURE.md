# The New Year Gift — Product & Technical Architecture

> **Branch:** `feat/the-new-year-gift` (created from `main` @ `facdbfd`)  
> **Brand:** **The New Year Gift**  
> **Tagline:** **Give More Than a Wish. Give a Memory.**  
> **Occasion:** New Year 2027 exclusively (zero Christmas, Santa, or unrelated holiday content).  
> **Safety Note:** Existing `Frost & Fizz` `main` branch, Production Vercel deployment (`https://frost-and-fizz.vercel.app`), and Production Neon database (`br-green-water-bislohrp`) remain untouched. All new database schema changes are additive and targeted at isolated Preview/local development until owner approval.

---

## 1. Visual & Brand Direction

- **Theme:** Midnight Luxury × Celestial Timepiece × New Year Editorial Boutique
- **Primary Palette:**
  - Midnight Navy: `#070B18` (deep celestial base)
  - Obsidian Black: `#03050C` (cinematic contrast)
  - Deep Sapphire: `#0E1A36` (elevated surfaces & cards)
  - Champagne Gold: `#E5C583` (primary CTAs, timepiece frame, accents)
  - Warm Ivory: `#F8F4EC` (editorial headings & letter typography)
  - Soft Silver: `#CBD5E1` (secondary copy & metadata)
  - Midnight Violet: `#2A1F4D` (controlled atmospheric glow)
  - Luminous Turquoise: `#4AD8D2` (subtle celestial spark accent)
- **Typography:** `Cormorant` (editorial display serif), `Lato` (clean UI sans), `Source Code Pro` (local WOFF2 mono for countdown digits & codes).
- **Centerpiece Decision (2026 → 2027 Crystal Hourglass & Timepiece):**
  - Instead of heavy external Three.js/R3F bundles that slow down mobile GPUs and inflate LCP, we build a **bespoke, hardware-accelerated Canvas2D + CSS 3D perspective Crystal Hourglass & Celestial Timepiece** (`src/components/home/NewYearTimepiece.tsx`).
  - Features: faceted brass/champagne-gold rim ticks, rotating celestial rings, luminous falling sand grains transitioning `2026` → `2027`, subtle mouse/touch parallax tilt, ambient firework sparks, and full `prefers-reduced-motion` support.
  - Zero external CDN dependencies, instant first paint, 60fps on desktop and mobile.

---

## 2. Sitemap & Route Architecture

| Route | Purpose |
| :--- | :--- |
| `/` | Immersive New Year homepage: 2026→2027 timepiece, live timezone-aware countdown, experience showcase, editorial storytelling, games preview, CTAs |
| `/create` → `/create/step-1..4` | Guided Digital Gift Creator (experience selection, theme, recipient/sender, letter/photos/memories, styling/music/effects, preview, share link & QR) |
| `/g/[slug]` | Private account-free recipient gift reveal (passcode lock, scheduled reveal, replay, thank-you reaction, download) |
| `/social-studio` | New Year Social Media Studio (IG Story/Post/Reel cover, WhatsApp Status, Facebook Post, greeting card, collage, countdown poster; drag/reorder text/layers, filters, exact-dimension PNG/JPEG export) |
| `/photo-studio` | Existing Photo Studio evolved into New Year framing & portrait export (links seamlessly with Social Studio) |
| `/gif-video-maker` | Animated Greeting & GIF Studio (confetti, fireworks, light trails, countdown animation, custom photos, real client-side GIF + WebM export) |
| `/games` | New Year Games Hub + reusable game framework |
| `/games/[slug]` | Playable games: `trivia`, `countdown-reaction`, `word-challenge`, `firework-puzzle`, `bingo`, `memory-match`, `prediction-challenge`, `who-knows-whom` |
| `/capsule` | New Year Memory Capsule (2026 reflections, photos, achievements, 2027 predictions, optional scheduled reveal, downloadable keepsake, shareable link) |
| `/wish-wall` | Public moderated New Year Wish Wall (categories, anonymous option, report button, strictly separate from private gifts) |
| `/resolutions` | New Year Resolution & Goal Creator (Learning, Career, Fitness, Creativity, Relationships, Travel, Personal Growth; milestones, visual card PNG export, local + DB save) |
| `/groups` | Group New Year Experiences (shared wish rooms, collaborative memory notes, quiz rooms, bingo sharing via session code/link) |
| `/countdown` | Dedicated full-screen timezone-aware Countdown & Midnight Celebration Experience (fireworks, particles, user-controlled Web Audio chime, post-midnight state) |
| `/experiences` | Complete New Year Experience Explorer |
| `/privacy`, `/terms`, `/contact` | Legal & trust pages (rebranded for The New Year Gift) |
| `/status`, `/design-system` | System health & living design system showcase |

---

## 3. Reused Infrastructure (Zero Rebuild Waste)

- `src/db/index.ts` — Neon serverless PostgreSQL + Drizzle ORM
- `src/lib/storage/*` — Private Neon S3 Object Storage, presigned direct uploads, magic-byte validation, bucket-match guards, safe orphan cleanup
- `src/lib/security/*` — `scrypt` passcode hashing, HMAC `HttpOnly` unlock cookies, Neon-backed distributed rate limiting, input sanitization
- `src/lib/media/gifEncoder.ts` — Pure client-side animated GIF encoder
- `src/lib/gifts/*` — Gift persistence, slug generation, unlock, scheduled reveal, expiry
- `src/lib/net/dnsFallback.ts` — Local DNS fallback helper

---

## 4. Additive Database Schema (`src/db/schema/newYear.ts`)

All new tables are **strictly additive** (never alter or drop existing `gifts`, `media_assets`, `gift_keepsake_items`, `gift_access_logs`, `rate_limit_buckets`):

1. `wish_wall_entries`: public wishes (`id`, `category`, `display_name`, `is_anonymous`, `message`, `likes_count`, `status` [`visible` | `flagged` | `hidden`], `report_count`, `created_at`).
2. `memory_capsules`: private 2026→2027 capsules (`id`, `slug`, `recipient_name`, `sender_name`, `memories_json`, `achievements_json`, `predictions_json`, `reflection`, `reveal_at`, `passcode_hash`, `created_at`).
3. `resolutions`: shareable goal boards (`id`, `slug`, `owner_name`, `year`, `goals_json`, `created_at`).
4. `group_rooms`: real persistent group rooms (`id`, `code`, `kind` [`wish_room` | `memory_board` | `quiz_room` | `bingo_room`], `title`, `host_name`, `config_json`, `created_at`).
5. `group_room_entries`: entries inside a group room (`id`, `room_id`, `author_name`, `payload_json`, `created_at`).
6. `game_scores`: optional leaderboard/prediction saves (`id`, `game_slug`, `player_name`, `score`, `metadata_json`, `created_at`).

*Note: All public-write endpoints use rate limiting, Zod validation, and sanitization. Private gifts and capsules remain completely isolated from the public Wish Wall.*

---

## 5. Audio & Motion Principles

- **Zero Christmas audio.** Replace the Christmas MP3 references with original **Web Audio API New Year celebratory synthesis** (warm ambient midnight pad, champagne-glass harmonic chimes, subtle clock-tick pulse, midnight fanfare) triggered **exclusively after explicit user gesture**.
- Respect `prefers-reduced-motion` everywhere (canvas animations settle to serene high-contrast static composition, no aggressive parallax).
- Mobile-first touch targets, zero horizontal overflow across `360px` → `1920px`.
