# Grand Case Flow

This project has been converted to a Next.js App Router application for Vercel deployment and now uses Neon Postgres for persistence.

## Stack

- Next.js App Router
- React 19
- Tailwind CSS 4
- Neon Postgres via `@neondatabase/serverless`
- Cookie-based auth backed by database users

## Local Setup

1. Install dependencies:
   `npm install`
2. Create `.env.local` from `.env.example`
3. Add your server-only values:
   `DATABASE_URL=...`
   `AUTH_SECRET=...`
4. Bootstrap the database:
   `npm run db:init`
5. Start the app:
   `npm run dev`

## Demo Seed Users

Running `npm run db:init` creates these workflow users with the password `password123`:

- `site@grandcity.com`
- `accounts@grandcity.com`
- `compliance@grandcity.com`
- `head@grandcity.com`
- `ops@grandcity.com`
- `ceo@grandcity.com`
- `admin@grandcity.com`

Change or remove these accounts before production use.

## Deploying To Vercel

1. Push the project to a Git repository.
2. Import it into Vercel.
3. Add `DATABASE_URL` and `AUTH_SECRET` in the Vercel project environment settings.
4. Run the bootstrap once against the same Neon database.
5. Deploy.

The app intentionally keeps `DATABASE_URL` server-side only and does not expose it to client code.
