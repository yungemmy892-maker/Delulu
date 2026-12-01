# DELU — Internship Programme

## Run it locally (3 steps)
1. `npm install`
2. `npm run dev`
3. Open http://localhost:3000/admin — the first time, it asks you to **create the first admin**. Then sign in.

Add more admins in **Admin → Team**. Each person gets their own login; sessions last 7 days.

## What admins can do
- **Applications** — review, set status, search, export CSV
- **Blog** — write, publish, save drafts, edit, delete (public at `/blog`)
- **Announcement** — set the cohort headline, application deadline and start date shown on the homepage
- **Team** — add or remove admins

All data is stored in `.data/*.json` (git-ignored). Back this folder up. To host online, use a server with a persistent disk
(Railway, Fly, Render, VPS) and set `DATA_DIR` to that volume; on Vercel swap `src/lib/store.ts` for a database.
