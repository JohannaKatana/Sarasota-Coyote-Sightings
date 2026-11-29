// Turns a typed address into map coordinates using OpenStreetMap's free
// Nominatim service. Sarasota County results come first.
// Usage policy: light use only (no search-as-you-type), max ~1 request/second.

const SARASOTA_VIEWBOX = '-82.85,27.65,-82.05,26.90'; // west,north,east,south
const FLORIDA = { minLat: 24, maxLat: 31.5, minLng: -88, maxLng: -79.5 };

async function search(query, bounded) {
  const params = new URLSearchParams({
    q: query,
    format: 'jsonv2',
    addressdetails: '1',
    limit: '1',
    countrycodes: 'us',
    viewbox: SARASOTA_VIEWBOX,
    bounded: bounded ? '1' : '0',
  });
  const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error('Address search isn’t available right now. Tap the map instead.');
  const [hit] = await res.json();
  return hit ?? null;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Looks inside Sarasota County first. Only if nothing matches there does it
 * search more widely (still Florida only), e.g. for Manatee County addresses.
 */
export async function geocodeAddress(query) {
  let hit = await search(query, true);
  if (!hit) {
    await wait(1100); // stay within OpenStreetMap's one-request-per-second limit
    hit = await search(query, false);
  }
  if (!hit) return null;

  const lat = parseFloat(hit.lat);
  const lng = parseFloat(hit.lon);
  if (lat < FLORIDA.minLat || lat > FLORIDA.maxLat || lng < FLORIDA.minLng || lng > FLORIDA.maxLng) return null;

  const a = hit.address || {};
  return {
    lat,
    lng,
    neighborhood: a.neighbourhood || a.suburb || a.hamlet || a.village || a.town || a.city || '',
  };
}
