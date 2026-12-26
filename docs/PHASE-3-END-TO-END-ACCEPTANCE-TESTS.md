# Phase 3 — End-to-End Acceptance Tests

| Test | Environment | Result | Evidence |
| :--- | :--- | :---: | :--- |
| Wish Wall auto-moderation (`report_count` 2 → 3) | Neon Preview (`br-small-leaf-bi6cp7f3`) | **PASS** | Atomically updated `status` to `'flagged'` |
| Scheduled Memory Capsule Lock Guard | Live Vercel Preview (`cap-p3-qa-locked`) | **PASS** | Returned `{"locked":true,...}` without leaking `reflection` |
| Orphan Cleanup Fail-Closed Guard | Live Production (`/api/internal/cleanup-media`) | **PASS** | Returned HTTP `503 CRON_NOT_CONFIGURED` |
| Synthetic Test Data Cleanup | Neon Preview (`br-small-leaf-bi6cp7f3`) | **PASS** | Both synthetic QA rows deleted and confirmed via `RETURNING` |
| Gift Creator Unit/State Flow | Vitest (`creator.test.tsx`) | **PASS** | 8/8 tests passing |
| Public Reveal Media & Security | Vitest (`phase7-security-qa.test.tsx`) | **PASS** | 6/6 tests passing |
