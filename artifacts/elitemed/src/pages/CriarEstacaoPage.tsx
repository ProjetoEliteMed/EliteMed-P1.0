import { useState, useMemo } from 'react';
import { useLocation } from 'wouter';
import {
  Save, Loader2, CheckCircle2, AlertTriangle, Plus, ChevronDown, ChevronUp,
  FileText, Paperclip, Trash2, Stethoscope, User, Edit3,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { getSupabase } from '@/lib/supabase';
import { PepBloco, type PepBlocoData } from '@/components/pep/PepBloco';
import { Header } from '@/components/Header';
import { motion, AnimatePresence } from 'framer-motion';

// ── Types ───────────────────────────────────────────────────────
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

const VIEW_TABS: { id: ViewMode; label: string; icon: React.ElementType }[] = [
  { id: 'edicao',   label: 'Edição',                  icon: Edit3       },
  { id: 'medico',   label: 'Visualizar como Médico',  icon: Stethoscope },
  { id: 'paciente', label: 'Visualizar como Paciente', icon: User        },
];

// ── Helpers ─────────────────────────────────────────────────────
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

// ── Design atoms ────────────────────────────────────────────────
function SectionNum({ n }: { n: string }) {
  return (
    <span className={cn(
      'flex-shrink-0 h-7 w-7 rounded-full text-xs font-extrabold',
      'bg-[#00A3A6] dark:bg-[#00F3E3] text-white dark:text-black',
      'flex items-center justify-center shadow-sm shadow-[#00F3E3]/20'
    )}>
      {n}
    </span>
  );
}

function SectionHeader({ n, label }: { n: string; label: string }) {
  return (
    <div className="flex items-center gap-2.5 mb-3">
      <SectionNum n={n} />
      <h2 className="text-sm font-extrabold text-foreground tracking-tight">{label}</h2>
    </div>
  );
}

const fieldCls = cn(
  'w-full px-3 rounded-xl text-sm text-foreground',
  'bg-black/[0.04] dark:bg-white/[0.04]',
  'border border-black/10 dark:border-white/10',
  'placeholder:text-muted-foreground/40',
  'focus:outline-none focus:border-[#00F3E3]/55',
  'transition-colors'
);

function FieldHint({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] text-muted-foreground/70 mt-1 leading-snug">{children}</p>;
}

function SectionCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn(
      'rounded-2xl overflow-hidden',
      'border border-black/[0.07] dark:border-white/[0.08]',
      'border-t-[2.5px] border-t-[#00A3A6] dark:border-t-[#00F3E3]',
      'bg-white/55 dark:bg-white/[0.025] backdrop-blur-sm',
      'p-5',
      className
    )}>
      {children}
    </div>
  );
}

// ── Save button (shared) ─────────────────────────────────────────
function SaveBtn({
  onClick, loading, status,
}: {
  onClick: () => void;
  loading: boolean;
  status: 'idle' | 'success' | 'error';
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className={cn(
        'flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-bold transition-all disabled:opacity-70 shrink-0',
        status === 'success'
          ? 'bg-emerald-500 text-white'
          : 'bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white shadow-[0_4px_20px_rgba(0,243,227,0.22)] hover:opacity-90 active:scale-95'
      )}
    >
      {loading
        ? <Loader2 className="h-4 w-4 animate-spin" />
        : status === 'success'
        ? <CheckCircle2 className="h-4 w-4" />
        : <Save className="h-4 w-4" />
      }
      <span className="hidden sm:inline">
        {loading ? 'Salvando…' : status === 'success' ? 'Salvo!' : 'Salvar checklist'}
      </span>
    </button>
  );
}

// ── Top sticky bar with tab switcher ────────────────────────────
function TopBar({
  mode, onMode, onSave, loading, status,
}: {
  mode: ViewMode;
  onMode: (m: ViewMode) => void;
  onSave: () => void;
  loading: boolean;
  status: 'idle' | 'success' | 'error';
}) {
  return (
    <div className={cn(
      'sticky top-16 z-30 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8',
      'bg-background/80 dark:bg-background/90 backdrop-blur-xl',
      'border-b border-black/[0.06] dark:border-white/[0.07]'
    )}>
      {/* Row 1: title + save */}
      <div className="flex items-center justify-between gap-4 py-3">
        <div>
          <h1 className="text-lg font-extrabold tracking-tight text-foreground leading-none">Novo checklist</h1>
          <p className="text-[11px] text-muted-foreground mt-0.5">Construtor de Estação OSCE / Revalida</p>
        </div>
        <SaveBtn onClick={onSave} loading={loading} status={status} />
      </div>

      {/* Row 2: tab switcher with underline */}
      <div className="flex items-end gap-0 overflow-x-auto scrollbar-none">
        {VIEW_TABS.map(({ id, label, icon: Icon }) => {
          const active = mode === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onMode(id)}
              className={cn(
                'relative flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-all',
                active
                  ? 'text-[#00A3A6] dark:text-[#00F3E3]'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              {label}
              {active && (
                <motion.span
                  layoutId="tab-underline"
                  className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#00A3A6] dark:bg-[#00F3E3] rounded-t"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// Main component
// ══════════════════════════════════════════════════════════════
export function CriarEstacaoPage() {
  const { user, profile } = useAuth();
  const [, setLocation] = useLocation();

  const [viewMode, setViewMode]     = useState<ViewMode>('edicao');
  const [titulo, setTitulo]         = useState('');
  const [grandeArea, setGrandeArea] = useState('');
  const [subArea, setSubArea]       = useState('');
  const [cenario, setCenario]       = useState('');
  const [descricao, setDescricao]   = useState('');
  const [roteiro, setRoteiro]       = useState('');
  const [impressos, setImpressos]   = useState<Impresso[]>([]);
  const [blocos, setBlocos]         = useState<PepBlocoData[]>([newBloco(0)]);
  const [rawOpen, setRawOpen]       = useState(false);
  const [rawText, setRawText]       = useState('');

  const [isSaving, setIsSaving]     = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [saveMsg, setSaveMsg]       = useState('');

  const maxScore = useMemo(
    () => blocos.reduce((s, b) => s + b.items.reduce((s2, it) => s2 + it.peso_adequado, 0), 0),
    [blocos]
  );

  // ── Impressos ─────────────────────────────────────────────────
  const addImpresso    = () => setImpressos((p) => [...p, newImpresso()]);
  const removeImpresso = (id: string) => setImpressos((p) => p.filter((i) => i.id !== id));
  const updateImpresso = (id: string, patch: Partial<Impresso>) =>
    setImpressos((p) => p.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  // ── Blocos ────────────────────────────────────────────────────
  const addBloco    = () => setBlocos((p) => [...p, newBloco(p.length)]);
  const removeBloco = (id: string) => setBlocos((p) => p.filter((b) => b.id !== id));
  const updateBloco = (id: string, up: PepBlocoData) =>
    setBlocos((p) => p.map((b) => (b.id === id ? up : b)));

  // ── Save ──────────────────────────────────────────────────────
  async function handleSave() {
    if (!user || !profile) return;
    if (!titulo.trim() || !grandeArea || !cenario.trim() || !roteiro.trim()) {
      setSaveStatus('error');
      setSaveMsg('Preencha ao menos: Nome, Grande Área, Cenário e Roteiro do paciente.');
      setTimeout(() => setSaveStatus('idle'), 4000);
      return;
    }
    setIsSaving(true);
    setSaveStatus('idle');
    try {
      const initialStatus = profile.role === 'admin' ? 'Publicado' : 'Pendente';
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
      const sid = station.id as string;

      const validImp = impressos.filter((i) => i.nome.trim() && i.url.trim());
      if (validImp.length > 0) {
        const { error: impErr } = await getSupabase()
          .from('station_impressos')
          .insert(validImp.map((i) => ({
            station_id: sid,
            nome_impresso: i.nome.trim(),
            arquivo_url: i.url.trim(),
          })));
        if (impErr) throw impErr;
      }

      const pepRows = blocos.flatMap((b, bi) =>
        b.items.map((it, ii) => ({
          station_id: sid,
          bloco_titulo: b.titulo.trim() || `BLOCO ${bi + 1}`,
          descricao_item: it.titulo.trim() || it.descricao.trim() || '(item)',
          peso_adequado: it.peso_adequado,
          peso_parcial: it.peso_parcial,
          peso_inadequado: it.peso_inadequado,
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
      setSaveMsg(
        initialStatus === 'Publicado'
          ? 'Estação publicada com sucesso!'
          : 'Checklist enviado para revisão! Status: Pendente.'
      );
      setTimeout(() => setLocation('/dashboard'), 2500);
    } catch (err) {
      setSaveStatus('error');
      setSaveMsg((err as Error).message ?? 'Erro ao salvar. Tente novamente.');
      setTimeout(() => setSaveStatus('idle'), 5000);
    } finally {
      setIsSaving(false);
    }
  }

  const barProps = {
    mode: viewMode, onMode: setViewMode,
    onSave: handleSave, loading: isSaving, status: saveStatus,
  };

  // ── MÉDICO preview ────────────────────────────────────────────
  if (viewMode === 'medico') {
    return (
      <div className="min-h-[100dvh] bg-background pt-16 md:pl-[72px] lg:pl-56 pb-20 md:pb-0">
        <Header />
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <TopBar {...barProps} />
          <div className="py-8">
            <div className="rounded-2xl border-2 border-[#00F3E3]/25 bg-white/50 dark:bg-white/[0.03] p-6 space-y-4">
              <span className="text-xs font-bold text-[#00A3A6] dark:text-[#00F3E3] uppercase tracking-widest">Briefing — Porta da Estação</span>
              <h2 className="text-xl font-extrabold text-foreground">{titulo || '(sem título)'}</h2>
              <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">{cenario || '(cenário não preenchido)'}</p>
              {impressos.filter((i) => i.nome).length > 0 && (
                <div className="pt-3 border-t border-black/10 dark:border-white/10">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Exames disponíveis</p>
                  {impressos.filter((i) => i.nome).map((i) => (
                    <div key={i.id} className="flex items-center gap-2 text-sm text-foreground mt-1">
                      <FileText className="h-4 w-4 text-[#00A3A6] dark:text-[#00F3E3]" /> {i.nome}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── PACIENTE preview ──────────────────────────────────────────
  if (viewMode === 'paciente') {
    return (
      <div className="min-h-[100dvh] bg-background pt-16 md:pl-[72px] lg:pl-56 pb-20 md:pb-0">
        <Header />
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <TopBar {...barProps} />
          <div className="py-8">
            <div className="rounded-2xl border-2 border-purple-500/25 bg-white/50 dark:bg-white/[0.03] p-6 space-y-4">
              <span className="text-xs font-bold text-purple-500 uppercase tracking-widest">Roteiro do Paciente Ator / IA</span>
              <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">{roteiro || '(roteiro não preenchido)'}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── EDIÇÃO view ───────────────────────────────────────────────
  return (
    <div className="min-h-[100dvh] bg-background relative pt-16 md:pl-[72px] lg:pl-56 pb-28 md:pb-8 transition-all duration-300">
      {/* Ambient glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-8%] right-[-4%] w-[480px] h-[480px] rounded-full bg-[#00F3E3]/6 blur-[120px]" />
        <div className="absolute bottom-[15%] left-[3%] w-[280px] h-[280px] rounded-full bg-purple-500/5 blur-[100px]" />
      </div>

      <Header />

      {/* Toast */}
      <AnimatePresence>
        {saveStatus !== 'idle' && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className={cn(
              'fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-5 py-3 rounded-2xl shadow-2xl text-sm font-semibold backdrop-blur-xl border',
              saveStatus === 'success'
                ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-500'
                : 'bg-rose-500/10 border-rose-400/30 text-rose-400'
            )}
          >
            {saveStatus === 'success'
              ? <CheckCircle2 className="h-4 w-4 shrink-0" />
              : <AlertTriangle className="h-4 w-4 shrink-0" />}
            {saveMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sticky top bar */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <TopBar {...barProps} />
      </div>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-4 relative z-10 flex flex-col gap-5">

        {/* ── Classificação ───────────────────────────────── */}
        <SectionCard>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Name spans full width */}
            <div className="sm:col-span-3 flex flex-col gap-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.12em]">
                Nome do checklist
              </label>
              <input
                type="text"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex: Insuficiência Cardíaca Descompensada"
                className={cn(fieldCls, 'h-10 font-semibold')}
              />
            </div>

            {/* Grande área */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.12em]">
                Grande área
              </label>
              <select
                value={grandeArea}
                onChange={(e) => setGrandeArea(e.target.value)}
                className={cn(fieldCls, 'h-10 font-semibold')}
              >
                <option value="">Selecione…</option>
                {GRANDES_AREAS.map((a) => (
                  <option key={a.value} value={a.value}>{a.label}</option>
                ))}
              </select>
            </div>

            {/* Subárea */}
            <div className="sm:col-span-2 flex flex-col gap-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.12em]">
                Subárea
              </label>
              <input
                type="text"
                value={subArea}
                onChange={(e) => setSubArea(e.target.value)}
                placeholder="Ex: Cardiologia"
                className={cn(fieldCls, 'h-10 font-semibold')}
              />
            </div>
          </div>
        </SectionCard>

        {/* ── 01 Tarefas ──────────────────────────────────── */}
        <div>
          <SectionHeader n="01" label="Tarefas" />
          <SectionCard>
            <div className="flex flex-col gap-5">
              <div>
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.12em]">
                  Cenário de atuação (Briefing da Porta)
                </label>
                <textarea
                  value={cenario}
                  onChange={(e) => setCenario(e.target.value)}
                  placeholder="Você é médico residente de plantão. Ao chegar à porta da estação, lê:&#10;&#10;Paciente de 67 anos, sexo masculino, com dispneia progressiva há 3 dias..."
                  rows={5}
                  className={cn(fieldCls, 'mt-1.5 py-2.5 resize-none leading-relaxed')}
                />
                <FieldHint>O cenário impresso na porta da estação. Deve ser lido pelo candidato antes de entrar.</FieldHint>
              </div>

              <div>
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.12em]">
                  Descrição do caso (uso interno)
                </label>
                <textarea
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Contexto clínico completo, diagnóstico esperado, objetivos pedagógicos..."
                  rows={3}
                  className={cn(fieldCls, 'mt-1.5 py-2.5 resize-none leading-relaxed')}
                />
                <FieldHint>Descrição interna para organização. Não é exibida ao candidato.</FieldHint>
              </div>
            </div>
          </SectionCard>
        </div>

        {/* ── 02 Exames / Impressos ───────────────────────── */}
        <div>
          <SectionHeader n="02" label="Exames / Impressos" />
          <SectionCard>
            <div className="flex flex-col gap-2.5">
              {impressos.length === 0 && (
                <p className="text-xs text-center text-muted-foreground/60 py-4 border border-dashed border-black/10 dark:border-white/10 rounded-xl">
                  Nenhum exame adicionado.
                </p>
              )}
              <AnimatePresence initial={false}>
                {impressos.map((imp) => (
                  <motion.div
                    key={imp.id}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex gap-2.5 items-center"
                  >
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={imp.nome}
                        onChange={(e) => updateImpresso(imp.id, { nome: e.target.value })}
                        placeholder="Ex: Radiografia de Tórax"
                        className={cn(fieldCls, 'h-9')}
                      />
                      <input
                        type="url"
                        value={imp.url}
                        onChange={(e) => updateImpresso(imp.id, { url: e.target.value })}
                        placeholder="URL do arquivo (PDF ou imagem)"
                        className={cn(fieldCls, 'h-9')}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeImpresso(imp.id)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10 transition-all shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
              <button
                type="button"
                onClick={addImpresso}
                className="flex items-center gap-1.5 self-start mt-1 px-3.5 py-2 rounded-xl text-xs font-semibold border border-black/10 dark:border-white/10 text-muted-foreground hover:text-foreground hover:border-[#00F3E3]/40 transition-all"
              >
                <Paperclip className="h-3.5 w-3.5" />
                Adicionar exame / laudo
              </button>
            </div>
          </SectionCard>
        </div>

        {/* ── 03 Roteiro do paciente ───────────────────────── */}
        <div>
          <SectionHeader n="03" label="Roteiro do Paciente" />
          <SectionCard>
            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.12em]">
              Roteiro do ator / IA
            </label>
            <textarea
              value={roteiro}
              onChange={(e) => setRoteiro(e.target.value)}
              placeholder={
                'Você é um paciente de 67 anos chamado José. Está com falta de ar há 3 dias...\n\n' +
                'Sintomas a relatar quando perguntado:\n' +
                '- Dispneia aos mínimos esforços\n' +
                '- Ortopneia (dorme com 3 travesseiros)\n' +
                '- Edema de membros inferiores\n\n' +
                'Não revele informações espontaneamente. Aguarde ser questionado.'
              }
              rows={8}
              className={cn(fieldCls, 'mt-1.5 py-2.5 resize-none leading-relaxed')}
            />
            <FieldHint>Instruções secretas do ator simulado ou da IA. Nunca exibido ao candidato durante a estação.</FieldHint>
          </SectionCard>
        </div>

        {/* ── Accordion: colar checklist bruto ────────────── */}
        <div className={cn(
          'rounded-2xl overflow-hidden',
          'border border-dashed border-black/12 dark:border-white/12',
          'bg-black/[0.015] dark:bg-white/[0.015]'
        )}>
          <button
            type="button"
            onClick={() => setRawOpen((v) => !v)}
            className="w-full flex items-center justify-between px-5 py-3.5 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <span className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Colar checklist bruto
              <span className="text-xs font-normal opacity-60">(opcional)</span>
            </span>
            {rawOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          <AnimatePresence initial={false}>
            {rawOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-5 pb-5 pt-1">
                  <p className="text-xs text-muted-foreground/70 mb-2">
                    Cole aqui um checklist em texto puro para importar ou usar como referência.
                  </p>
                  <textarea
                    value={rawText}
                    onChange={(e) => setRawText(e.target.value)}
                    placeholder={'BLOCO 1 - Anamnese\n1. Perguntou sobre início dos sintomas?\n2. Questionou histórico de alergias?\n...'}
                    rows={7}
                    className={cn(fieldCls, 'py-2.5 font-mono text-xs resize-none leading-relaxed')}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── 04 PEP ──────────────────────────────────────── */}
        <div>
          {/* PEP header row */}
          <div className="flex items-center gap-2.5 mb-3">
            <SectionNum n="04" />
            <h2 className="text-sm font-extrabold text-foreground tracking-tight">
              Padrão Esperado de Procedimento (PEP)
            </h2>
            <div className="ml-auto flex items-center gap-3 shrink-0">
              <span className="text-xs font-extrabold text-[#00A3A6] dark:text-[#00F3E3] tabular-nums">
                Pontuação máxima: {maxScore.toFixed(1)} pts
              </span>
              <button
                type="button"
                onClick={addBloco}
                className={cn(
                  'flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all',
                  'bg-gradient-to-r from-fuchsia-600 to-pink-500 text-white',
                  'shadow-[0_3px_12px_rgba(217,70,239,0.3)]',
                  'hover:opacity-90 active:scale-95'
                )}
              >
                <Plus className="h-3.5 w-3.5" />
                Adicionar bloco
              </button>
            </div>
          </div>

          {/* Blocos */}
          <div className="flex flex-col gap-4">
            {blocos.length === 0 && (
              <div className="text-center py-10 text-sm text-muted-foreground border border-dashed border-black/12 dark:border-white/12 rounded-2xl">
                Nenhum bloco ainda. Clique em "+ Adicionar bloco" para começar.
              </div>
            )}
            {blocos.map((bloco, i) => (
              <PepBloco
                key={bloco.id}
                bloco={bloco}
                index={i}
                onChange={(up) => updateBloco(bloco.id, up)}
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
            'flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm transition-all disabled:opacity-70',
            'shadow-[0_6px_24px_rgba(0,243,227,0.22)]',
            saveStatus === 'success'
              ? 'bg-emerald-500 text-white'
              : 'bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white hover:opacity-90 active:scale-[0.99]'
          )}
        >
          {isSaving
            ? <><Loader2 className="h-5 w-5 animate-spin" /> Salvando…</>
            : saveStatus === 'success'
            ? <><CheckCircle2 className="h-5 w-5" /> Salvo com sucesso!</>
            : <><Save className="h-5 w-5" /> Salvar checklist</>
          }
        </button>

      </main>
    </div>
  );
}
