// Vercel serverless function: a cached copy of FWC's Sarasota coyote reports.
// The site only uses this if the browser can't reach FWC directly.
import { fwcQueryUrl, simplifyFwc } from '../src/data/fwcService.js';

export default async function handler(req, res) {
  try {
    const r = await fetch(fwcQueryUrl());
    const json = await r.json();
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    res.status(200).json(simplifyFwc(json));
  } catch {
    res.status(502).json([]);
  }
}
