# DELU — Internship Programme

## Run it
1. `npm install`   (delete any old `.next` folder first)
2. `npm run dev`
3. Public site: http://localhost:3000 · Admin: http://localhost:3000/admin (sign in; the very first run creates the first admin)

## How registration works (2 steps)
1. **/apply** – details (name, email, country, city, how they heard, motivation, terms agreement)
2. **/checkout** – pay the fee (or confirm, if the fee is 0). Then a **receipt** (if paid) and a designed **welcome email** are sent, and admins get a push alert.

Set the fee in **Admin → Payments**. Fee `0` = free registration. Online payments need `PAYSTACK_SECRET_KEY`; emails need `RESEND_API_KEY`.
Bank transfers: add your bank details in Payments, then press **Mark as paid** on the applicant after verifying.

## Your own motion graphics
Drop a file into `public/graphics/` named `hero.*`, `apply.*` or `checkout.*` (.json, .lottie, .mp4, .webm, .gif, .webp, .png, .svg). It's fitted and centred automatically. See `public/graphics/README.txt`.

## Structure
- `src/app/(site)` + `site.css` – public website (everything scoped under `.site`)
- `src/app/admin` + `admin.css` – admin area (everything scoped under `.adm`)
- Data lives in `.data/` (back it up). Host on a server with a persistent disk, not Vercel.
Legal pages (`/terms`, `/privacy`, `/cookies`) are templates — have a lawyer review them, especially refunds.
