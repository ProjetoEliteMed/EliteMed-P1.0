import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// ── Tipos do schema público (Bloco 1) ────────────────────────
export interface UserSecurityMeta {
  id: string;
  email_confirmed_at: string | null;
  auth_provider: 'email' | 'google';
  created_at: string;
}

export interface UserActivityLog {
  id: number;
  user_id: string;
  login_at: string;
  logout_at: string | null;
  duration_seconds: number | null;
}

export interface UserSessionActive {
  session_id: string;
  user_id: string;
  client_ip: string | null;
  user_agent: string | null;
  last_activity: string;
}

export type Database = {
  public: {
    Tables: {
      user_security_meta: {
        Row: UserSecurityMeta;
        Insert: Omit<UserSecurityMeta, 'created_at'>;
        Update: Partial<Omit<UserSecurityMeta, 'id'>>;
      };
      user_activity_logs: {
        Row: UserActivityLog;
        Insert: Omit<UserActivityLog, 'id'>;
        Update: Partial<Omit<UserActivityLog, 'id' | 'user_id'>>;
      };
      user_sessions_active: {
        Row: UserSessionActive;
        Insert: Omit<UserSessionActive, 'last_activity'>;
        Update: Partial<Omit<UserSessionActive, 'session_id' | 'user_id'>>;
      };
    };
  };
};

// ── Cliente singleton (anon/público) ─────────────────────────
// Lazy: inicializa apenas na primeira chamada para não quebrar
// o bundle em desenvolvimento antes dos Secrets serem configurados.
let _client: SupabaseClient<Database> | null = null;

export function getSupabase(): SupabaseClient<Database> {
  if (_client) return _client;

  const supabaseUrl    = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      '[EliteMed] Supabase não configurado: defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY nos Secrets do Replit.'
    );
  }

  _client = createClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });

  return _client;
}

// Alias de conveniência — use getSupabase() em funções de auth
// e este export apenas onde já há garantia de configuração.
export const supabase: SupabaseClient<Database> = new Proxy(
  {} as SupabaseClient<Database>,
  { get: (_, prop) => (getSupabase() as unknown as Record<string, unknown>)[prop as string] }
);
