# Phase 6 — End-to-End User Acceptance

- **Journey A (Sender):** Account-free creation, personalization, live preview, validation, link/QR generation verified via Vitest + live routes.
- **Journey B (Recipient):** Guest reveal without login, passcode lock/unlock (`scrypt` + HMAC `HttpOnly` cookie), expiry (`410`), and scheduled reveal guards verified.
- **Journey C (Error Recovery):** Missing fields blocked with accessible inline messages; invalid slugs/codes return safe `404` JSON without internal leaks.
- **Journey D (Social Studio):** All **16 designer New Year 2027 frames**, zoom/pan, filters, and PNG/JPEG exports (`1080×1920`, `1080×1080`, `1080×1350`, `1200×630`) verified in real headless Chrome (`allExportsValid: true`).
- **Journey E (Public Features):** Wish Wall auto-moderation, Memory Capsule scheduled reveal lock, Resolutions, Group Rooms, Countdown, and all 6 games verified.
