# Phase 3 — Sharing & User-Journey QA

Audited `src/components/creator/Step4View.tsx`:
- **Copy Link:** Uses `navigator.clipboard.writeText` with graceful fallback error toast asking the user to copy manually.
- **QR Code:** Generated client-side via `qrcode` (`QRCode.toDataURL`) with clean fallback if unavailable.
- **WhatsApp Share:** Uses `https://wa.me/?text=...` with `encodeURIComponent` — no secrets or edit tokens embedded in the shared URL.
- **Email Share:** Uses `mailto:?subject=...&body=...` with `encodeURIComponent` — honest link opening, never falsely claims delivery.
- **Passcode Privacy:** Passcode is omitted from `localStorage` and hashed server-side with `scrypt` + random salt.
