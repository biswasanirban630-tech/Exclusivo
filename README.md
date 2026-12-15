# Gaming Exclusive Tracker – IMDb & MocTale-Style Gaming Hub

A modern, responsive web application built with **HTML5**, **CSS3**, **ES6+ JavaScript modules**, **Node.js Serverless APIs**, and **LocalStorage** to discover console exclusives, compare platforms, track prices/subscriptions, and rate games using a **MocTale / IMDb-style 4-verdict system** (**Enjoyed**, **Intense**, **Timepass**, **Skip It**).

## Features

- **MocTale / IMDb-Style Game Ratings & Consensus**:
  - Rate any game as **Enjoyed**, **Intense**, **Timepass**, or **Skip It** with an animated 4-segment community meter, 10-point IMDb-style Community Score, and optional player reviews.
  - **Community Ratings Leaderboard**: Filter by verdict consensus or your own rated games, and sort by Community Score, total votes, Enjoyed %, or Intense %.
- **No-Database Node.js Backend (`api/` + `lib/ratingsStore.js`)**:
  - Uses an in-memory Node.js backend store pre-seeded with curated community votes & sample reviews, paired with browser `localStorage` so your personal votes remain visible across sessions.
  - Ready for **Vercel** deployment via `vercel.json` and `/api/*` serverless functions.
- **Dashboard, Platform Hubs, Pricing, Upcoming Calendar & News**:
  - Dedicated pages for **Xbox Series X/S**, **PlayStation 5**, and **Nintendo Switch**, Exclusives Explorer, Pricing & Subscription Matrix (Game Pass, PS Plus, NSO), Upcoming Releases Calendar, Confirmed vs. Rumor News Radar, Compare Hub, and Personal Watchlist/Price Alerts.

## Running Locally

```bash
node scripts/dev-server.mjs
# or: npm start
```

Open `http://127.0.0.1:4173` in your browser.

## Deploying to Vercel

This project includes `vercel.json` and serverless functions in `api/`:
- `GET /api/health`
- `GET /api/games`
- `GET /api/ratings` & `POST /api/ratings`

Push the repository to GitHub and import into Vercel (Framework Preset: **Other** / Root Directory: `.`), or run `vercel`. Note that because no external database is configured, Vercel serverless memory resets on cold starts while each user's personal votes remain saved in their browser's `localStorage`.
