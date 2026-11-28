# Sarasota Coyote Sightings

A community website for reporting and mapping coyote sightings in Sarasota County, Florida.
Built with React (Vite), React Router and Leaflet + OpenStreetMap.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run dev
```

Then open the address it prints (usually http://localhost:5173).

## Where things live

| What | File |
| --- | --- |
| Colors and fonts (change the whole look here) | `src/styles/theme.css` |
| Layout and component styles | `src/styles/global.css` |
| Report types ("Just saw it", "Pet encounter"…) | `src/data/reportTypes.js` |
| Sample sightings shown before the database is connected | `src/data/sampleSightings.js` |
| Saving and loading sightings | `src/data/sightingsService.js` |
| Database setup script | `supabase/setup.sql` |
| Admin review page | `src/pages/AdminPage.jsx` (at `/admin`) |
| Pages | `src/pages/` |
| Shared pieces (header, footer, map, report row) | `src/components/` |
| Hero photo and thumbnails | `public/images/` |

## How it works

- Without database settings the site runs on sample data (a "Preview version" banner shows).
- With Supabase connected, reports are saved as **pending**. An admin approves them at
  `/admin` (email sign-in link) before they appear on the public map.
- The public only sees approved reports, with locations rounded to about a block and
  no emails. Reports are anonymous by default. Photos are resized in the browser,
  which also strips their GPS data.

## Connect Supabase

1. Create a project at supabase.com.
2. Open **SQL Editor → New query**, paste `supabase/setup.sql`, change the admin email on
   its last line to yours, and click **Run**.
3. In **Authentication → URL Configuration**, set **Site URL** to the live site
   (e.g. `https://sarasota-coyote-sightings.vercel.app`) and add `https://*.vercel.app/admin`
   and `http://localhost:5173/admin` under **Redirect URLs**.
4. Copy the **Project URL** and the **publishable (anon) key** from **Project Settings → API Keys**.
5. In Vercel → **Settings → Environment Variables**, add `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY`, then redeploy. Locally, put them in `.env.local` (see `.env.example`).

Never put the **secret / service_role** key in this project.

## Put it online (Vercel)

1. Push this folder to a GitHub repository.
2. At vercel.com, choose **Add New → Project**, import the repository and click **Deploy**
   (Vercel detects Vite automatically). `vercel.json` makes page links like `/map` work.
3. Later, under **Settings → Domains**, add `sarasotacoyotesightings.com`.

## Next steps

- Spam protection on the report form (e.g. Cloudflare Turnstile).
- Optional: email alerts for a neighborhood.
