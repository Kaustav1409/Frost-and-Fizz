# Frost & Fizz — Phase 9.3C Preview & Production Environment Isolation Verification

**Date:** 2026-12-25 (IST / UTC+05:30)  
**Branch:** `main`  
**Starting Commit:** `499628f4c7d0fe94d4c5be15d7b594192db443fa`  
**Neon Project:** `frost-and-fizz` (`red-cake-00189401`, `aws-ap-southeast-1`, Postgres 18)  
**Vercel Project:** `frost-and-fizz` (`prj_sEF8BeLACpeZUzPN2AQvc3Cw0qBI`, `sin1`)

---

## 1. Before / After Resource Mapping

| Resource | Production (`main` — Unchanged) | Preview (`preview` — New, Schema-Only) |
| :--- | :--- | :--- |
| **Neon Branch ID** | `br-green-water-bislohrp` (`main`, primary/default) | `br-small-leaf-bi6cp7f3` (`preview`, `init_source: "parent-schema"`) |
| **Postgres Host** | Existing `main` endpoint | `ep-icy-voice-bi9mutdj-pooler.c-5.ap-southeast-1.aws.neon.tech` |
| **Object Storage Endpoint** | `br-green-water-bislohrp.storage.c-5.ap-southeast-1.aws.neon.tech` | `br-small-leaf-bi6cp7f3.storage.c-5.ap-southeast-1.aws.neon.tech` |
| **Object Storage Bucket** | `gift-media` (`private`, 2 objects) | `gift-media` (`private`, **0 objects**, created fresh on `preview`) |
| **Storage Credentials** | Existing `frost-and-fizz-storage` (`main`) | Branch-scoped `Default object storage credential` (`60a72484de2a`) on `preview` (owner to add named credential if preferred) |
| **Signing Secret** | `GIFT_ACCESS_TOKEN_SECRET` (`sensitive`, `production` only) | Owner to add fresh `sensitive`, `preview`-only secret in Vercel |

---

## 2. Production Baseline (Before & After — Unchanged)

Read-only counts on `main` (`br-green-water-bislohrp`):

| Table / Bucket | Before | After | Delta |
| :--- | ---: | ---: | ---: |
| `gifts` | `5` | `5` | `0` |
| `gift_keepsake_items` | `10` | `10` | `0` |
| `gift_memories` | `0` | `0` | `0` |
| `media_assets` | `2` | `2` | `0` |
| `gift_access_logs` | `27` | `27` | `0` |
| `gift-media` bucket objects | `2` | `2` | `0` |

- Live `https://frost-and-fizz.vercel.app/api/health`: `status: "ok"`, `database.connected: true`, `latencyMs: 43`, `objectStorage.configured: true`, `security.signingSecretConfigured: true`.

---

## 3. Proof of Zero Inherited Production Data in Preview

Verified immediately after creating `br-small-leaf-bi6cp7f3` with `neon branches create --schema-only --no-secrets`:

- `init_source`: **`"parent-schema"`** (no Production rows copied at creation time)
- `gifts`: **`0`**
- `gift_keepsake_items`: **`0`**
- `gift_memories`: **`0`**
- `media_assets`: **`0`**
- `gift_access_logs`: **`0`**
- Inherited buckets on `preview`: **`[]`** (empty)
- New private `gift-media` bucket on `preview`: **`0` objects**

---

## 4. Vercel Environment Variable Scopes (No Values Exposed)

| Variable | Type | Target Scope | Status |
| :--- | :--- | :--- | :--- |
| `GIFT_ACCESS_TOKEN_SECRET` | `sensitive` | `production` only | **Isolated** (Phase 9.3A) |
| `DATABASE_URL` | `encrypted` | `production` only | **Scoped to Prod** (values unchanged) |
| `AWS_ACCESS_KEY_ID` | `encrypted` | `production` only | **Scoped to Prod** (values unchanged) |
| `AWS_SECRET_ACCESS_KEY` | `encrypted` | `production` only | **Scoped to Prod** (values unchanged) |
| `AWS_ENDPOINT_URL_S3` | `plain` | `production` only | **Scoped to Prod** (`br-green-water-bislohrp`) |
| `AWS_ENDPOINT_URL_S3` | `plain` | `preview` only | **Added** (`br-small-leaf-bi6cp7f3`) |
| `AWS_REGION` | `plain` | `preview, production` | `ap-southeast-1` (shared non-secret) |
| `NEON_STORAGE_BUCKET` | `plain` | `preview, production` | `gift-media` (isolated per branch endpoint) |
| `NEXT_PUBLIC_APP_URL` | `plain` | `preview, production` | Public URL |

### Owner Action Required to Keep Secrets Out of Chat / Logs
To finish wiring the 4 **secret** Preview-only variables (deliberately **not** pulled via MCP so zero secret values ever appear in chat or logs), add these in **Vercel → Project Settings → Environment Variables** with **Environment: `Preview` ONLY** and **Type: `Sensitive`**:
1. `DATABASE_URL` — copy the pooled connection string from Neon branch **`preview` (`br-small-leaf-bi6cp7f3`)**.
2. `AWS_ACCESS_KEY_ID` — create/copy a `storage:read`, `storage:write` credential from Neon branch **`preview` (`br-small-leaf-bi6cp7f3`)**.
3. `AWS_SECRET_ACCESS_KEY` — matching secret key from the same **`preview`** credential.
4. `GIFT_ACCESS_TOKEN_SECRET` — generate a **fresh, unique** 32-byte random hex string locally (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`) and paste it directly into Vercel.

---

## 5. Application Safeguards Implemented

1. **[src/lib/env.ts](file:///d:/PROJECTS/Frost%20&%20Fizz/src/lib/env.ts):** Added `VERCEL_ENV` validation (`development` / `preview` / `production`), `getRuntimeEnvironment()`, and `getStorageEndpointHost()` (hostname only — zero credentials, paths, or query params).
2. **[src/app/api/health/route.ts](file:///d:/PROJECTS/Frost%20&%20Fizz/src/app/api/health/route.ts):** Reports non-secret `environment`, `services.objectStorage.bucket`, and `services.objectStorage.endpointHost` without leaking secrets or URLs.
3. **[src/app/api/media/[id]/route.ts](file:///d:/PROJECTS/Frost%20&%20Fizz/src/app/api/media/[id]/route.ts):** Both `GET` and `DELETE` now strictly enforce `asset.bucket === configuredBucket` and return HTTP `403` before issuing any S3 request if mismatched.
4. **[src/lib/storage/client.ts](file:///d:/PROJECTS/Frost%20&%20Fizz/src/lib/storage/client.ts):** Added `resetStorageClientForTesting()`.
5. **[src/test/phase9-3c-isolation.test.ts](file:///d:/PROJECTS/Frost%20&%20Fizz/src/test/phase9-3c-isolation.test.ts):** Added 5 unit tests covering `VERCEL_ENV`, hostname-only extraction, cross-bucket `GET` `403`, cross-bucket `DELETE` `403`, and non-secret `/api/health` responses.

---

## 6. Automated Verification Results

| Check | Result | Details |
| :--- | :---: | :--- |
| `npm run typecheck` | **PASS** | 0 errors |
| `npm run lint` | **PASS** | `✔ No ESLint warnings or errors` |
| `npm test` | **PASS** | **11 / 11 test files, 64 / 64 tests passed** (`6.97s`) |
| `npm run build` | **PASS** | Compiled in `4.1s`, all **22 routes** built cleanly |

---

## 7. Remaining Items Before Public Launch

1. **Owner finishes the 4 Preview-only `Sensitive` env vars** listed in Section 4, then triggers a Preview deployment to run full live Preview E2E verification.
2. **Optional:** Convert Production's existing `DATABASE_URL` / `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` to `Sensitive` (write-only) in Vercel to clear the `readable-secret` advisory.
3. **Phase 9.2 items still open:** Legal pages (`F-03`: Privacy Policy / Terms / support contact), direct-to-S3 presigned upload for >4.5 MB videos (`F-04`), distributed rate limiting & orphan cleanup (`F-05`, `F-06`).
