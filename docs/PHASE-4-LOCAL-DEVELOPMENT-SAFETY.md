# Phase 4 — Local Development Safety

- **Git Tracking Check:** `git ls-files .env.local` returned empty — **`.env.local` is NOT tracked in Git**.
- **Current Local Target:** Local `.env.local` `DATABASE_URL` still points to `ep-twilight-scene-bio8e1zo-pooler.c-5.ap-southeast-1.aws.neon.tech` (Production `main`).
- **Why Not Auto-Overwritten:** To avoid printing, retrieving, or placing raw Neon credentials into logs/transcripts, switch `.env.local` `DATABASE_URL` directly via the Neon Console or `vercel env pull` for the `preview` environment (`ep-icy-voice-bi9mutdj-pooler.c-5.ap-southeast-1.aws.neon.tech`).
