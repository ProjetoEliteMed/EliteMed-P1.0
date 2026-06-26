import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { onAuthStateChange, getSession } from '@/lib/auth';

// ── Tipos ─────────────────────────────────────────────────────
interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isAuthenticated: boolean;
  supabaseReady: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ── Provider ──────────────────────────────────────────────────
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser]       = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [supabaseReady, setSupabaseReady] = useState(true);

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
    loading,
    isAuthenticated: !!user,
    supabaseReady,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ── Hook ──────────────────────────────────────────────────────
export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser usado dentro de <AuthProvider>');
  }
  return ctx;
}
