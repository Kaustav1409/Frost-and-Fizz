# Phase 6.2 — Post-Release Monitoring Plan

Daily checks during initial New Year 2027 launch window (zero paid services required):
1. Probe `GET /api/health` (verify `status: "ok"` and DB latency).
2. Review Vercel Runtime Logs for unexpected `5xx` spikes or `429` bursts.
3. Monitor Neon dashboard storage/compute usage and connection counts.
4. Spot-check public `/wish-wall` for spam or flagged reports (`report_count >= 3`).
5. **Rollback trigger:** Sustained `5xx` errors or broken gift reveal/media streaming → rollback immediately to `dpl_BLTqcUsbzj7yFLUirxb3DcGNu8HT`.
