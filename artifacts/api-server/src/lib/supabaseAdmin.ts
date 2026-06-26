import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// ── Tipos espelhados do schema (Bloco 1) ─────────────────────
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

type Database = {
  public: {
    Tables: {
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

// ── Cliente admin (lazy) ──────────────────────────────────────
// Inicializa apenas quando realmente usado, permitindo que o servidor
// suba mesmo antes dos Secrets serem configurados.
let _adminClient: SupabaseClient<Database> | null = null;

export function getSupabaseAdmin(): SupabaseClient<Database> {
  if (_adminClient) return _adminClient;

  const supabaseUrl        = process.env['VITE_SUPABASE_URL'];
  const supabaseServiceKey = process.env['SUPABASE_SERVICE_ROLE_KEY'];

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error(
      '[API Server] Supabase admin não configurado: defina VITE_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY nos Secrets do Replit.'
    );
  }

  // service_role bypassa RLS — nunca expor no frontend.
  _adminClient = createClient<Database>(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return _adminClient;
}

// Alias de conveniência para rotas que já têm credenciais garantidas.
export const supabaseAdmin: SupabaseClient<Database> = new Proxy(
  {} as SupabaseClient<Database>,
  { get: (_, prop) => (getSupabaseAdmin() as unknown as Record<string, unknown>)[prop as string] }
);
