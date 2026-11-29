// Turns a typed address into map coordinates using OpenStreetMap's free
// Nominatim service. Results are biased toward Sarasota County.
// Usage policy: light use only (no search-as-you-type), max ~1 request/second.

const SARASOTA_VIEWBOX = '-82.85,27.65,-82.05,26.90'; // west,north,east,south
const FLORIDA = { minLat: 24, maxLat: 31.5, minLng: -88, maxLng: -79.5 };

export async function geocodeAddress(query) {
  const params = new URLSearchParams({
    q: query,
    format: 'jsonv2',
    addressdetails: '1',
    limit: '1',
    countrycodes: 'us',
    viewbox: SARASOTA_VIEWBOX,
    bounded: '0',
  });
  const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error('Address search isn’t available right now. Tap the map instead.');
  const [hit] = await res.json();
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
