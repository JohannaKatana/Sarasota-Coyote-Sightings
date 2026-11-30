// Sarasota County areas (cities, towns and Census-designated places) and a
// "which area is this point in?" helper. Boundaries: US Census Bureau
// TIGER/Line places (public domain), file at public/data/sarasota-areas.geojson.

export const OTHER_AREA = 'Other areas of Sarasota County';

let cache = null;

export function loadAreas() {
  if (!cache) {
    cache = fetch('/data/sarasota-areas.geojson')
      .then((r) => r.json())
      .then((geo) => geo.features.map((f) => ({ name: f.properties.name, polygons: toPolygons(f.geometry) })))
      .catch(() => {
        cache = null;
        return [];
      });
  }
  return cache;
}

function toPolygons(geometry) {
  return geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
}

// Ray-casting test: is [lng, lat] inside this ring?
function inRing(lng, lat, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function inPolygon(lng, lat, polygon) {
  const [outer, ...holes] = polygon;
  return inRing(lng, lat, outer) && !holes.some((h) => inRing(lng, lat, h));
}

/** Name of the area a point falls in, or OTHER_AREA if it isn't inside any. */
export function areaForPoint(areas, lat, lng) {
  const hit = areas.find((a) => a.polygons.some((p) => inPolygon(lng, lat, p)));
  return hit ? hit.name : OTHER_AREA;
}

// ---------- County boundaries (Sarasota + Manatee) ----------
// US Census Bureau cartographic boundaries, public/data/county-boundaries.geojson.

export const NEAR_SARASOTA = 'Near Sarasota County';
export const MANATEE = 'Manatee County';

let countyCache = null;

export function loadCounties() {
  if (!countyCache) {
    countyCache = fetch('/data/county-boundaries.geojson')
      .then((r) => r.json())
      .then((geo) => geo.features.map((f) => ({ name: f.properties.name, polygons: toPolygons(f.geometry), geometry: f.geometry })))
      .catch(() => {
        countyCache = null;
        return [];
      });
  }
  return countyCache;
}

function inCounty(counties, name, lat, lng) {
  const c = counties.find((x) => x.name === name);
  return !!c && c.polygons.some((p) => inPolygon(lng, lat, p));
}

/**
 * True when a pin is outside Sarasota County: inside Manatee County, or
 * outside both the county outline and every Sarasota community area.
 */
export function isOutsideSarasota(areas, counties, lat, lng) {
  if (!counties.length) return false;
  if (inCounty(counties, 'Manatee County', lat, lng)) return true;
  if (inCounty(counties, 'Sarasota County', lat, lng)) return false;
  return areas.length ? areaForPoint(areas, lat, lng) === OTHER_AREA : false;
}

/** True when a pin is inside Manatee County. */
export function isInManatee(counties, lat, lng) {
  return inCounty(counties, 'Manatee County', lat, lng);
}

/** The place name to show for a report. Any pin in Manatee County shows "Manatee County". */
export function placeFor(s, areas, counties) {
  if (isInManatee(counties, s.lat, s.lng)) return MANATEE;
  const typed = (s.neighborhood || '').trim();
  const generic = !typed || /^sarasota county$/i.test(typed);
  if (generic && isOutsideSarasota(areas, counties, s.lat, s.lng)) return NEAR_SARASOTA;
  return typed || 'Sarasota County';
}

/** Headline for a report page: "Near Southgate", or "Near Sarasota County". */
export function headlineFor(place) {
  return /^near /i.test(place) || place === MANATEE ? place : `Near ${place}`;
}
