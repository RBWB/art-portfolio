# Art Portfolio — Sanity + Vercel

A minimalist art portfolio with a real backend: Sanity stores the artworks,
Vercel serverless functions handle reads/writes, and the frontend is one
static `index.html`. No framework, no build step for the frontend.

```
├── index.html                 the whole site (hero + gallery + admin UI)
├── api/
│   ├── login.js                POST — checks the password, issues a session token
│   ├── artworks.js             GET (list) / POST (create)
│   └── artworks/[id].js        DELETE
├── lib/
│   ├── sanityClient.js         shared Sanity client (server-side only)
│   └── auth.js                 signed-token helpers for admin auth
├── sanity-schema-artwork.js    optional — for use if you add a Sanity Studio later
├── package.json
├── vercel.json
└── .env.example
```

## How it works

- Anyone can `GET /api/artworks` — that's what the public gallery calls.
- `POST /api/login` checks the password against `ADMIN_PASSWORD` **on the
  server** and, if correct, returns a signed token (valid 6 hours).
- `POST /api/artworks` and `DELETE /api/artworks/:id` require that token in
  an `x-admin-token` header — the browser can't forge one without knowing
  `SESSION_SECRET`, which never leaves the server.
- Your Sanity **write token** also never reaches the browser — it lives only
  in the serverless functions.
- Uploaded files are sent to the browser as Base64, decoded server-side, and
  uploaded to Sanity's asset store. Pasted image URLs are stored as-is.

This is a meaningful upgrade over the old `localStorage` version: artworks
now show up for every visitor, on every device, immediately.

---

## 1. Create your Sanity project

You need a Sanity project + API token before anything else.

1. Install the CLI and run it once to create a project:
   ```
   npx sanity@latest init
   ```
2. When prompted:
   - Log in / create a free Sanity account.
   - Choose **"Create new project"**, give it any name.
   - Dataset name: `production` (or anything — just match it in your env vars later).
   - Template: choose **"Clean project with no predefined schema"**.
   - It may ask to set up a Studio folder — you can accept the default or
     cancel out once you have the project created; you don't need to run or
     deploy the Studio for this to work.
3. Note down your **Project ID** — shown in the terminal output, and also
   visible at [manage.sanity.io](https://manage.sanity.io) under your
   project's settings.
4. Create an API token:
   - Go to manage.sanity.io → your project → **API** → **Tokens** → **Add API token**.
   - Name it anything (e.g. "vercel-backend").
   - Permission: **Editor** (needs to create *and* delete documents, and
     upload assets).
   - Copy the token now — Sanity only shows it once.

## 2. Set up this project locally

```
cd art-portfolio-vercel
npm install
cp .env.example .env
```

Open `.env` and fill in:
- `SANITY_PROJECT_ID` — from step 1
- `SANITY_DATASET` — `production` (or whatever you chose)
- `SANITY_API_TOKEN` — the token from step 1
- `ADMIN_PASSWORD` — whatever you want visitors to enter under "Manage Store"
- `SESSION_SECRET` — any long random string, e.g. run `openssl rand -hex 32`

## 3. Run it locally (optional but recommended)

```
npm install -g vercel   # if you don't have the CLI yet
vercel dev
```

This runs both the static `index.html` and the `/api` functions locally,
using the values from `.env`. Visit the printed `localhost` URL, click
**Manage Store**, log in, and add a test artwork to confirm it works before
deploying.

## 4. Deploy to Vercel

**Option A — CLI**
```
vercel        # first deploy, follow the prompts
vercel --prod # promote to production
```

**Option B — GitHub**
1. Push this folder to a GitHub repo.
2. On [vercel.com](https://vercel.com) → **Add New Project** → import that repo.
3. Vercel auto-detects the `/api` functions and serves `index.html` as static — no build command needed.

Either way, **before or right after the first deploy**, add your environment
variables in the Vercel dashboard: Project → **Settings** → **Environment
Variables** → add all five from your `.env` (for Production, and Preview if
you want branch deploys to work too). Redeploy after adding them if the
first deploy happened before you set them.

## 5. Verify

- Visit your `*.vercel.app` URL.
- Click **Manage Store**, enter your password.
- Add an artwork (try both a file upload and a pasted URL).
- Open the same URL in a different browser or on your phone — the artwork
  should already be there, since it's now stored in Sanity, not the browser.

## Notes & limits

- **Upload size**: Vercel serverless functions cap request bodies at
  roughly 4.5MB, and Base64 inflates a file by about a third. The frontend
  blocks files over 3MB and suggests a hosted URL instead — for anything
  larger (or for genuinely public sharing), an ImgBB/Imgur link is usually
  simplest anyway.
- **Password security**: `ADMIN_PASSWORD` is checked server-side now (a real
  improvement over the old client-only check), but it's still a single
  shared password with no rate-limiting. Fine for a personal portfolio;
  if this ever needs to be bullet-proof, put real auth (e.g. Sanity's own
  user auth, or a proper auth provider) in front of the admin actions.
- **Deleting assets**: removing an artwork deletes its Sanity *document* but
  leaves the uploaded image file in your asset library. Harmless — Sanity
  can clean up unused assets later if you ever add a Studio.
- **Optional Sanity Studio**: `sanity-schema-artwork.js` is a drop-in schema
  if you want Sanity's own visual editor as a second way to manage artworks
  later. Not required for the site to function.
