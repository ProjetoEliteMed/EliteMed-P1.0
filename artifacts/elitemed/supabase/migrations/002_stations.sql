-- ============================================================
-- EliteMed — Migração 002: Estações OSCE e Role Colaborador
-- Execute este script no Editor SQL do Supabase
-- (Dashboard → SQL Editor → New Query → Run)
-- IMPORTANTE: Execute APÓS a migração 001_profiles.sql
-- ============================================================


-- ════════════════════════════════════════════════════════════
-- BLOCO 1: ATUALIZAÇÃO DA ROLE DE PERFIS
-- Adiciona o papel 'colaborador' (médico parceiro criador de
-- conteúdo) à restrição de valores da tabela public.profiles.
-- ════════════════════════════════════════════════════════════

-- Remove a constraint antiga
ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_role_check;

-- Recria com os 4 papéis oficiais
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('aluno', 'mentor', 'colaborador', 'admin'));


-- ════════════════════════════════════════════════════════════
-- BLOCO 2: TABELA PRINCIPAL 'stations'
-- Esqueleto oficial do INEP/Revalida com fluxo de aprovação.
-- Criado pelo colaborador, revisado e publicado pelo admin.
-- ════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.stations (
  id               uuid          PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Identificação e Classificação
  titulo           text          NOT NULL,
  grande_area      text          NOT NULL,   -- 'CM', 'CIR', 'PED', 'GO', 'MFC'
  sub_area         text,                      -- 'Cardiologia', 'Infectologia', etc.
  dificuldade      integer       NOT NULL DEFAULT 0,  -- 0 a 5 estrelas (avaliado pós-estação)

  -- Conteúdo da Estação
  briefing_porta   text          NOT NULL,   -- Cenário lido pelo candidato na porta
  roteiro_ator     text          NOT NULL,   -- Roteiro secreto do paciente ator / IA

  -- Fluxo de Aprovação
  status           text          NOT NULL DEFAULT 'Pendente',
  feedback_admin   text,                      -- Justificativa do admin ao colaborador

  -- Auditoria
  criado_por       uuid          REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at       timestamptz   NOT NULL DEFAULT now(),

  -- Restrições
  CONSTRAINT stations_dificuldade_check CHECK (dificuldade BETWEEN 0 AND 5),
  CONSTRAINT stations_status_check CHECK (
    status IN ('Pendente', 'Em_Analise', 'Publicado', 'Ajustes_Necessarios', 'Recusado')
  )
);

-- Índices para consultas frequentes
CREATE INDEX IF NOT EXISTS stations_status_idx      ON public.stations (status);
CREATE INDEX IF NOT EXISTS stations_grande_area_idx ON public.stations (grande_area);
CREATE INDEX IF NOT EXISTS stations_criado_por_idx  ON public.stations (criado_por);


-- ════════════════════════════════════════════════════════════
-- BLOCO 3: TABELA 'station_impressos'
-- Exames e laudos dinâmicos vinculados a uma estação.
-- PDFs e imagens hospedados no Supabase Storage.
-- ════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.station_impressos (
  id             uuid   PRIMARY KEY DEFAULT gen_random_uuid(),
  station_id     uuid   NOT NULL REFERENCES public.stations(id) ON DELETE CASCADE,
  nome_impresso  text   NOT NULL,   -- Ex: 'Radiografia de Tórax', 'Hemograma'
  arquivo_url    text   NOT NULL    -- URL do PDF ou imagem no Supabase Storage
);

CREATE INDEX IF NOT EXISTS station_impressos_station_idx ON public.station_impressos (station_id);


-- ════════════════════════════════════════════════════════════
-- BLOCO 4: TABELA 'station_pep_items'
-- Padrão Esperado de Procedimento (PEP) — checklist de
-- pontuação interativa do OSCE, organizado por blocos.
-- ════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.station_pep_items (
  id               uuid     PRIMARY KEY DEFAULT gen_random_uuid(),
  station_id       uuid     NOT NULL REFERENCES public.stations(id) ON DELETE CASCADE,

  -- Agrupamento do checklist
  bloco_titulo     text     NOT NULL,   -- Ex: 'BLOCO 1 - Anamnese', 'BLOCO 2 - Exame Físico'
  descricao_item   text     NOT NULL,   -- Ex: 'Perguntou sobre histórico de alergias?'

  -- Pesos de pontuação
  peso_adequado    numeric  NOT NULL DEFAULT 1.0,   -- Realizado corretamente
  peso_parcial     numeric  NOT NULL DEFAULT 0.5,   -- Realizado parcialmente
  peso_inadequado  numeric  NOT NULL DEFAULT 0.0,   -- Não realizado / incorreto

  -- Ordenação dentro do bloco
  ordem            integer  NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS station_pep_items_station_idx ON public.station_pep_items (station_id);


-- ════════════════════════════════════════════════════════════
-- BLOCO 5: ROW LEVEL SECURITY (RLS)
-- Regras de leitura e escrita baseadas em role e status.
-- ════════════════════════════════════════════════════════════

-- ── Ativar RLS nas 3 tabelas ─────────────────────────────────
ALTER TABLE public.stations          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.station_impressos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.station_pep_items ENABLE ROW LEVEL SECURITY;


-- ── Função auxiliar: verifica se o usuário atual tem uma role ─
-- Usada dentro das políticas RLS para checar o perfil público.
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$;


-- ════════════════════════════════════════════════════════════
-- POLÍTICAS PARA: stations
-- ════════════════════════════════════════════════════════════

-- SELECT: Publicadas → qualquer autenticado. Não publicadas → dono ou admin.
DROP POLICY IF EXISTS "stations_select" ON public.stations;
CREATE POLICY "stations_select"
  ON public.stations FOR SELECT TO authenticated
  USING (
    status = 'Publicado'
    OR criado_por = auth.uid()
    OR current_user_role() = 'admin'
  );

-- INSERT: Somente colaborador ou admin podem criar estações.
DROP POLICY IF EXISTS "stations_insert" ON public.stations;
CREATE POLICY "stations_insert"
  ON public.stations FOR INSERT TO authenticated
  WITH CHECK (
    current_user_role() IN ('colaborador', 'admin')
    AND criado_por = auth.uid()
  );

-- UPDATE: Colaborador atualiza as próprias. Admin atualiza qualquer uma.
DROP POLICY IF EXISTS "stations_update" ON public.stations;
CREATE POLICY "stations_update"
  ON public.stations FOR UPDATE TO authenticated
  USING (
    (criado_por = auth.uid() AND current_user_role() = 'colaborador')
    OR current_user_role() = 'admin'
  )
  WITH CHECK (
    (criado_por = auth.uid() AND current_user_role() = 'colaborador')
    OR current_user_role() = 'admin'
  );

-- DELETE: Somente admin pode excluir estações.
DROP POLICY IF EXISTS "stations_delete" ON public.stations;
CREATE POLICY "stations_delete"
  ON public.stations FOR DELETE TO authenticated
  USING (current_user_role() = 'admin');


-- ════════════════════════════════════════════════════════════
-- POLÍTICAS PARA: station_impressos
-- ════════════════════════════════════════════════════════════

-- SELECT: herda a lógica de visibilidade da estação pai.
DROP POLICY IF EXISTS "impressos_select" ON public.station_impressos;
CREATE POLICY "impressos_select"
  ON public.station_impressos FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.stations s
      WHERE s.id = station_id
        AND (
          s.status = 'Publicado'
          OR s.criado_por = auth.uid()
          OR current_user_role() = 'admin'
        )
    )
  );

-- INSERT/UPDATE/DELETE: colaborador (dono da estação) ou admin.
DROP POLICY IF EXISTS "impressos_insert" ON public.station_impressos;
CREATE POLICY "impressos_insert"
  ON public.station_impressos FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.stations s
      WHERE s.id = station_id AND (s.criado_por = auth.uid() OR current_user_role() = 'admin')
    )
    AND current_user_role() IN ('colaborador', 'admin')
  );

DROP POLICY IF EXISTS "impressos_update" ON public.station_impressos;
CREATE POLICY "impressos_update"
  ON public.station_impressos FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.stations s
      WHERE s.id = station_id AND (s.criado_por = auth.uid() OR current_user_role() = 'admin')
    )
  );

DROP POLICY IF EXISTS "impressos_delete" ON public.station_impressos;
CREATE POLICY "impressos_delete"
  ON public.station_impressos FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.stations s
      WHERE s.id = station_id AND (s.criado_por = auth.uid() OR current_user_role() = 'admin')
    )
  );


-- ════════════════════════════════════════════════════════════
-- POLÍTICAS PARA: station_pep_items
-- ════════════════════════════════════════════════════════════

-- SELECT: herda a lógica de visibilidade da estação pai.
DROP POLICY IF EXISTS "pep_items_select" ON public.station_pep_items;
CREATE POLICY "pep_items_select"
  ON public.station_pep_items FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.stations s
      WHERE s.id = station_id
        AND (
          s.status = 'Publicado'
          OR s.criado_por = auth.uid()
          OR current_user_role() = 'admin'
        )
    )
  );

-- INSERT/UPDATE/DELETE: colaborador (dono da estação) ou admin.
DROP POLICY IF EXISTS "pep_items_insert" ON public.station_pep_items;
CREATE POLICY "pep_items_insert"
  ON public.station_pep_items FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.stations s
      WHERE s.id = station_id AND (s.criado_por = auth.uid() OR current_user_role() = 'admin')
    )
    AND current_user_role() IN ('colaborador', 'admin')
  );

DROP POLICY IF EXISTS "pep_items_update" ON public.station_pep_items;
CREATE POLICY "pep_items_update"
  ON public.station_pep_items FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.stations s
      WHERE s.id = station_id AND (s.criado_por = auth.uid() OR current_user_role() = 'admin')
    )
  );

DROP POLICY IF EXISTS "pep_items_delete" ON public.station_pep_items;
CREATE POLICY "pep_items_delete"
  ON public.station_pep_items FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.stations s
      WHERE s.id = station_id AND (s.criado_por = auth.uid() OR current_user_role() = 'admin')
    )
  );


-- ── FIM DO SCRIPT ────────────────────────────────────────────
-- Para promover um usuário a colaborador, execute:
-- UPDATE public.profiles SET role = 'colaborador' WHERE email = 'parceiro@hospital.com';
