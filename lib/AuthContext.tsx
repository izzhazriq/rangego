import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getProfile, updateProfile } from './api';
import { isDemoMode, supabase } from './supabase';

export interface AuthUser {
  id: string;
  email: string;
}

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string, phone: string) => Promise<{ needsConfirmation: boolean }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);
const DEMO_USER = 'rangego.demo.user';

function validate(email: string, password: string) {
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Enter a valid email address.');
  if (password.length < 6) throw new Error('Password must be at least 6 characters.');
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoMode || !supabase) {
      AsyncStorage.getItem(DEMO_USER)
        .then((raw) => setUser(raw ? (JSON.parse(raw) as AuthUser) : null))
        .finally(() => setLoading(false));
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user;
      setUser(u ? { id: u.id, email: u.email ?? '' } : null);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user;
      setUser(u ? { id: u.id, email: u.email ?? '' } : null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    email = email.trim().toLowerCase();
    validate(email, password);
    if (isDemoMode || !supabase) {
      // Demo mode: any valid email and password signs in on this device.
      const u = { id: `demo-${email}`, email };
      await AsyncStorage.setItem(DEMO_USER, JSON.stringify(u));
      setUser(u);
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
  }, []);

  const signUp = useCallback(async (email: string, password: string, fullName: string, phone: string) => {
    email = email.trim().toLowerCase();
    validate(email, password);
    if (!fullName.trim()) throw new Error('Enter your name.');
    if (isDemoMode || !supabase) {
      const u = { id: `demo-${email}`, email };
      await AsyncStorage.setItem(DEMO_USER, JSON.stringify(u));
      const profile = await getProfile(u.id, email);
      await updateProfile({ ...profile, full_name: fullName.trim(), phone: phone.trim() });
      setUser(u);
      return { needsConfirmation: false };
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName.trim(), phone: phone.trim() } },
    });
    if (error) throw new Error(error.message);
    return { needsConfirmation: !data.session };
  }, []);

  const signOut = useCallback(async () => {
    if (isDemoMode || !supabase) {
      await AsyncStorage.removeItem(DEMO_USER);
      setUser(null);
      return;
    }
    await supabase.auth.signOut();
  }, []);

  const value = useMemo(() => ({ user, loading, signIn, signUp, signOut }), [user, loading, signIn, signUp, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
