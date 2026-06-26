import { getSupabase } from './supabase';
import type { Session, User, AuthError } from '@supabase/supabase-js';

// ── Tipos de retorno padronizados ─────────────────────────────
export interface AuthResult<T = null> {
  data: T;
  error: AuthError | null;
}

// ── Detecta o redirect URL correto no Replit ou produção ─────
function getRedirectUrl(path = '/dashboard'): string {
  const base = import.meta.env.BASE_URL?.replace(/\/$/, '') ?? '';
  if (typeof window !== 'undefined') {
    return `${window.location.origin}${base}${path}`;
  }
  return path;
}

// ─────────────────────────────────────────────────────────────
// signUpWithEmail
// Registra um novo usuário e dispara e-mail de confirmação.
// O trigger SQL cria automaticamente a linha em user_security_meta.
// ─────────────────────────────────────────────────────────────
export async function signUpWithEmail(
  email: string,
  password: string
): Promise<AuthResult<{ user: User | null; requiresConfirmation: boolean }>> {
  const { data, error } = await getSupabase().auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      emailRedirectTo: getRedirectUrl('/dashboard'),
    },
  });

  if (error) return { data: { user: null, requiresConfirmation: false }, error };

  const requiresConfirmation =
    data.user?.identities?.length === 0 ||
    data.user?.email_confirmed_at === null;

  return {
    data: { user: data.user, requiresConfirmation },
    error: null,
  };
}

// ─────────────────────────────────────────────────────────────
// signInWithEmail
// Login tradicional com e-mail + senha.
// Dispara registro em user_activity_logs via API server.
// ─────────────────────────────────────────────────────────────
export async function signInWithEmail(
  email: string,
  password: string
): Promise<AuthResult<{ session: Session | null; user: User | null }>> {
  const { data, error } = await getSupabase().auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) return { data: { session: null, user: null }, error };

  // Registra sessão no log de atividades (fire-and-forget)
  if (data.user?.id) {
    const base = import.meta.env.BASE_URL?.replace(/\/$/, '') ?? '';
    fetch(`${base}/api/auth/login-log`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: data.user.id }),
    }).catch(() => null);
  }

  return { data: { session: data.session, user: data.user }, error: null };
}

// ─────────────────────────────────────────────────────────────
// signInWithGoogle
// Inicia o fluxo OAuth2 nativo do Supabase (redirect para Google).
// Ao retornar, o trigger detecta o provider como 'google'.
// ─────────────────────────────────────────────────────────────
export async function signInWithGoogle(): Promise<AuthResult> {
  const { error } = await getSupabase().auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: getRedirectUrl('/dashboard'),
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
    },
  });

  return { data: null, error };
}

// ─────────────────────────────────────────────────────────────
// signOutUser
// Efetua logoff e preenche logout_at em user_activity_logs
// via chamada ao API server (que usa service_role key).
// ─────────────────────────────────────────────────────────────
export async function signOutUser(): Promise<AuthResult> {
  const { data: sessionData } = await getSupabase().auth.getSession();
  const userId = sessionData.session?.user?.id;

  if (userId) {
    try {
      const base = import.meta.env.BASE_URL?.replace(/\/$/, '') ?? '';
      await fetch(`${base}/api/auth/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
    } catch {
      // Falha silenciosa — o signOut prossegue mesmo sem atualizar o log
    }
  }

  const { error } = await getSupabase().auth.signOut();
  return { data: null, error };
}

// ─────────────────────────────────────────────────────────────
// getSession — retorna a sessão ativa ou null
// ─────────────────────────────────────────────────────────────
export async function getSession(): Promise<Session | null> {
  const { data } = await getSupabase().auth.getSession();
  return data.session;
}

// ─────────────────────────────────────────────────────────────
// onAuthStateChange — wrapper tipado para o listener de auth
// ─────────────────────────────────────────────────────────────
export function onAuthStateChange(
  callback: (event: string, session: Session | null) => void
) {
  return getSupabase().auth.onAuthStateChange(callback);
}
