# JW Lighthomes website (v2)

React + Vite + Tailwind v4 + Motion (21st.dev-style components rebuilt locally in `src/components/fx.tsx`).

- `npm install && npm run dev` to work locally, `npm run build` for `dist/`.
- Intake form posts JSON to `VITE_FORM_ENDPOINT` (set in `.env` or the host's env vars). With no endpoint it only logs the submission.
- Mailer links: `https://<domain>/?code=JW-12345#respond` pre-fills the letter reference code (good for QR codes).
- Placeholders to replace: phone/email in `Sections.tsx` footer, founder photos/bios, project photos/blurbs.
