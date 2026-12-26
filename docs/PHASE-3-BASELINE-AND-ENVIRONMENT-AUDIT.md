# Phase 3 — Baseline & Environment Audit

- **Feature Branch:** `feat/phase-3-public-launch-readiness` (branched from `main` @ `4ece49056793a1707cbbf46eebe64f042bede27f`)
- **Live Production Deployment:** `dpl_3YY2JCJC1L3FyXCpSq7fpY8fv41Y` (`READY`, `target: "production"`, `isRollbackCandidate: true`)
- **Production URL:** https://frost-and-fizz.vercel.app
- **Production Health:** `GET /api/health` → HTTP `200 OK`, `environment: "production"`, DB connected (`br-green-water-bislohrp`), storage connected, `signingSecretConfigured: true`.
- **Preview Isolation:** Vercel Preview points strictly to `br-small-leaf-bi6cp7f3` (separate DB credentials, separate S3 endpoint, separate `GIFT_ACCESS_TOKEN_SECRET`).
- **Local `.env.local` Note:** Still references `ep-twilight-scene-bio8e1zo` (Production `main`); recommended manual switch to `ep-icy-voice-bi9mutdj` (`preview`).
