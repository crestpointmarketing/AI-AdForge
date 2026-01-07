import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.48.1';

// 1. Safe Storage Adapter
// Supabase's default localStorage usage can crash if storage is disabled/full.
// We define a custom adapter that fails gracefully.
const safeLocalStorage = {
  getItem: (key: string): string | null => {
    try {
      if (typeof localStorage !== 'undefined') {
        return localStorage.getItem(key);
      }
    } catch (e) {
      console.warn('Supabase SafeStorage: Failed to get item', e);
    }
    return null;
  },
  setItem: (key: string, value: string): void => {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, value);
      }
    } catch (e) {
      console.warn('Supabase SafeStorage: Failed to set item', e);
    }
  },
  removeItem: (key: string): void => {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(key);
      }
    } catch (e) {
      console.warn('Supabase SafeStorage: Failed to remove item', e);
    }
  },
};

// 2. Configuration Retrieval (Client-Side ONLY)
const localUrl = safeLocalStorage.getItem('sb_url');
const localKey = safeLocalStorage.getItem('sb_key');

// 3. Determine Credentials
// Priority: LocalStorage > Hardcoded Default > Placeholder
const defaultUrl = 'https://ipiieusklukknebojcyk.supabase.co';
const defaultKey = 'sb_publishable_lCXkHWgm2HL6pOQCCgc3ew_4MsQl1h3';

let targetUrl = (localUrl && localUrl.trim()) || defaultUrl;
let targetKey = (localKey && localKey.trim()) || defaultKey;

// 4. Sanity Check
if (!targetUrl.startsWith('http')) {
    targetUrl = 'https://placeholder.supabase.co';
}

// 5. Initialize Client
let client;
try {
  client = createClient(targetUrl, targetKey, {
    auth: {
      storage: safeLocalStorage,
      persistSession: true, // We try to persist, but our adapter handles errors
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });
} catch (error) {
  console.error("Supabase Initialization Error:", error);
  // Fallback client to prevent white screen of death
  client = {
    auth: {
      getSession: async () => ({ data: { session: null }, error: { message: "Initialization failed" } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      signInWithOtp: async () => ({ error: { message: "Supabase client is offline." } }),
      signOut: async () => ({}),
    },
    from: () => ({
      select: () => ({
        eq: () => ({
          order: async () => ({ data: [], error: { message: "Database unreachable" } })
        })
      })
    })
  } as any;
}

export const supabase = client;

// 6. Helpers
export const isConfigured = () => {
    // A project is configured if it's not using placeholder values OR the new default values.
    // For simplicity, we check against the placeholder, as the defaults are now the primary mode.
    return targetUrl !== 'https://placeholder.supabase.co' && targetKey !== 'placeholder';
};

export const clearSupabaseConfig = () => {
    safeLocalStorage.removeItem('sb_url');
    safeLocalStorage.removeItem('sb_key');
    // Force reload
    window.location.href = window.location.origin;
};