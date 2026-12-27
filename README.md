# MediCare Connect
React/Vite client and Express/MongoDB server. Requires Node 20+, MongoDB, Firebase project (enable email/password and Google), and Stripe test account. Copy each .env.example to .env and populate values. Run npm install and npm run dev separately in client and server. Firebase service account JSON must remain server-only. Set ADMIN_EMAIL to a verified Firebase email before its first login. Register a doctor, complete their profile and schedule, then verify them from admin dashboard. Register a patient to test booking and Stripe checkout. JWT is issued only after Firebase ID token verification; private routes check JWT and current database role/status. Vercel SPA rewrite included. Deploy server to a Node host and set CLIENT_ORIGIN and VITE_API_URL to deployed origins. Never commit .env. Currency is USD. Payment confirmation uses authenticated Stripe session retrieval after redirect; production requires signed webhooks, slot collision protection, refund handling, and further validation/security testing. This is a starter implementation, not production-ready clinical software. No real patient data should be entered. Git history, deployment and end-to-end tests are not included.

## Premium UI refresh
White, emerald and navy visual system, local SVG healthcare illustration, responsive authentication and dashboard layouts. Existing API and Firebase integration are retained. Copy your existing configured `.env` into this client folder before running. The ZIP does not include credentials. This refresh has not been browser or production-build tested.

## Standard client revision
Extract into a new directory, copy your own .env beside package.json, then run npm install and npm run dev. Open http://localhost:5185. The existing backend is required. This revision standardizes layout, authentication styling, keyboard focus, navigation scroll and doctor cards. External photos require internet. Existing dashboard feature limitations remain; this is not a production-certified build.

## Live statistics troubleshooting
The homepage uses GET /stats from the existing server. Start the server on port 5000, set VITE_API_URL in the client .env, and set CLIENT_ORIGIN in the server .env to http://localhost:5185. Restart both processes. Opening http://localhost:5000/stats should return numeric doctors, patients, appointments and reviews. Zero is a valid count; unavailable data is not replaced with fake numbers. Footer contact details and official social links must be supplied before production.

## Premium editorial redesign
New navy/teal full-bleed homepage and about page, specialty cards, live statistics styling, benefits section, dashboard styling and persistent theme. Existing API integration is retained. Set server CLIENT_ORIGIN=http://localhost:5185. This update is a UI revision, not a full functional or security audit. Remote photography requires internet access.

## Layout revision
Updated homepage spacing, profile structure, directory filters and card/table views. Existing API contracts retained. Production build and browser verification require installed dependencies.

## UI V3
New account navigation, sign-out dialog, specialist detail layout and loading state. Existing API contracts retained. Browser/build and end-to-end tests pending.

## Option C — Luxury Healthcare (2.0.0)
Single consolidated ivory / forest-green / muted gold design system. Editorial serif headings, arched hero photography, restyled public pages, account menu, forms and dashboard. Existing API contracts retained. External images and fonts require internet access. This is a visual revision, not a certification of all assignment features. Production build and browser QA remain pending if dependencies cannot be installed.
