// All reading and writing of sightings goes through this file.
//
// When Supabase is connected (see supabaseClient.js), reports are saved to the
// database and only approved ones appear publicly. Without it, the site shows
// sample data. Either way, a visitor's own pending reports are remembered in
// their browser so they can see what they submitted while it awaits review.

import { SAMPLE_SIGHTINGS } from './sampleSightings.js';
import { supabase, isLive } from './supabaseClient.js';
import { notifyNewReport } from './notify.js';
import { loadAreas, loadCounties, placeFor } from './areas.js';

const MY_REPORTS_KEY = 'scs-my-reports';
const CONFIRM_KEY = 'scs-confirmations';
const PHOTO_BUCKET = 'sighting-photos';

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
    // Storage full or blocked (private mode): the report still goes through.
  }
}

// Database rows use snake_case; the pages use camelCase.
export function fromRow(r) {
  return {
    id: r.id,
    createdAt: r.created_at,
    seenAt: r.seen_at,
    lat: r.lat,
    lng: r.lng,
    neighborhood: r.neighborhood ?? '',
    type: r.type,
    count: r.count,
    notes: r.notes ?? '',
    photo: r.photo_url ?? null,
    anonymous: r.anonymous,
    reporterName: r.reporter_name ?? '',
    behavior: r.behavior ?? null,
    email: r.email ?? '',
    status: r.status ?? 'approved',
    confirmations: r.confirmations ?? 0,
  };
}

async function fetchPublished() {
  if (!isLive) return SAMPLE_SIGHTINGS;
  const { data, error } = await supabase.from('public_sightings').select('*').order('seen_at', { ascending: false }).limit(2000);
  if (error) {
    console.error('Could not load sightings', error);
    return [];
  }
  return data.map(fromRow);
}

const MY_REPORT_DAYS = 7; // how long a reporter sees their own pending report

/**
 * This browser's own pending reports. Drops ones that are now published,
 * older than a week, or (when an admin is signed in) already rejected/deleted.
 */
async function myPendingReports(publishedIds) {
  const cutoff = Date.now() - MY_REPORT_DAYS * 24 * 60 * 60 * 1000;
  let mine = readLocal(MY_REPORTS_KEY, []).filter(
    (s) => !publishedIds.has(s.id) && new Date(s.createdAt).getTime() >= cutoff
  );
  if (isLive && mine.length) {
    const { data: session } = await supabase.auth.getSession();
    if (session?.session) {
      // Admins can read review status: keep only reports still waiting for review.
      const { data, error } = await supabase.from('sightings').select('id,status').in('id', mine.map((s) => s.id));
      if (!error && data) {
        const stillPending = new Set(data.filter((r) => r.status === 'pending').map((r) => r.id));
        mine = mine.filter((s) => stillPending.has(s.id));
      }
    }
  }
  writeLocal(MY_REPORTS_KEY, mine);
  return mine;
}

async function withMine(published) {
  const confirms = readLocal(CONFIRM_KEY, {});
  const publishedIds = new Set(published.map((s) => s.id));
  // My reports that haven't been approved yet (approved ones already come from the database).
  const myPending = await myPendingReports(publishedIds);
  return [...myPending, ...published]
    .map((s) => ({
      ...s,
      confirmations: s.confirmations + (!isLive && confirms[s.id] ? 1 : 0),
      confirmedByMe: !!confirms[s.id],
    }))
    .sort((a, b) => new Date(b.seenAt) - new Date(a.seenAt));
}

/** Round coordinates (~110 m) so the public map never shows an exact home. */
export function publicLocation(s) {
  return { lat: Math.round(s.lat * 1000) / 1000, lng: Math.round(s.lng * 1000) / 1000 };
}

export async function getSightings() {
  const [list, areas, counties] = await Promise.all([fetchPublished().then(withMine), loadAreas(), loadCounties()]);
  return list.map((s) => ({ ...s, place: placeFor(s, areas, counties) }));
}

export async function getSighting(id) {
  return (await getSightings()).find((s) => s.id === id) ?? null;
}

async function dataUrlToBlob(dataUrl) {
  const res = await fetch(dataUrl);
  return res.blob();
}

function newId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export async function addSighting(report) {
  const id = newId();
  let photoUrl = null;

  if (isLive && report.photo) {
    const blob = await dataUrlToBlob(report.photo);
    const path = `${id}.jpg`;
    const { error: upErr } = await supabase.storage.from(PHOTO_BUCKET).upload(path, blob, { contentType: 'image/jpeg' });
    if (upErr) throw new Error('Your photo could not be uploaded. Try again, or submit without it.');
    photoUrl = supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
  }

  if (isLive) {
    const row = {
      id,
      seen_at: report.seenAt,
      lat: report.lat,
      lng: report.lng,
      neighborhood: report.neighborhood || null,
      type: report.type,
      count: report.count,
      notes: report.notes || null,
      photo_url: photoUrl,
      anonymous: report.anonymous,
      reporter_name: report.anonymous ? null : report.reporterName || null,
      email: report.email || null,
      behavior: report.behavior || null,
    };
    let { error } = await supabase.from('sightings').insert(row);
    // Before supabase/migration-002-behavior.sql is run, the database has no
    // "behavior" column; save the report without it rather than failing.
    if (error && /behavior/i.test(`${error.message} ${error.details ?? ''}`)) {
      const { behavior, ...rest } = row;
      ({ error } = await supabase.from('sightings').insert(rest));
    }
    if (error) {
      console.error(error);
      throw new Error('Your report could not be saved. Please check your connection and try again.');
    }
    notifyNewReport({ ...report, photoUrl });
  }

  // Keep a copy in this browser so the reporter sees it while it's pending.
  // Emails are never stored in the browser copy.
  const mine = {
    ...report,
    id,
    email: '',
    photo: photoUrl ?? report.photo,
    createdAt: new Date().toISOString(),
    status: 'pending',
    confirmations: 0,
  };
  const existing = readLocal(MY_REPORTS_KEY, []).slice(0, 19);
  writeLocal(MY_REPORTS_KEY, [mine, ...existing]);
  return mine;
}

export async function confirmSighting(id) {
  const confirms = readLocal(CONFIRM_KEY, {});
  if (confirms[id]) return;
  if (isLive) {
    const { error } = await supabase.rpc('confirm_sighting', { sighting_id: id });
    if (error) throw error;
  }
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

/** Shrinks a photo in the browser before saving it, which also drops its GPS data. */
export function resizePhoto(file, maxSize = 1600) {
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
      reject(new Error('That file could not be read as an image. Try a JPEG or PNG photo.'));
    };
    img.src = url;
  });
}

// ---------- Admin (review queue) ----------

export async function adminListReports(status) {
  const { data, error } = await supabase
    .from('sightings')
    .select('*')
    .eq('status', status)
    .order(status === 'pending' ? 'created_at' : 'reviewed_at', { ascending: status === 'pending' })
    .limit(200);
  if (error) throw error;
  return data.map(fromRow);
}

export async function adminSetStatus(id, status) {
  const { error } = await supabase.from('sightings').update({ status, reviewed_at: new Date().toISOString() }).eq('id', id);
  if (error) throw error;
}

/** Admin: swap a report's photo (or remove it with dataUrl = null). */
export async function adminReplacePhoto(sighting, dataUrl) {
  let photoUrl = null;
  if (dataUrl) {
    const blob = await dataUrlToBlob(dataUrl);
    const path = `${sighting.id}-${Date.now().toString(36)}.jpg`;
    const { error: upErr } = await supabase.storage.from(PHOTO_BUCKET).upload(path, blob, { contentType: 'image/jpeg' });
    if (upErr) throw upErr;
    photoUrl = supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
  }
  const { error } = await supabase.from('sightings').update({ photo_url: photoUrl }).eq('id', sighting.id);
  if (error) throw error;
  // Tidy up: remove the old file from storage
  if (sighting.photo?.includes(`/${PHOTO_BUCKET}/`)) {
    const oldPath = sighting.photo.split(`/${PHOTO_BUCKET}/`)[1];
    await supabase.storage.from(PHOTO_BUCKET).remove([oldPath]);
  }
}

export async function adminDelete(sighting) {
  if (sighting.photo?.includes(`/${PHOTO_BUCKET}/`)) {
    const path = sighting.photo.split(`/${PHOTO_BUCKET}/`)[1];
    await supabase.storage.from(PHOTO_BUCKET).remove([path]);
  }
  const { error } = await supabase.from('sightings').delete().eq('id', sighting.id);
  if (error) throw error;
}
