import { useEffect, useState } from 'react';
import { getSightings } from '../data/sightingsService.js';

export default function useSightings() {
  const [sightings, setSightings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getSightings().then((data) => {
      if (active) {
        setSightings(data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return { sightings, loading };
}

export const DAY = 24 * 60 * 60 * 1000;

export function withinDays(sightings, days) {
  if (!days) return sightings;
  const cutoff = Date.now() - days * DAY;
  return sightings.filter((s) => new Date(s.seenAt).getTime() >= cutoff);
}

/** Newest reports first, by when they were submitted (not when the coyote was seen). */
export function byReported(sightings) {
  return [...sightings].sort((a, b) => new Date(b.createdAt || b.seenAt) - new Date(a.createdAt || a.seenAt));
}
