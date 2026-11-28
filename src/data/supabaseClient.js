import { createClient } from '@supabase/supabase-js';

// These two values come from Supabase → Project Settings → API (or "API Keys").
// Set them in Vercel → Settings → Environment Variables, and locally in a
// file called .env.local (see .env.example). The publishable/anon key is
// designed to be public; never put the secret/service_role key here.
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = url && key ? createClient(url, key) : null;

/** True when the site is connected to the real database. */
export const isLive = !!supabase;
