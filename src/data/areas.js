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
