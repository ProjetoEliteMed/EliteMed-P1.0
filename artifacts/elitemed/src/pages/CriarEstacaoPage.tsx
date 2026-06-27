import { useState, useMemo } from 'react';
import { useLocation } from 'wouter';
import {
  Save, Loader2, CheckCircle2, AlertTriangle, Plus, ChevronDown, ChevronUp,
  FileText, Paperclip, Trash2, Eye, Stethoscope, User,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { getSupabase } from '@/lib/supabase';
import { PepBloco, type PepBlocoData } from '@/components/pep/PepBloco';
import { Header } from '@/components/Header';
import { motion, AnimatePresence } from 'framer-motion';

// ── Tipos locais ───────────────────────────────────────────────
interface Impresso {
  id: string;
  nome: string;
  url: string;
}

type ViewMode = 'edicao' | 'medico' | 'paciente';

const GRANDES_AREAS = [
  { value: 'CM',  label: 'Clínica Médica (CM)' },
  { value: 'CIR', label: 'Cirurgia (CIR)' },
  { value: 'PED', label: 'Pediatria (PED)' },
  { value: 'GO',  label: 'Ginecologia e Obstetrícia (GO)' },
  { value: 'MFC', label: 'Medicina de Família e Comunidade (MFC)' },
];

// ── Helpers ────────────────────────────────────────────────────
function newBloco(index: number): PepBlocoData {
  return {
    id: crypto.randomUUID(),
    titulo: `BLOCO ${index + 1} — `,
    items: [],
  };
}

function newImpresso(): Impresso {
  return { id: crypto.randomUUID(), nome: '', url: '' };
}

// ── Sub-componentes de seção ───────────────────────────────────
function SectionBadge({ number, label }: { number: string; label: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <span className="flex-shrink-0 h-8 w-8 rounded-full bg-gradient-to-br from-[#00A3A6] to-[#00F3E3] text-white text-sm font-extrabold flex items-center justify-center shadow-md shadow-[#00F3E3]/20">
        {number}
      </span>
      <h2 className="text-base font-extrabold text-foreground tracking-tight">{label}</h2>
    </div>
  );
}

function FieldLabel({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="mb-1.5">
      <label className="text-xs font-semibold text-foreground/80 uppercase tracking-wider">{children}</label>
      {hint && <p className="text-[11px] text-muted-foreground mt-0.5">{hint}</p>}
    </div>
  );
}

function SectionCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn(
      'rounded-2xl border border-black/8 dark:border-white/10',
      'bg-white/50 dark:bg-white/[0.03] backdrop-blur-sm',
      'border-t-2 border-t-[#00A3A6] dark:border-t-[#00F3E3]',
      'p-5',
      className
    )}>
      {children}
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────
export function CriarEstacaoPage() {
  const { user, profile } = useAuth();
  const [, setLocation] = useLocation();

  // View mode tabs
  const [viewMode, setViewMode] = useState<ViewMode>('edicao');

  // Form state
  const [titulo, setTitulo]           = useState('');
  const [grandeArea, setGrandeArea]   = useState('');
  const [subArea, setSubArea]         = useState('');
  const [cenario, setCenario]         = useState('');
  const [descricao, setDescricao]     = useState('');
  const [roteiro, setRoteiro]         = useState('');
  const [impressos, setImpressos]     = useState<Impresso[]>([]);
  const [blocos, setBlocos]           = useState<PepBlocoData[]>([newBloco(0)]);

  // Accordion "colar bruto"
  const [rawOpen, setRawOpen]         = useState(false);
  const [rawText, setRawText]         = useState('');

  // Save state
  const [isSaving, setIsSaving]       = useState(false);
  const [saveStatus, setSaveStatus]   = useState<'idle' | 'success' | 'error'>('idle');
  const [saveMessage, setSaveMessage] = useState('');

  // Dynamic score total
  const maxScore = useMemo(
    () => blocos.reduce((sum, b) => sum + b.items.reduce((s, it) => s + it.peso_adequado, 0), 0),
    [blocos]
  );

  // ── Impressos ─────────────────────────────────────────────────
  function addImpresso() { setImpressos((p) => [...p, newImpresso()]); }
  function updateImpresso(id: string, patch: Partial<Impresso>) {
    setImpressos((p) => p.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  }
  function removeImpresso(id: string) {
    setImpressos((p) => p.filter((i) => i.id !== id));
  }

  // ── PEP Blocos ────────────────────────────────────────────────
  function addBloco() {
    setBlocos((p) => [...p, newBloco(p.length)]);
  }
  function updateBloco(id: string, updated: PepBlocoData) {
    setBlocos((p) => p.map((b) => (b.id === id ? updated : b)));
  }
  function removeBloco(id: string) {
    setBlocos((p) => p.filter((b) => b.id !== id));
  }

  // ── Save ──────────────────────────────────────────────────────
  async function handleSave() {
    if (!user || !profile) return;
    if (!titulo.trim() || !grandeArea || !cenario.trim() || !roteiro.trim()) {
      setSaveStatus('error');
      setSaveMessage('Preencha ao menos: Nome, Grande Área, Cenário e Roteiro do paciente.');
      setTimeout(() => setSaveStatus('idle'), 4000);
      return;
    }

    setIsSaving(true);
    setSaveStatus('idle');

    try {
      const initialStatus = profile.role === 'admin' ? 'Publicado' : 'Pendente';

      // 1. Insert station
      const { data: station, error: stErr } = await getSupabase()
        .from('stations')
        .insert({
          titulo: titulo.trim(),
          grande_area: grandeArea,
          sub_area: subArea.trim() || null,
          briefing_porta: cenario.trim(),
          roteiro_ator: roteiro.trim(),
          status: initialStatus,
          criado_por: user.id,
        })
        .select('id')
        .single();

      if (stErr) throw stErr;
      const stationId = station.id as string;

      // 2. Insert impressos (if any)
      const validImpressos = impressos.filter((i) => i.nome.trim() && i.url.trim());
      if (validImpressos.length > 0) {
        const { error: impErr } = await getSupabase()
          .from('station_impressos')
          .insert(validImpressos.map((i) => ({
            station_id: stationId,
            nome_impresso: i.nome.trim(),
            arquivo_url: i.url.trim(),
          })));
        if (impErr) throw impErr;
      }

      // 3. Insert PEP items
      const pepRows = blocos.flatMap((bloco, bi) =>
        bloco.items.map((item, ii) => ({
          station_id: stationId,
          bloco_titulo: bloco.titulo.trim() || `BLOCO ${bi + 1}`,
          descricao_item: item.titulo.trim() || item.descricao.trim() || '(item)',
          peso_adequado: item.peso_adequado,
          peso_parcial: item.peso_parcial,
          peso_inadequado: item.peso_inadequado,
          ordem: ii,
        }))
      );
      if (pepRows.length > 0) {
        const { error: pepErr } = await getSupabase()
          .from('station_pep_items')
          .insert(pepRows);
        if (pepErr) throw pepErr;
      }

      setSaveStatus('success');
      setSaveMessage(
        initialStatus === 'Publicado'
          ? 'Estação publicada com sucesso!'
          : 'Checklist enviado para revisão! Status: Pendente.'
      );
      setTimeout(() => setLocation('/dashboard'), 2500);
    } catch (err) {
      setSaveStatus('error');
      setSaveMessage((err as Error).message ?? 'Erro ao salvar. Tente novamente.');
      setTimeout(() => setSaveStatus('idle'), 5000);
    } finally {
      setIsSaving(false);
    }
  }

  // ── Preview views ─────────────────────────────────────────────
  if (viewMode === 'medico') {
    return (
      <div className="min-h-[100dvh] bg-background pt-16 md:pl-[72px] lg:pl-56 pb-20 md:pb-0">
        <Header />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
          <ViewModeBar mode={viewMode} onChange={setViewMode} onSave={handleSave} isSaving={isSaving} saveStatus={saveStatus} />
          <div className="mt-6 rounded-2xl border-2 border-[#00F3E3]/30 bg-white/50 dark:bg-white/[0.03] p-6 space-y-4">
            <span className="text-xs font-bold text-[#00A3A6] dark:text-[#00F3E3] uppercase tracking-widest">Briefing — Porta da Estação</span>
            <h2 className="text-xl font-extrabold text-foreground">{titulo || '(sem título)'}</h2>
            <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">{cenario || '(cenário não preenchido)'}</p>
            {impressos.filter((i) => i.nome).length > 0 && (
              <div className="pt-3 border-t border-black/10 dark:border-white/10">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Exames disponíveis</p>
                {impressos.filter((i) => i.nome).map((i) => (
                  <div key={i.id} className="flex items-center gap-2 text-sm text-foreground">
                    <FileText className="h-4 w-4 text-[#00A3A6] dark:text-[#00F3E3]" /> {i.nome}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (viewMode === 'paciente') {
    return (
      <div className="min-h-[100dvh] bg-background pt-16 md:pl-[72px] lg:pl-56 pb-20 md:pb-0">
        <Header />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
          <ViewModeBar mode={viewMode} onChange={setViewMode} onSave={handleSave} isSaving={isSaving} saveStatus={saveStatus} />
          <div className="mt-6 rounded-2xl border-2 border-purple-500/30 bg-white/50 dark:bg-white/[0.03] p-6 space-y-4">
            <span className="text-xs font-bold text-purple-500 uppercase tracking-widest">Roteiro do Paciente Ator / IA</span>
            <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">{roteiro || '(roteiro não preenchido)'}</p>
          </div>
        </div>
      </div>
    );
  }

  // ── Edição view ───────────────────────────────────────────────
  return (
    <div className="min-h-[100dvh] bg-background relative pt-16 md:pl-[72px] lg:pl-56 pb-20 md:pb-0 transition-all duration-300">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-[#00F3E3]/6 blur-[120px]" />
        <div className="absolute bottom-[10%] left-[5%] w-[300px] h-[300px] rounded-full bg-purple-500/5 blur-[100px]" />
      </div>
      <Header />

      {/* Toast */}
      <AnimatePresence>
        {saveStatus !== 'idle' && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className={cn(
              'fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-5 py-3 rounded-2xl shadow-xl text-sm font-semibold backdrop-blur-md border',
              saveStatus === 'success'
                ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-500'
                : 'bg-red-500/10 border-red-400/30 text-red-400'
            )}
          >
            {saveStatus === 'success'
              ? <CheckCircle2 className="h-4 w-4 shrink-0" />
              : <AlertTriangle className="h-4 w-4 shrink-0" />}
            {saveMessage}
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 flex flex-col gap-6">
        {/* ── Top bar ─────────────────────────────────────── */}
        <ViewModeBar mode={viewMode} onChange={setViewMode} onSave={handleSave} isSaving={isSaving} saveStatus={saveStatus} />

        {/* ── Classificação ───────────────────────────────── */}
        <SectionCard>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-3">
              <FieldLabel>Nome do checklist</FieldLabel>
              <input
                type="text"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex: Insuficiência Cardíaca Descompensada"
                className="w-full h-10 px-4 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm font-semibold text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-[#00F3E3]/50 transition-colors"
              />
            </div>
            <div>
              <FieldLabel>Grande área</FieldLabel>
              <select
                value={grandeArea}
                onChange={(e) => setGrandeArea(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm font-semibold text-foreground focus:outline-none focus:border-[#00F3E3]/50 transition-colors"
              >
                <option value="">Selecione…</option>
                {GRANDES_AREAS.map((a) => (
                  <option key={a.value} value={a.value}>{a.label}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <FieldLabel>Subárea</FieldLabel>
              <input
                type="text"
                value={subArea}
                onChange={(e) => setSubArea(e.target.value)}
                placeholder="Ex: Cardiologia"
                className="w-full h-10 px-4 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm font-semibold text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-[#00F3E3]/50 transition-colors"
              />
            </div>
          </div>
        </SectionCard>

        {/* ── 01 Tarefas ──────────────────────────────────── */}
        <div>
          <SectionBadge number="01" label="Tarefas" />
          <SectionCard>
            <div className="flex flex-col gap-4">
              <div>
                <FieldLabel hint="O cenário impresso na porta da estação. Deve ser lido pelo candidato antes de entrar.">
                  Cenário de atuação (Briefing da Porta)
                </FieldLabel>
                <textarea
                  value={cenario}
                  onChange={(e) => setCenario(e.target.value)}
                  placeholder="Você é médico residente de plantão. Chega à porta da estação e lê:&#10;&#10;Paciente de 67 anos, sexo masculino, com dispneia progressiva há 3 dias..."
                  rows={5}
                  className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-[#00F3E3]/50 transition-colors resize-none"
                />
              </div>
              <div>
                <FieldLabel hint="Descrição interna para organização do conteúdo. Não é exibida ao candidato.">
                  Descrição do caso (uso interno)
                </FieldLabel>
                <textarea
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Contexto clínico completo, diagnóstico esperado, objetivos pedagógicos..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-[#00F3E3]/50 transition-colors resize-none"
                />
              </div>
            </div>
          </SectionCard>
        </div>

        {/* ── 02 Exames / Impressos ───────────────────────── */}
        <div>
          <SectionBadge number="02" label="Exames / Impressos" />
          <SectionCard>
            <div className="flex flex-col gap-3">
              {impressos.length === 0 && (
                <p className="text-xs text-center text-muted-foreground py-3">
                  Nenhum exame adicionado. Use o botão abaixo para incluir laudos e imagens.
                </p>
              )}
              {impressos.map((imp) => (
                <div key={imp.id} className="flex gap-3 items-start">
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={imp.nome}
                      onChange={(e) => updateImpresso(imp.id, { nome: e.target.value })}
                      placeholder="Nome do exame (Ex: Radiografia de Tórax)"
                      className="w-full h-9 px-3 rounded-lg bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-[#00F3E3]/50 transition-colors"
                    />
                    <input
                      type="url"
                      value={imp.url}
                      onChange={(e) => updateImpresso(imp.id, { url: e.target.value })}
                      placeholder="URL do arquivo (PDF ou imagem)"
                      className="w-full h-9 px-3 rounded-lg bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-[#00F3E3]/50 transition-colors"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeImpresso(imp.id)}
                    className="mt-0.5 p-1.5 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-all"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addImpresso}
                className="flex items-center gap-2 self-start px-4 py-2 rounded-xl text-xs font-semibold border border-black/10 dark:border-white/10 text-muted-foreground hover:text-foreground hover:border-[#00F3E3]/50 transition-all"
              >
                <Paperclip className="h-3.5 w-3.5" />
                Adicionar exame / laudo
              </button>
            </div>
          </SectionCard>
        </div>

        {/* ── 03 Roteiro do paciente ───────────────────────── */}
        <div>
          <SectionBadge number="03" label="Roteiro do Paciente" />
          <SectionCard>
            <FieldLabel hint="Instruções secretas do ator simulado ou da IA. Nunca exibido ao candidato durante a estação.">
              Roteiro do ator / IA
            </FieldLabel>
            <textarea
              value={roteiro}
              onChange={(e) => setRoteiro(e.target.value)}
              placeholder="Você é um paciente de 67 anos chamado José. Está com falta de ar há 3 dias...&#10;&#10;Sintomas a relatar quando perguntado:&#10;- Dispneia aos mínimos esforços&#10;- Ortopneia (dorme com 3 travesseiros)&#10;- Edema de membros inferiores&#10;&#10;Não revele informações espontaneamente. Aguarde ser questionado."
              rows={8}
              className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-[#00F3E3]/50 transition-colors resize-none"
            />
          </SectionCard>
        </div>

        {/* ── Colar checklist bruto (Accordion) ───────────── */}
        <div className="rounded-2xl border border-dashed border-black/15 dark:border-white/15 overflow-hidden">
          <button
            type="button"
            onClick={() => setRawOpen((v) => !v)}
            className="w-full flex items-center justify-between px-5 py-3 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <span className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Colar checklist bruto (opcional)
            </span>
            {rawOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          {rawOpen && (
            <div className="px-5 pb-4">
              <p className="text-xs text-muted-foreground mb-2">
                Cole aqui um checklist em texto puro para importar ou usar como referência.
              </p>
              <textarea
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="BLOCO 1 - Anamnese&#10;1. Perguntou sobre início dos sintomas?&#10;2. Questionou histórico de alergias?&#10;..."
                rows={6}
                className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-[#00F3E3]/50 transition-colors resize-none font-mono"
              />
            </div>
          )}
        </div>

        {/* ── 04 PEP ──────────────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <SectionBadge number="04" label="Padrão Esperado de Procedimento (PEP)" />
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-xs font-bold text-[#00A3A6] dark:text-[#00F3E3] tabular-nums">
                Pontuação máxima: {maxScore.toFixed(1)} pts
              </span>
              <button
                type="button"
                onClick={addBloco}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 text-white text-xs font-bold shadow-md hover:opacity-90 active:scale-95 transition-all"
              >
                <Plus className="h-3.5 w-3.5" />
                Adicionar bloco
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            {blocos.length === 0 && (
              <div className="text-center py-8 text-sm text-muted-foreground border border-dashed border-black/15 dark:border-white/15 rounded-2xl">
                Nenhum bloco ainda. Clique em "+ Adicionar bloco" para começar.
              </div>
            )}
            {blocos.map((bloco, i) => (
              <PepBloco
                key={bloco.id}
                bloco={bloco}
                index={i}
                onChange={(updated) => updateBloco(bloco.id, updated)}
                onRemove={() => removeBloco(bloco.id)}
              />
            ))}
          </div>
        </div>

        {/* ── Bottom save ─────────────────────────────────── */}
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className={cn(
            'flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm transition-all disabled:opacity-70 shadow-[0_4px_20px_rgba(0,243,227,0.25)]',
            saveStatus === 'success'
              ? 'bg-emerald-500 text-white'
              : 'bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white hover:opacity-90'
          )}
        >
          {isSaving
            ? <><Loader2 className="h-5 w-5 animate-spin" /> Salvando…</>
            : saveStatus === 'success'
            ? <><CheckCircle2 className="h-5 w-5" /> Salvo!</>
            : <><Save className="h-5 w-5" /> Salvar checklist</>
          }
        </button>
      </main>
    </div>
  );
}

// ── ViewModeBar (shared across views) ─────────────────────────
function ViewModeBar({
  mode,
  onChange,
  onSave,
  isSaving,
  saveStatus,
}: {
  mode: ViewMode;
  onChange: (m: ViewMode) => void;
  onSave: () => void;
  isSaving: boolean;
  saveStatus: 'idle' | 'success' | 'error';
}) {
  const tabs: { value: ViewMode; label: string; icon: React.ElementType }[] = [
    { value: 'edicao',   label: 'Edição',                icon: FileText },
    { value: 'medico',   label: 'Visualizar como Médico',  icon: Stethoscope },
    { value: 'paciente', label: 'Visualizar como Paciente', icon: User },
  ];

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-foreground">Novo checklist</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Construtor de Estação OSCE / Revalida</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex gap-1 bg-black/5 dark:bg-white/5 rounded-xl p-1">
          {tabs.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => onChange(value)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
                mode === value
                  ? 'bg-white dark:bg-white/10 text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden sm:block">{label}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className={cn(
            'flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-all disabled:opacity-70',
            saveStatus === 'success'
              ? 'bg-emerald-500 text-white'
              : 'bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white shadow-md hover:opacity-90 active:scale-95'
          )}
        >
          {isSaving
            ? <Loader2 className="h-4 w-4 animate-spin" />
            : saveStatus === 'success'
            ? <CheckCircle2 className="h-4 w-4" />
            : <Save className="h-4 w-4" />
          }
          <span className="hidden sm:block">
            {isSaving ? 'Salvando…' : saveStatus === 'success' ? 'Salvo!' : 'Salvar checklist'}
          </span>
        </button>
      </div>
    </div>
  );
}
