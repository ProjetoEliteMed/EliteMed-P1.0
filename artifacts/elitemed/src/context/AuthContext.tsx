import {
  createContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { onAuthStateChange, getSession } from '@/lib/auth';
import { getSupabase } from '@/lib/supabase';
import type { Profile } from '@/types/profile';

// ── Tipos ─────────────────────────────────────────────────────
interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  profileLoading: boolean;
  isAuthenticated: boolean;
  supabaseReady: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ── Busca o perfil na tabela 'profiles' ───────────────────────
async function fetchProfile(userId: string): Promise<Profile | null> {
  try {
    const { data, error } = await getSupabase()
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error || !data) return null;
    return data as Profile;
  } catch {
    return null;
  }
}

// ── Provider ──────────────────────────────────────────────────
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser]               = useState<User | null>(null);
  const [session, setSession]         = useState<Session | null>(null);
  const [profile, setProfile]         = useState<Profile | null>(null);
  const [loading, setLoading]         = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [supabaseReady, setSupabaseReady]   = useState(true);

  // Carrega o perfil sempre que o userId muda
  useEffect(() => {
    if (!user) {
      setProfile(null);
      return;
    }

    let cancelled = false;
    setProfileLoading(true);

    fetchProfile(user.id).then((p) => {
      if (!cancelled) {
        setProfile(p);
        setProfileLoading(false);
      }
    });

    return () => { cancelled = true; };
  }, [user?.id]);

  useEffect(() => {
    let listenerUnsub: (() => void) | null = null;

    async function init() {
      try {
        // Carrega sessão existente
        const s = await getSession();
        setSession(s);
        setUser(s?.user ?? null);
        setLoading(false);

        // Escuta mudanças futuras de estado (login, logout, token refresh)
        const { data: listener } = onAuthStateChange((event, s) => {
          setSession(s);
          setUser(s?.user ?? null);

          // Limpa perfil imediatamente no logout
          if (event === 'SIGNED_OUT') {
            setProfile(null);
          }
        });
        listenerUnsub = () => listener.subscription.unsubscribe();
      } catch (err) {
        // Supabase ainda não configurado (env vars ausentes) —
        // o app funciona em modo sem autenticação até os Secrets serem adicionados.
        console.warn('[AuthContext] Supabase não configurado:', (err as Error).message);
        setSupabaseReady(false);
        setLoading(false);
      }
    }

    init();

    return () => {
      listenerUnsub?.();
    };
  }, []);

  const value: AuthContextType = {
    user,
    session,
    profile,
    loading,
    profileLoading,
    isAuthenticated: !!user,
    supabaseReady,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export { AuthContext };
export type { AuthContextType };
