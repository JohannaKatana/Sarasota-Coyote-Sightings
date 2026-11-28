// All reading and writing of sightings goes through this file.
//
// Right now it uses the sample data plus the visitor's own browser storage
// (localStorage), so new reports only show up for the person who made them.
// When the Supabase database is connected, only the functions in this file
// need to change; the pages stay the same.

import { SAMPLE_SIGHTINGS } from './sampleSightings.js';

const STORAGE_KEY = 'scs-local-sightings';
const CONFIRM_KEY = 'scs-confirmations';

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked (private mode): the report still works for this visit.
  }
}

function allSightings() {
  const local = readLocal(STORAGE_KEY, []);
  const extraConfirms = readLocal(CONFIRM_KEY, {});
  return [...local, ...SAMPLE_SIGHTINGS]
    .map((s) => ({ ...s, confirmations: (s.confirmations ?? 0) + (extraConfirms[s.id] ? 1 : 0), confirmedByMe: !!extraConfirms[s.id] }))
    .sort((a, b) => new Date(b.seenAt) - new Date(a.seenAt));
}

/** Round coordinates (~110 m) so the public map never shows an exact home. */
export function publicLocation(s) {
  return { lat: Math.round(s.lat * 1000) / 1000, lng: Math.round(s.lng * 1000) / 1000 };
}

export async function getSightings() {
  return allSightings();
}

export async function getSighting(id) {
  return allSightings().find((s) => s.id === id) ?? null;
}

export async function addSighting(report) {
  const sighting = {
    ...report,
    id: 'local-' + Date.now().toString(36),
    createdAt: new Date().toISOString(),
    status: 'pending', // a moderator approves it before everyone can see it
    confirmations: 0,
  };
  const local = readLocal(STORAGE_KEY, []);
  writeLocal(STORAGE_KEY, [sighting, ...local]);
  return sighting;
}

export async function confirmSighting(id) {
  const confirms = readLocal(CONFIRM_KEY, {});
  confirms[id] = true;
  writeLocal(CONFIRM_KEY, confirms);
}

/** Distance in miles between two points. */
export function milesBetween(a, b) {
  const R = 3958.8;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Shrinks a photo in the browser before saving it, and drops its GPS data. */
export function resizePhoto(file, maxSize = 1200) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('That file could not be read as an image.'));
    };
    img.src = url;
  });
}
