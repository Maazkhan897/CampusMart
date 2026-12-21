# CampusMart
COMSATS CSC337 Advanced Web Technologies semester project. Next.js App Router, TypeScript, Drizzle and PostgreSQL.
## Local setup
On Windows, double-click START-CAMPUSMART.cmd to initialize the local project and run the development server. Open http://localhost:3000. The manual commands below are equivalent.
Use Node.js 22+ and npm. Run commands from this directory.
1. `npm install`
2. Copy `.env.example` to `.env.local`, replacing both secrets with random values.
3. Run `npm run db:start` in one terminal. It starts a real local PostgreSQL instance on port 15432. Alternatively use your own PostgreSQL server and set DATABASE_URL.
4. Run `npm run db:seed` in another terminal. The migrations and seed are idempotent for a fresh database.
5. Run `npm run dev` and open http://localhost:3000.
Production locally: `npm run build` then `npm start`.
## Demo accounts
All seeded accounts use password `Campus123!`.
- buyer@campusmart.test
- vendor@campusmart.test
- admin@campusmart.test
New vendor registrations require admin approval.
## Checks
`npm run lint`, `npm run typecheck`, `npm test`, `npm run test:concurrency`, `npm run db:benchmark`.
For browser tests run `npx playwright install chromium`, build, then `npm run test:e2e`.
## Environment
DATABASE_URL, SESSION_SECRET, REVALIDATE_SECRET, NEXT_PUBLIC_SITE_URL. Keep secret values out of Git. Use HTTPS in production.
Production deployment requires a PostgreSQL database, persistent uploads volume and HTTPS. Public URL pending hosting access.
Product photography: Unsplash (downloaded locally); Inter font via Fontsource.
AI assistance: substantial source code and draft documentation generated with Codex. Review and understand before submitting.

## Docker host
Copy environment values into a private `.env` for Docker Compose. Add POSTGRES_PASSWORD (URL-safe random string), SESSION_SECRET, REVALIDATE_SECRET and set NEXT_PUBLIC_SITE_URL to your public HTTPS URL. Run `docker compose up --build -d` on a Docker host; the web container seeds, builds and starts against the PostgreSQL service. Put an HTTPS reverse proxy in front of port 3000. The local embedded database is only for development.
