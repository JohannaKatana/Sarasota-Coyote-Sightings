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
| Saving and loading sightings (swap in Supabase here) | `src/data/sightingsService.js` |
| Pages | `src/pages/` |
| Shared pieces (header, footer, map, report row) | `src/components/` |
| Hero photo and thumbnails | `public/images/` |

## Current status

- Shows sample reports. New reports are saved only in the visitor's own browser
  until the database (Supabase) is connected.
- Reports are anonymous by default; map locations are rounded to about a block;
  photos are resized in the browser, which also strips their GPS data.

## Put it online (Vercel)

1. Push this folder to a GitHub repository.
2. At vercel.com, choose **Add New → Project**, import the repository and click **Deploy**
   (Vercel detects Vite automatically). `vercel.json` makes page links like `/map` work.
3. Later, under **Settings → Domains**, add `sarasotacoyotesightings.com`.

## Next steps

- Connect Supabase: a `sightings` table, photo storage, and an admin page to approve reports.
- Spam protection on the report form (e.g. Cloudflare Turnstile).
- Optional: email alerts for a neighborhood.
