-- =====================================================================
-- 003_osce_rooms.sql
-- Motor de Simulação OSCE — Salas e Convites
-- Execute no Supabase SQL Editor (Settings → SQL Editor → New Query)
-- =====================================================================

-- ── 1. Tabela de salas OSCE ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.osce_rooms (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id          UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  guest_id         UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  station_id       UUID        REFERENCES public.stations(id) ON DELETE SET NULL,
  duracao_minutos  INTEGER     NOT NULL DEFAULT 10,
  -- Status lifecycle:
  -- Pendente → Aceito | Recusado
  -- Aceito   → Configurando → Em_Andamento → Finalizado
  status           TEXT        NOT NULL DEFAULT 'Pendente'
    CHECK (status IN ('Pendente','Aceito','Recusado','Configurando','Em_Andamento','Finalizado')),
  papel_host       TEXT        NOT NULL DEFAULT 'aleatorio'
    CHECK (papel_host  IN ('medico','paciente','aleatorio')),
  papel_guest      TEXT        NOT NULL DEFAULT 'aleatorio'
    CHECK (papel_guest IN ('medico','paciente','aleatorio')),
  iniciado_em      TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT osce_rooms_no_self_invite CHECK (host_id <> guest_id)
);

-- Índices úteis para queries do Realtime e do Lobby
CREATE INDEX IF NOT EXISTS idx_osce_rooms_host_id   ON public.osce_rooms(host_id);
CREATE INDEX IF NOT EXISTS idx_osce_rooms_guest_id  ON public.osce_rooms(guest_id);
CREATE INDEX IF NOT EXISTS idx_osce_rooms_status    ON public.osce_rooms(status);

-- ── 2. Row Level Security ──────────────────────────────────────────────
ALTER TABLE public.osce_rooms ENABLE ROW LEVEL SECURITY;

-- Participantes podem ler suas próprias salas
CREATE POLICY "osce_rooms_select"
  ON public.osce_rooms FOR SELECT
  USING (
    auth.uid() = host_id
    OR auth.uid() = guest_id
  );

-- Qualquer usuário autenticado pode criar um convite (INSERT)
-- A constraint CHECK garante que host_id = auth.uid()
CREATE POLICY "osce_rooms_insert"
  ON public.osce_rooms FOR INSERT
  WITH CHECK (
    auth.uid() = host_id
  );

-- Apenas participantes da sala podem atualizar status/configuração
CREATE POLICY "osce_rooms_update"
  ON public.osce_rooms FOR UPDATE
  USING (
    auth.uid() = host_id
    OR auth.uid() = guest_id
  )
  WITH CHECK (
    auth.uid() = host_id
    OR auth.uid() = guest_id
  );

-- Apenas o host pode deletar/cancelar (raro — fluxo preferido é mudar status)
CREATE POLICY "osce_rooms_delete"
  ON public.osce_rooms FOR DELETE
  USING (auth.uid() = host_id);

-- ── 3. Habilitar Realtime na tabela ────────────────────────────────────
-- IMPORTANTE: Execute este bloco separadamente se necessário.
-- Permite que o listener Supabase Realtime receba eventos INSERT/UPDATE.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND tablename = 'osce_rooms'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.osce_rooms;
  END IF;
END;
$$;

-- ── 4. Colunas de presença no profiles (opcional) ──────────────────────
-- Rastreia se o usuário está disponível para simulação.
-- Se a coluna já existir, o bloco é ignorado.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'profiles'
      AND column_name  = 'disponivel_simulacao'
  ) THEN
    ALTER TABLE public.profiles
      ADD COLUMN disponivel_simulacao BOOLEAN NOT NULL DEFAULT TRUE;
  END IF;
END;
$$;

-- ── Como usar após executar ────────────────────────────────────────────
-- Marcar usuário como disponível:
--   UPDATE public.profiles SET disponivel_simulacao = TRUE  WHERE id = '<uuid>';
-- Marcar como indisponível (durante simulação):
--   UPDATE public.profiles SET disponivel_simulacao = FALSE WHERE id = '<uuid>';
