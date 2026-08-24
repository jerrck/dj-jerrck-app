# DJ JERRCK — Song Request App

A mobile-first live song request system: audience members search and request
songs (with optional tips), and you manage everything in real time from a
private dashboard.

## Stack
- **Frontend/Backend:** Next.js 14 (App Router), deployed on Vercel
- **Database/Auth/Realtime:** Supabase (Postgres)
- **Song search:** Spotify Web API
- **Tips:** Stripe Checkout
- **QR codes:** generated client-side, no external service

## 1. Set up Supabase
1. Create a project at supabase.com.
2. Go to **SQL Editor**, paste the contents of `supabase/schema.sql`, and run it.
   This creates all tables, the `request_status`/`tip_status` enums, indexes,
   Row Level Security policies, the duplicate-request guard, and a trigger
   that auto-creates your `djs` row when you sign up.
3. Go to **Authentication > Users** and create yourself a user (email +
   password) — this is how you'll log into the dashboard. The trigger will
   automatically create a matching row in `djs`.
4. Copy your Project URL, anon public key, and service_role key from
   **Project Settings > API** into `.env.local` (see step 4 below).

## 2. Set up Spotify
1. Go to developer.spotify.com/dashboard, log in, and click **Create app**.
2. Any redirect URI works (we only use Client Credentials, no user login).
3. Copy the **Client ID** and **Client Secret** into `.env.local`.

## 3. Set up Stripe
1. Create a Stripe account (or use your existing one) at dashboard.stripe.com.
2. Copy your **Secret key** from **Developers > API keys** into `.env.local`.
3. Once deployed, go to **Developers > Webhooks**, add an endpoint pointing
   to `https://your-domain.com/api/webhooks/stripe`, and select the
   `checkout.session.completed` and `checkout.session.expired` events.
   Copy the **Signing secret** into `STRIPE_WEBHOOK_SECRET`.

## 4. Environment variables
Copy `.env.example` to `.env.local` and fill in all values from steps 1–3,
plus `NEXT_PUBLIC_APP_URL` (your deployed domain, e.g.
`https://requests.djjerrck.com`).

## 5. Run locally
```bash
npm install
npm run dev
```
Visit `http://localhost:3000/dashboard/login` to sign in, create an event,
and get its `/e/[slug]` link. Visit that link in another tab/phone to test
the audience flow.

## 6. Deploy
1. Push this repo to GitHub.
2. Import it into Vercel (vercel.com/new).
3. Add all the same environment variables in Vercel's project settings.
4. Deploy. Point your subdomain (e.g. `requests.djjerrck.com`) at Vercel via
   your DNS provider (Vercel walks you through the CNAME/A record).
5. Go back to Stripe and finish the webhook setup from step 3 now that you
   have a real deployed URL.

## 7. Add it to Squarespace
The recommended approach (simpler and more reliable on mobile than nesting
an iframe) is a **button/link + QR code**:

- Add a **Button Block** on your Squarespace site linking to
  `https://requests.djjerrck.com` (or directly to a specific event's URL).
- Each event's dashboard page shows a QR code and copyable link you can
  print, display on a stand, or drop into a slide at the event — this works
  independent of Squarespace and of venue wifi (as long as guests have
  cellular data).

If you'd rather embed it directly on a page, `next.config.js` already sends
the headers needed to allow that: add a **Code Block** to your Squarespace
page with:
```html
<iframe src="https://requests.djjerrck.com/e/YOUR-EVENT-SLUG"
        style="width:100%; height:100vh; border:none;"></iframe>
```

## How it all fits together
- **Audience page** (`/e/[slug]`): public, no login. Reads the event by slug,
  lets guests search Spotify, fill out the request, optionally tip via
  Stripe Checkout, and see a confirmation screen. A random ID is stored in
  the browser's localStorage to block accidental duplicate submissions of
  the same song.
- **Dashboard** (`/dashboard`): protected by Supabase Auth + middleware.
  Lists your events, lets you create new ones, and each event page shows a
  live-updating (Supabase Realtime) request feed with search, sort, status
  actions, and running totals.
- **Database**: two main tables, `events` and `requests`, with Row Level
  Security so the public can only insert requests into *your* active events
  and only see events/requests you've explicitly chosen to expose — while
  you can manage everything through the authenticated dashboard.

## Customizing later
- **Colors:** `tailwind.config.js` — the whole purple/dark palette lives
  there as named tokens (`purple`, `bg`, `bg-surface`, etc.), so re-theming
  is a one-file change.
- **Logo:** drop your logo file into `/public` and reference it in
  `app/layout.tsx` / the dashboard nav — not wired in yet since this was
  scaffolded before the final asset was in hand.
- **Suggested tip amounts, min tip, welcome message, toggles:** all editable
  live per-event from the dashboard's Settings panel — no code changes
  needed.
