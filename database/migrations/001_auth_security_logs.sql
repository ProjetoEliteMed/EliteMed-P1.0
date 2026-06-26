-- ============================================================
-- EliteMed – BACKEND-1: Autenticação, Segurança e Logs de Sessão
-- Executar no SQL Editor do Supabase Dashboard
-- ============================================================

-- ── A) user_security_meta ────────────────────────────────────
-- Metadados de segurança isolados por usuário.
-- Sincronizada automaticamente via trigger em auth.users.
CREATE TABLE IF NOT EXISTS public.user_security_meta (
    id                  uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email_confirmed_at  timestamptz DEFAULT NULL,
    auth_provider       text        NOT NULL DEFAULT 'email',
    created_at          timestamptz NOT NULL DEFAULT now()
);

-- RLS: apenas o próprio usuário e service_role lêem
ALTER TABLE public.user_security_meta ENABLE ROW LEVEL SECURITY;

CREATE POLICY "owner_read_security_meta"
    ON public.user_security_meta
    FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "service_role_all_security_meta"
    ON public.user_security_meta
    FOR ALL
    TO service_role
    USING (true);

-- ── B) user_activity_logs ────────────────────────────────────
-- Registro de sessões para cômputo de tempo de uso.
CREATE TABLE IF NOT EXISTS public.user_activity_logs (
    id               bigserial PRIMARY KEY,
    user_id          uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    login_at         timestamptz NOT NULL DEFAULT now(),
    logout_at        timestamptz DEFAULT NULL,
    duration_seconds integer     DEFAULT NULL
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_user_id
    ON public.user_activity_logs (user_id);

ALTER TABLE public.user_activity_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "owner_read_activity_logs"
    ON public.user_activity_logs
    FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "service_role_all_activity_logs"
    ON public.user_activity_logs
    FOR ALL
    TO service_role
    USING (true);

-- ── C) user_sessions_active ──────────────────────────────────
-- Sessões ativas com metadados de cliente.
CREATE TABLE IF NOT EXISTS public.user_sessions_active (
    session_id     uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id        uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    client_ip      text,
    user_agent     text,
    last_activity  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sessions_active_user_id
    ON public.user_sessions_active (user_id);

ALTER TABLE public.user_sessions_active ENABLE ROW LEVEL SECURITY;

CREATE POLICY "owner_read_sessions"
    ON public.user_sessions_active
    FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "service_role_all_sessions"
    ON public.user_sessions_active
    FOR ALL
    TO service_role
    USING (true);

-- ── TRIGGER: auto-criar user_security_meta no cadastro ───────
-- Disparado após INSERT em auth.users (e-mail ou Google OAuth).
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_provider text;
BEGIN
    -- Detecta o provedor: 'google' se oauth, 'email' caso contrário
    v_provider := COALESCE(
        NEW.raw_app_meta_data->>'provider',
        'email'
    );

    IF v_provider NOT IN ('email', 'google') THEN
        v_provider := 'email';
    END IF;

    INSERT INTO public.user_security_meta (id, auth_provider, created_at)
    VALUES (NEW.id, v_provider, now())
    ON CONFLICT (id) DO NOTHING;

    RETURN NEW;
END;
$$;

-- Remove trigger antigo se existir antes de recriar
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_auth_user();

-- ── FUNÇÃO auxiliar: atualizar email_confirmed_at ────────────
-- Chamada pelo backend quando Supabase confirma o e-mail do usuário.
CREATE OR REPLACE FUNCTION public.confirm_user_email(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    UPDATE public.user_security_meta
    SET email_confirmed_at = now()
    WHERE id = p_user_id
      AND email_confirmed_at IS NULL;
END;
$$;
