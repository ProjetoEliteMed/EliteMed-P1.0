-- ============================================================
-- EliteMed — Script de Perfis e RBAC
-- Execute este script no Editor SQL do Supabase
-- (Dashboard → SQL Editor → New Query → Run)
-- ============================================================


-- ── 1. TABELA profiles ──────────────────────────────────────
-- Criamos a tabela na schema pública, ligada a auth.users.
-- O ON DELETE CASCADE garante que ao deletar o usuário no auth,
-- o perfil correspondente também é removido automaticamente.

CREATE TABLE IF NOT EXISTS public.profiles (
  id            uuid          PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email         text          NOT NULL,
  nome_completo text          NOT NULL,
  role          text          NOT NULL DEFAULT 'aluno',
  avatar_url    text,
  created_at    timestamptz   NOT NULL DEFAULT now(),

  -- Garante que apenas os três papéis definidos são aceitos
  CONSTRAINT profiles_role_check CHECK (role IN ('aluno', 'mentor', 'admin'))
);

-- Índice para buscas frequentes por role (ex: listar todos os admins)
CREATE INDEX IF NOT EXISTS profiles_role_idx ON public.profiles (role);


-- ── 2. FUNÇÃO handle_new_user ────────────────────────────────
-- Executada automaticamente sempre que um novo usuário é criado
-- em auth.users (via cadastro por e-mail ou OAuth).
-- Extrai os dados do registro e insere na tabela profiles.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _nome text;
BEGIN
  -- Tenta ler 'nome_completo' dos metadados do usuário.
  -- Funciona tanto para cadastro por e-mail (nosso RegisterPage)
  -- quanto para OAuth do Google (que preenche 'full_name').
  _nome := COALESCE(
    NULLIF(TRIM(new.raw_user_meta_data ->> 'nome_completo'), ''),
    NULLIF(TRIM(new.raw_user_meta_data ->> 'full_name'), ''),
    SPLIT_PART(new.email, '@', 1)   -- fallback: parte antes do @
  );

  INSERT INTO public.profiles (id, email, nome_completo, role)
  VALUES (
    new.id,
    new.email,
    _nome,
    'aluno'   -- todo novo usuário começa como aluno
  )
  ON CONFLICT (id) DO NOTHING;  -- evita erro em re-execuções do script

  RETURN new;
END;
$$;


-- ── 3. TRIGGER on_auth_user_created ─────────────────────────
-- Dispara a função acima APÓS cada INSERT em auth.users.
-- Garante que nenhum usuário exista sem um perfil correspondente.

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();


-- ── 4. ROW LEVEL SECURITY (RLS) ─────────────────────────────
-- Habilita RLS — sem políticas explícitas nenhuma linha seria
-- acessível por padrão, mesmo para usuários autenticados.

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;


-- Política de LEITURA: qualquer usuário autenticado pode
-- visualizar qualquer perfil (necessário para chats, rankings, etc.)
DROP POLICY IF EXISTS "profiles_select_authenticated" ON public.profiles;

CREATE POLICY "profiles_select_authenticated"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (true);


-- Política de ATUALIZAÇÃO: o usuário só pode editar o próprio perfil.
-- auth.uid() retorna o UUID do usuário autenticado na sessão atual.
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;

CREATE POLICY "profiles_update_own"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());


-- Política de INSERT: apenas o próprio usuário (ou o trigger via
-- SECURITY DEFINER) pode inserir seu próprio perfil.
DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;

CREATE POLICY "profiles_insert_own"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());


-- ── 5. BACKFILL (opcional) ───────────────────────────────────
-- Se já existirem usuários no Supabase Auth que não têm perfil
-- criado (porque o trigger ainda não existia), este bloco os
-- cadastra retroativamente. Pode ignorar se o projeto for novo.

INSERT INTO public.profiles (id, email, nome_completo, role)
SELECT
  u.id,
  u.email,
  COALESCE(
    NULLIF(TRIM(u.raw_user_meta_data ->> 'nome_completo'), ''),
    NULLIF(TRIM(u.raw_user_meta_data ->> 'full_name'), ''),
    SPLIT_PART(u.email, '@', 1)
  ),
  'aluno'
FROM auth.users u
WHERE NOT EXISTS (
  SELECT 1 FROM public.profiles p WHERE p.id = u.id
);


-- ── FIM DO SCRIPT ────────────────────────────────────────────
-- Após executar, vá em Authentication → Users e cadastre um
-- usuário de teste. Um perfil deve aparecer automaticamente
-- em Table Editor → profiles.
