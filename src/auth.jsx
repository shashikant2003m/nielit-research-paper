import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from './supabaseClient.js';

// Email of the admin account you create in Supabase (Authentication > Users)
const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL;

const AuthContext = createContext(null);

// The role is stored by the server in app_metadata, so users cannot change it themselves
const isAdminSession = (session) => session?.user?.app_metadata?.role === 'admin';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(!supabase);

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Returns an error message, or null on success
  const login = useCallback(async (id, password) => {
    if (!supabase) return 'Supabase is not connected. Check your .env file and restart.';
    const raw = id.trim();
    let email = null;
    if (raw.includes('@')) email = raw;
    else if (raw.toLowerCase() === 'admin') {
      if (!ADMIN_EMAIL) return 'Admin email is not set. Add VITE_ADMIN_EMAIL to your .env file and restart.';
      email = ADMIN_EMAIL;
    }
    if (!email) return 'Login ID or password is incorrect.';

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        if (/invalid login credentials/i.test(error.message)) return 'Login ID or password is incorrect.';
        if (/email not confirmed/i.test(error.message))
          return 'This account’s email is not confirmed. In Supabase, open the user and confirm it.';
        return error.message;
      }
      if (!isAdminSession(data.session)) {
        await supabase.auth.signOut();
        return 'This account does not have admin access.';
      }
      setSession(data.session);
      return null;
    } catch {
      return 'Network problem. Check your internet connection and try again.';
    }
  }, []);

  const logout = useCallback(async () => {
    if (supabase) {
      try { await supabase.auth.signOut(); } catch { /* ignore */ }
    }
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({ isAuthed: isAdminSession(session), ready, login, logout }),
    [session, ready, login, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
