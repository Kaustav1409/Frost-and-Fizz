# Frost & Fizz — Production Deployment Guide (Vercel + Neon)

## 1. Hosting & Region Alignment
- **Platform:** Vercel (`vercel.json` configured with `framework: "nextjs"`, region `sin1` Singapore to co-locate with Neon `ap-southeast-1` PostgreSQL and Object Storage).
- **Runtime:** All stateful API routes declare `export const runtime = "nodejs"` and `export const maxDuration = 30`.

## 2. Required Production Environment Variables
Configure these exact variables in Vercel Project Settings (Preview & Production). Never commit `.env.local` or expose secrets to client bundles.

| Variable | Scope | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Server only | Neon PostgreSQL pooled connection string (`?sslmode=require`) |
| `GIFT_ACCESS_TOKEN_SECRET` | Server only | Cryptographically random secret (`>= 32` chars, e.g. `openssl rand -base64 32`) |
| `NEXT_PUBLIC_APP_URL` | Public | Canonical HTTPS origin (e.g. `https://frostandfizz.com`) |
| `AWS_ACCESS_KEY_ID` | Server only | Neon Object Storage access key |
| `AWS_SECRET_ACCESS_KEY` | Server only | Neon Object Storage secret key |
| `AWS_ENDPOINT_URL_S3` | Server only | Neon Object Storage S3 endpoint (`https://<branch>.storage.<region>.aws.neon.tech`) |
| `AWS_REGION` | Server only | `ap-southeast-1` (must match Neon bucket region) |
| `NEON_STORAGE_BUCKET` | Server only | `gift-media` (private bucket, path-style SigV4) |

## 3. Controlled Launch Workflow
1. Import `https://github.com/Kaustav1409/Frost-and-Fizz.git` in Vercel (branch `main`).
2. Add the 8 environment variables above to **Preview** first (pointing to a Neon preview branch if desired) and trigger a Preview deployment.
3. Verify `/api/health` returns `200 {"status":"ok"}`, `/robots.txt` disallows `/g/`, and run creator → passcode publish → incognito recipient unlock QA on the HTTPS preview URL.
4. Once approved, assign the production domain, set Production environment variables, and promote to Production.

## 4. Known Platform Constraints & Pre-Launch Owner Checklist
- **Vercel Serverless Payload Limit (4.5 MB):** Direct proxied uploads via `POST /api/media/upload` are subject to Vercel's 4.5 MB serverless request body limit. Photos and animated GIFs typically fit well under 4.5 MB; for larger 60s video uploads on Vercel, switch the client upload path to direct-to-S3 presigned PUT URLs (server helper already exists in `src/lib/storage/presign.ts`).
- **Owner Legal Pages:** Add owner-approved Privacy Policy and Terms of Service pages before broad public marketing.
- **Distributed Rate Limiting (Optional Scale Upgrade):** Current rate limits are in-memory per serverless instance; upgrade to Redis/Upstash if multi-region traffic scales up.
- **Scheduled Orphaned-Media Cleanup:** Add a scheduled cleanup job for unassigned draft uploads (`media_assets.gift_id IS NULL` older than 24 hours).
