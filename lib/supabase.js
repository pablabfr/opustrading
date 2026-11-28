"use client";

// The URL and publishable key are public by design. Data is protected by the
// row-level security rules in supabase/setup.sql: each person can only ever
// see or change their own watchlist, and nobody has admin access from the site.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const accountsEnabled = Boolean(url && key);

let clientPromise = null;

/**
 * Loads the login library only when it's actually needed (someone signs in, or is
 * already signed in). Most visitors never download it, which keeps the site fast.
 */
export function loadSupabase() {
  if (!accountsEnabled || typeof window === "undefined") return Promise.resolve(null);
  if (!clientPromise) {
    clientPromise = import("@supabase/supabase-js").then(({ createClient }) =>
      createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
    );
  }
  return clientPromise;
}

/** True if this browser has a saved sign-in, or has just arrived from an email link. */
export function hasAuthState() {
  try {
    if (/access_token=|type=recovery|error_description=/.test(window.location.hash)) return true;
    if (/[?&]code=/.test(window.location.search)) return true;
    return Object.keys(localStorage).some((k) => k.startsWith("sb-") && k.endsWith("-auth-token"));
  } catch {
    return false;
  }
}

/** Ask the account system to start up (e.g. when the sign-in window opens). */
export const AUTH_NEEDED = "ot-auth-needed";
export function requestAuth() {
  window.dispatchEvent(new Event(AUTH_NEEDED));
}
