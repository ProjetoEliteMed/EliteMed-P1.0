import { useState, useEffect, useRef, useCallback } from 'react';
import { GlassCard } from '@/components/GlassCard';
import { Header } from '@/components/Header';
import { ThemeToggle } from '@/components/ThemeToggle';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  CalendarDays,
  TrendingUp,
  Activity,
  UserCheck,
  DollarSign,
  Plus,
  X,
  Ban,
  RefreshCcw,
  ChevronDown,
  CheckCircle2,
  Circle,
  Minus,
  Clock,
  ShieldAlert,
  ArrowLeft,
  ClipboardCheck,
  ExternalLink,
  MessageSquare,
  Loader2,
  AlertCircle,
  ChevronRight,
  FileText,
  Check,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link } from 'wouter';
import { getSupabase } from '@/lib/supabase';

type Tab = 'dashboard' | 'checklist' | 'usuarios' | 'mentorias' | 'revisar';

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'dashboard',  label: 'Métricas',         icon: LayoutDashboard },
  { id: 'revisar',    label: 'Revisar Estações',  icon: ClipboardCheck  },
  { id: 'checklist',  label: 'Estações',          icon: ClipboardList   },
  { id: 'usuarios',   label: 'Usuários',          icon: Users           },
  { id: 'mentorias',  label: 'Mentorias',         icon: CalendarDays    },
];

/* ─── mock data ─────────────────────────────────────────────── */
const MOCK_USERS = [
  { id: 1, name: 'Ana Carolina Melo',    email: 'ana@med.br',     plan: 'premium' as const },
  { id: 2, name: 'Bruno Tavares',        email: 'bruno@med.br',   plan: 'free'    as const },
  { id: 3, name: 'Cláudia Fonseca',      email: 'claudia@med.br', plan: 'premium' as const },
  { id: 4, name: 'Diego Albuquerque',    email: 'diego@med.br',   plan: 'free'    as const },
  { id: 5, name: 'Elena Rodrigues',      email: 'elena@med.br',   plan: 'premium' as const },
  { id: 6, name: 'Felipe Santos',        email: 'felipe@med.br',  plan: 'premium' as const },
];

const MOCK_MENTORIAS = [
  { id: 1, titulo: 'OSCE Cardio – Grupo A', data: '2026-07-02', hora: '19:00', vagas: 12, ocupadas: 9  },
  { id: 2, titulo: 'Cirurgia Abdominal',    data: '2026-07-05', hora: '10:00', vagas: 8,  ocupadas: 3  },
  { id: 3, titulo: 'Pediatria Urgência',    data: '2026-07-09', hora: '14:30', vagas: 10, ocupadas: 10 },
  { id: 4, titulo: 'Neurologia Clínica',    data: '2026-07-12', hora: '18:00', vagas: 8,  ocupadas: 5  },
];

const ESPECIALIDADES = ['Cardiologia','Cirurgia','Pediatria','Neurologia','Ginecologia','Ortopedia','Clínica Médica'];

type CheckItem = { id: number; text: string; grade: 'A' | 'P' | 'I' };

/* ─── live counter hook ──────────────────────────────────────── */
function useLiveCounter(base: number, variance: number, interval = 3000) {
  const [value, setValue] = useState(base);
  useEffect(() => {
    const t = setInterval(() => {
      setValue(base + Math.floor(Math.random() * variance * 2) - variance);
    }, interval);
    return () => clearInterval(t);
  }, [base, variance, interval]);
  return value;
}

/* ─── tiny line-spark SVG ────────────────────────────────────── */
function SparkLine({ points }: { points: number[] }) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const w = 120, h = 40;
  const xs = points.map((_, i) => (i / (points.length - 1)) * w);
  const ys = points.map(v => h - ((v - min) / (max - min || 1)) * (h - 4) - 2);
  const d = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${x},${ys[i]}`).join(' ');
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <defs>
        <linearGradient id="spark" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#00A3A6" />
          <stop offset="100%" stopColor="#00F3E3" />
        </linearGradient>
      </defs>
      <path d={d} fill="none" stroke="url(#spark)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ─── arc progress ───────────────────────────────────────────── */
function ArcProgress({ pct }: { pct: number }) {
  const r = 36, cx = 44, cy = 44;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct / 100);
  return (
    <svg width={88} height={88} viewBox="0 0 88 88">
      <circle cx={cx} cy={cy} r={r} fill="none" strokeWidth={8} stroke="currentColor" className="text-black/10 dark:text-white/10" />
      <circle
        cx={cx} cy={cy} r={r} fill="none" strokeWidth={8}
        stroke="url(#arcGrad)" strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={offset}
        transform={`rotate(-90 ${cx} ${cy})`}
        style={{ transition: 'stroke-dashoffset 1s ease' }}
      />
      <defs>
        <linearGradient id="arcGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#00A3A6" />
          <stop offset="100%" stopColor="#00F3E3" />
        </linearGradient>
      </defs>
      <text x={cx} y={cy + 6} textAnchor="middle" className="fill-foreground" style={{ fontSize: 14, fontWeight: 800 }}>
        {pct}%
      </text>
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════ */
export function AdminPage() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  /* metrics */
  const activeSessions   = useLiveCounter(247, 8);
  const sparkData = [182, 201, 195, 220, 238, 215, 247];

  /* checklist builder */
  const [stationName, setStationName] = useState('');
  const [especialidade, setEspecialidade] = useState(ESPECIALIDADES[0]);
  const [tempo, setTempo]               = useState('10');
  const [itemText, setItemText]         = useState('');
  const [checkItems, setCheckItems]     = useState<CheckItem[]>([]);
  const itemId = useRef(1);

  function addItem() {
    if (!itemText.trim()) return;
    setCheckItems(prev => [...prev, { id: itemId.current++, text: itemText.trim(), grade: 'A' }]);
    setItemText('');
  }
  function removeItem(id: number) { setCheckItems(prev => prev.filter(i => i.id !== id)); }
  function cycleGrade(id: number) {
    setCheckItems(prev => prev.map(i => {
      if (i.id !== id) return i;
      const next: Record<string, 'A'|'P'|'I'> = { A: 'P', P: 'I', I: 'A' };
      return { ...i, grade: next[i.grade] as 'A'|'P'|'I' };
    }));
  }

  /* users */
  const [users, setUsers] = useState(MOCK_USERS);
  function togglePlan(id: number) {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, plan: u.plan === 'premium' ? 'free' : 'premium' } : u));
  }
  const [banned, setBanned] = useState<number[]>([]);
  function toggleBan(id: number) {
    setBanned(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  return (
    <div className="min-h-[100dvh] bg-background relative pt-16 md:pl-[72px] lg:pl-56 pb-20 md:pb-0 transition-all duration-300">
      {/* bg glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-5%]  w-[600px] h-[600px] rounded-full bg-[#00A3A6]/10 blur-[120px]" />
        <div className="absolute bottom-[10%] right-[-5%] w-[400px] h-[400px] rounded-full bg-[#00F3E3]/8  blur-[100px]" />
      </div>

      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 flex flex-col gap-6">

        {/* ── page title row ── */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="h-10 w-10 rounded-xl bg-white/40 dark:bg-white/[0.04] backdrop-blur-md border border-black/5 dark:border-white/10 flex items-center justify-center hover:border-[#00F3E3]/50 transition-all">
              <ArrowLeft className="h-4 w-4 text-muted-foreground" />
            </Link>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <ShieldAlert className="h-5 w-5 text-[#00F3E3]" />
                <span className="text-xs font-bold text-[#00A3A6] dark:text-[#00F3E3] uppercase tracking-widest">Acesso Restrito</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">Painel Administrativo</h1>
            </div>
          </div>
          <ThemeToggle className="hidden sm:flex" />
        </section>

        {/* ── tab bar ── */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {TABS.map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-300',
                  active
                    ? 'bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white shadow-[0_4px_20px_rgba(0,243,227,0.3)]'
                    : 'bg-white/30 dark:bg-white/[0.04] border border-black/5 dark:border-white/10 text-muted-foreground hover:text-foreground hover:border-[#00F3E3]/40'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ── tab panels ── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            {activeTab === 'dashboard'  && <MetricsTab activeSessions={activeSessions} sparkData={sparkData} />}
            {activeTab === 'revisar'    && <RevisarEstacoesTab />}
            {activeTab === 'checklist'  && (
              <ChecklistTab
                stationName={stationName} setStationName={setStationName}
                especialidade={especialidade} setEspecialidade={setEspecialidade}
                tempo={tempo} setTempo={setTempo}
                itemText={itemText} setItemText={setItemText}
                checkItems={checkItems} addItem={addItem}
                removeItem={removeItem} cycleGrade={cycleGrade}
              />
            )}
            {activeTab === 'usuarios'  && <UsersTab users={users} banned={banned} toggleBan={toggleBan} togglePlan={togglePlan} />}
            {activeTab === 'mentorias' && <MentoriasTab />}
          </motion.div>
        </AnimatePresence>

      </main>
    </div>
  );
}

/* ══════════════════════════════════════════
   A) MÉTRICAS
══════════════════════════════════════════ */
function MetricsTab({ activeSessions, sparkData }: { activeSessions: number; sparkData: number[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

      {/* Sessões Ativas */}
      <GlassCard className="p-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Sessões Ativas</p>
          <div className="flex items-baseline gap-3">
            <span className="text-5xl font-extrabold tracking-tighter text-foreground tabular-nums">{activeSessions}</span>
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
            </span>
          </div>
          <p className="text-xs text-emerald-500 font-semibold mt-2">● Ao vivo agora</p>
        </div>
        <div className="h-14 w-14 rounded-2xl bg-black/5 dark:bg-white/5 flex items-center justify-center shrink-0">
          <Activity className="h-7 w-7 text-[#00A3A6] dark:text-[#00F3E3]" />
        </div>
      </GlassCard>

      {/* Taxa de Conclusão */}
      <GlassCard className="p-6 flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Taxa de Conclusão</p>
          <p className="text-sm text-muted-foreground mt-2">Estações concluídas</p>
          <p className="text-xs text-[#00A3A6] dark:text-[#00F3E3] font-bold mt-1">▲ 3% vs semana ant.</p>
        </div>
        <ArcProgress pct={73} />
      </GlassCard>

      {/* Novos Assinantes */}
      <GlassCard className="p-6 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Novos Assinantes</p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-extrabold tracking-tighter text-foreground">318</span>
              <span className="text-sm font-bold text-emerald-500">+15%</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Este mês</p>
          </div>
          <div className="h-14 w-14 rounded-2xl bg-black/5 dark:bg-white/5 flex items-center justify-center shrink-0">
            <TrendingUp className="h-7 w-7 text-[#00A3A6] dark:text-[#00F3E3]" />
          </div>
        </div>
        <SparkLine points={sparkData} />
      </GlassCard>

      {/* Faturamento bruto */}
      <GlassCard className="p-6 sm:col-span-2 lg:col-span-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Faturamento Bruto — Junho 2026</p>
          <p className="text-5xl font-extrabold tracking-tighter text-foreground">R$ 47.340</p>
          <p className="text-sm text-muted-foreground mt-2 font-medium">Próximo ciclo de pagamento: <span className="font-bold text-foreground">01 Jul 2026</span></p>
        </div>
        <div className="flex flex-col gap-3 shrink-0">
          {[
            { label: 'Assinaturas Premium', value: '318', color: 'text-[#00F3E3]' },
            { label: 'Plano Gratuito',      value: '1.204', color: 'text-muted-foreground' },
            { label: 'Ticket Médio',        value: 'R$ 149', color: 'text-foreground' },
          ].map(item => (
            <div key={item.label} className="flex items-center justify-between gap-8">
              <span className="text-sm text-muted-foreground font-medium">{item.label}</span>
              <span className={cn('text-sm font-bold', item.color)}>{item.value}</span>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Total usuários */}
      <GlassCard className="p-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Total Usuários</p>
          <p className="text-5xl font-extrabold tracking-tighter text-foreground">1.522</p>
          <p className="text-xs text-muted-foreground mt-2">↑ 42 esta semana</p>
        </div>
        <div className="h-14 w-14 rounded-2xl bg-black/5 dark:bg-white/5 flex items-center justify-center shrink-0">
          <UserCheck className="h-7 w-7 text-[#00A3A6] dark:text-[#00F3E3]" />
        </div>
      </GlassCard>

    </div>
  );
}

/* ══════════════════════════════════════════
   B) CONSTRUTOR DE CHECKLISTS
══════════════════════════════════════════ */
interface ChecklistTabProps {
  stationName: string; setStationName: (v: string) => void;
  especialidade: string; setEspecialidade: (v: string) => void;
  tempo: string; setTempo: (v: string) => void;
  itemText: string; setItemText: (v: string) => void;
  checkItems: CheckItem[]; addItem: () => void;
  removeItem: (id: number) => void; cycleGrade: (id: number) => void;
}

function ChecklistTab({ stationName, setStationName, especialidade, setEspecialidade, tempo, setTempo, itemText, setItemText, checkItems, addItem, removeItem, cycleGrade }: ChecklistTabProps) {

  const gradeColors: Record<string, string> = {
    A: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    P: 'bg-amber-500/20  text-amber-400  border-amber-500/30',
    I: 'bg-rose-500/20   text-rose-400   border-rose-500/30',
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

      {/* Form */}
      <GlassCard className="p-6 flex flex-col gap-5">
        <h2 className="text-base font-extrabold text-foreground tracking-tight flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-[#00F3E3]" />
          Nova Estação OSCE
        </h2>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Nome da Estação</label>
          <input
            value={stationName}
            onChange={e => setStationName(e.target.value)}
            placeholder="Ex: Exame Cardiovascular"
            className="w-full rounded-xl px-4 py-3 text-sm bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#00F3E3]/60 transition-colors"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Especialidade</label>
            <div className="relative">
              <select
                value={especialidade}
                onChange={e => setEspecialidade(e.target.value)}
                className="w-full appearance-none rounded-xl px-4 py-3 text-sm bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-foreground focus:outline-none focus:border-[#00F3E3]/60 transition-colors pr-10"
              >
                {ESPECIALIDADES.map(e => <option key={e} value={e}>{e}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Tempo (min)</label>
            <input
              type="number" min="1" max="60"
              value={tempo}
              onChange={e => setTempo(e.target.value)}
              className="w-full rounded-xl px-4 py-3 text-sm bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-foreground focus:outline-none focus:border-[#00F3E3]/60 transition-colors"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Critério de Avaliação (PEP)</label>
          <textarea
            value={itemText}
            onChange={e => setItemText(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); addItem(); } }}
            rows={3}
            placeholder="Descreva o critério… (Enter para adicionar)"
            className="w-full rounded-xl px-4 py-3 text-sm bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#00F3E3]/60 transition-colors resize-none"
          />
          <button
            onClick={addItem}
            className="self-end flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white text-sm font-bold hover:opacity-90 active:scale-95 transition-all shadow-[0_4px_15px_rgba(0,243,227,0.3)]"
          >
            <Plus className="h-4 w-4" /> Adicionar Item
          </button>
        </div>

        <button
          disabled={!stationName.trim() || checkItems.length === 0}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white font-bold text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 active:scale-[0.98] transition-all shadow-[0_4px_20px_rgba(0,243,227,0.3)] mt-2"
        >
          Publicar Estação
        </button>
      </GlassCard>

      {/* Preview */}
      <GlassCard className="p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-foreground tracking-tight">Pré-visualização</h2>
          {checkItems.length > 0 && (
            <span className="text-xs font-bold text-[#00A3A6] dark:text-[#00F3E3]">{checkItems.length} {checkItems.length === 1 ? 'item' : 'itens'}</span>
          )}
        </div>

        {stationName && (
          <div className="rounded-xl bg-gradient-to-r from-[#00A3A6]/20 to-[#00F3E3]/10 border border-[#00F3E3]/20 p-4 flex items-center justify-between">
            <div>
              <p className="font-bold text-foreground">{stationName}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{especialidade} · {tempo} min</p>
            </div>
            <Clock className="h-5 w-5 text-[#00F3E3]" />
          </div>
        )}

        {checkItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-2 py-12 text-center">
            <Circle className="h-10 w-10 text-muted-foreground/30" />
            <p className="text-sm text-muted-foreground">Adicione critérios ao checklist</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2 overflow-y-auto max-h-[360px] pr-1">
            <AnimatePresence>
              {checkItems.map(item => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  className="flex items-start gap-3 bg-black/5 dark:bg-white/5 rounded-xl px-4 py-3 group"
                >
                  <button
                    onClick={() => cycleGrade(item.id)}
                    className={cn(
                      'shrink-0 mt-0.5 h-6 w-6 rounded-md border text-[10px] font-extrabold flex items-center justify-center transition-all hover:scale-110',
                      gradeColors[item.grade]
                    )}
                    title="Clique para alternar A / P / I"
                  >
                    {item.grade}
                  </button>
                  <span className="flex-1 text-sm text-foreground font-medium leading-snug">{item.text}</span>
                  <button onClick={() => removeItem(item.id)} className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <X className="h-4 w-4 text-muted-foreground hover:text-rose-400" />
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}

        <div className="flex gap-4 text-xs font-bold text-muted-foreground mt-auto pt-2 border-t border-black/5 dark:border-white/10">
          <span className="text-emerald-400">A = Alcançado</span>
          <span className="text-amber-400">P = Parcial</span>
          <span className="text-rose-400">I = Insatisfatório</span>
        </div>
      </GlassCard>
    </div>
  );
}

/* ══════════════════════════════════════════
   C) USUÁRIOS
══════════════════════════════════════════ */
interface UsersTabProps {
  users: typeof MOCK_USERS;
  banned: number[];
  toggleBan: (id: number) => void;
  togglePlan: (id: number) => void;
}
function UsersTab({ users, banned, toggleBan, togglePlan }: UsersTabProps) {
  return (
    <GlassCard className="p-0 overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-black/5 dark:border-white/10">
        <h2 className="font-extrabold text-foreground flex items-center gap-2">
          <Users className="h-5 w-5 text-[#00F3E3]" />
          Gerenciador de Usuários
        </h2>
        <span className="text-xs text-muted-foreground font-semibold">{users.length} registros</span>
      </div>

      {/* desktop table */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-black/5 dark:border-white/10">
              {['Nome','E-mail','Plano','Ações'].map(h => (
                <th key={h} className="text-left px-6 py-3 text-xs font-bold text-muted-foreground uppercase tracking-widest">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map(user => {
              const isBanned = banned.includes(user.id);
              return (
                <tr key={user.id} className={cn('border-b border-black/5 dark:border-white/10 last:border-0 transition-colors', isBanned ? 'opacity-50 bg-rose-500/5' : 'hover:bg-black/5 dark:hover:bg-white/5')}>
                  <td className="px-6 py-4 font-semibold text-foreground">{user.name}</td>
                  <td className="px-6 py-4 text-muted-foreground">{user.email}</td>
                  <td className="px-6 py-4">
                    <span className={cn('px-2.5 py-1 rounded-full text-xs font-bold border', user.plan === 'premium' ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25' : 'bg-white/10 text-muted-foreground border-black/10 dark:border-white/10')}>
                      {user.plan === 'premium' ? '● Premium' : '○ Gratuito'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleBan(user.id)}
                        className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all hover:scale-105 active:scale-95',
                          isBanned
                            ? 'bg-rose-500/20 text-rose-400 border-rose-500/30 hover:bg-rose-500/30'
                            : 'bg-black/5 dark:bg-white/5 text-muted-foreground border-black/10 dark:border-white/10 hover:text-rose-400 hover:border-rose-500/30'
                        )}
                      >
                        <Ban className="h-3 w-3" />
                        {isBanned ? 'Suspenso' : 'Banir'}
                      </button>
                      <button
                        onClick={() => togglePlan(user.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border bg-black/5 dark:bg-white/5 text-muted-foreground border-black/10 dark:border-white/10 hover:text-[#00F3E3] hover:border-[#00F3E3]/30 transition-all hover:scale-105 active:scale-95"
                      >
                        <RefreshCcw className="h-3 w-3" />
                        Alterar Plano
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* mobile cards */}
      <div className="sm:hidden flex flex-col divide-y divide-black/5 dark:divide-white/10">
        {users.map(user => {
          const isBanned = banned.includes(user.id);
          return (
            <div key={user.id} className={cn('px-4 py-4 flex flex-col gap-3', isBanned && 'opacity-50 bg-rose-500/5')}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-foreground text-sm">{user.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{user.email}</p>
                </div>
                <span className={cn('shrink-0 px-2 py-1 rounded-full text-[10px] font-bold border', user.plan === 'premium' ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25' : 'bg-white/10 text-muted-foreground border-black/10 dark:border-white/10')}>
                  {user.plan === 'premium' ? 'Premium' : 'Gratuito'}
                </span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => toggleBan(user.id)} className={cn('flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold border transition-all', isBanned ? 'bg-rose-500/20 text-rose-400 border-rose-500/30' : 'bg-black/5 dark:bg-white/5 text-muted-foreground border-black/10 dark:border-white/10')}>
                  <Ban className="h-3 w-3" />{isBanned ? 'Suspenso' : 'Banir'}
                </button>
                <button onClick={() => togglePlan(user.id)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold border bg-black/5 dark:bg-white/5 text-muted-foreground border-black/10 dark:border-white/10">
                  <RefreshCcw className="h-3 w-3" />Alterar Plano
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}

/* ══════════════════════════════════════════
   E) REVISAR ESTAÇÕES (Supabase real)
══════════════════════════════════════════ */

type StationStatus = 'Pendente' | 'Em_Analise' | 'Publicado' | 'Ajustes_Necessarios' | 'Recusado';

type FilterTab = 'Pendente' | 'Em_Analise' | 'Publicado' | 'todas';

interface StationRow {
  id: string;
  titulo: string;
  grande_area: string;
  sub_area: string | null;
  status: StationStatus;
  created_at: string;
  criado_por: string;
  feedback_admin: string | null;
  briefing_porta: string;
  roteiro_ator: string;
}

interface Impresso {
  id: string;
  nome_impresso: string;
  arquivo_url: string;
}

interface PepItem {
  id: string;
  bloco_titulo: string;
  descricao_item: string;
  peso_adequado: number;
  peso_parcial: number;
  peso_inadequado: number;
  ordem: number;
}

interface ProfileRow { id: string; nome_completo: string | null; }

const AREA_LABELS: Record<string, string> = {
  CM: 'Clínica Médica', CIR: 'Cirurgia', PED: 'Pediatria',
  GO: 'Ginecologia e Obs.', MFC: 'Medicina de Família',
};

const AREA_COLORS: Record<string, string> = {
  CM:  'bg-[#00F3E3]/15 text-[#00A3A6] dark:text-[#00F3E3] border-[#00F3E3]/25',
  CIR: 'bg-orange-500/15 text-orange-500 border-orange-500/25',
  PED: 'bg-blue-500/15   text-blue-500   border-blue-500/25',
  GO:  'bg-pink-500/15   text-pink-500   border-pink-500/25',
  MFC: 'bg-purple-500/15 text-purple-500 border-purple-500/25',
};

const STATUS_BADGE: Record<StationStatus, { label: string; cls: string }> = {
  Pendente:           { label: 'Pendente',          cls: 'bg-amber-500/15 text-amber-500 border-amber-500/25' },
  Em_Analise:         { label: 'Em Análise',         cls: 'bg-blue-500/15   text-blue-500   border-blue-500/25' },
  Publicado:          { label: 'Publicado',          cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25' },
  Ajustes_Necessarios:{ label: 'Ajustes Necessários',cls: 'bg-orange-500/15 text-orange-400 border-orange-500/25' },
  Recusado:           { label: 'Recusado',           cls: 'bg-rose-500/15   text-rose-400   border-rose-500/25' },
};

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'Pendente',  label: 'Pendentes'  },
  { id: 'Em_Analise',label: 'Em Análise' },
  { id: 'Publicado', label: 'Publicadas' },
  { id: 'todas',     label: 'Todas'      },
];

function groupPepByBloco(items: PepItem[]): { titulo: string; items: PepItem[] }[] {
  const map = new Map<string, PepItem[]>();
  [...items].sort((a, b) => a.ordem - b.ordem).forEach(it => {
    const key = it.bloco_titulo || 'Sem Bloco';
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(it);
  });
  return Array.from(map.entries()).map(([titulo, items]) => ({ titulo, items }));
}

function RevisarEstacoesTab() {
  const [filterTab, setFilterTab]   = useState<FilterTab>('Pendente');
  const [stations, setStations]     = useState<StationRow[]>([]);
  const [profiles, setProfiles]     = useState<Record<string, string>>({});
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState<string | null>(null);

  // Detail / audit modal
  const [selected, setSelected]     = useState<StationRow | null>(null);
  const [impressos, setImpressos]   = useState<Impresso[]>([]);
  const [pepItems, setPepItems]     = useState<PepItem[]>([]);
  const [feedback, setFeedback]     = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMsg, setActionMsg]   = useState<{ ok: boolean; text: string } | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // ── Fetch list ────────────────────────────────────────────────
  const fetchStations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = getSupabase()
        .from('stations')
        .select('id,titulo,grande_area,sub_area,status,created_at,criado_por,feedback_admin,briefing_porta,roteiro_ator')
        .order('created_at', { ascending: false });

      if (filterTab !== 'todas') {
        query = query.eq('status', filterTab);
      }

      const { data, error: qErr } = await query;
      if (qErr) throw qErr;

      const rows = (data ?? []) as StationRow[];
      setStations(rows);

      // Fetch profile names
      const ids = [...new Set(rows.map(r => r.criado_por))];
      if (ids.length > 0) {
        const { data: profs } = await getSupabase()
          .from('profiles')
          .select('id,nome_completo')
          .in('id', ids);
        const map: Record<string, string> = {};
        (profs ?? []).forEach((p: ProfileRow) => { map[p.id] = p.nome_completo ?? 'Sem nome'; });
        setProfiles(map);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [filterTab]);

  useEffect(() => { fetchStations(); }, [fetchStations]);

  // ── Open detail ───────────────────────────────────────────────
  async function openDetail(station: StationRow) {
    setSelected(station);
    setFeedback(station.feedback_admin ?? '');
    setActionMsg(null);
    setDetailLoading(true);
    try {
      const [{ data: imp }, { data: pep }] = await Promise.all([
        getSupabase().from('station_impressos').select('*').eq('station_id', station.id),
        getSupabase().from('station_pep_items').select('*').eq('station_id', station.id).order('ordem'),
      ]);
      setImpressos((imp ?? []) as Impresso[]);
      setPepItems((pep ?? []) as PepItem[]);
    } finally {
      setDetailLoading(false);
    }
  }

  function closeDetail() { setSelected(null); setActionMsg(null); }

  // ── Audit actions ─────────────────────────────────────────────
  async function applyAction(newStatus: StationStatus) {
    if (!selected) return;
    if (newStatus === 'Ajustes_Necessarios' && !feedback.trim()) {
      setActionMsg({ ok: false, text: 'Preencha o feedback antes de solicitar ajustes.' });
      return;
    }
    setActionLoading(true);
    setActionMsg(null);
    try {
      const { error: upErr } = await getSupabase()
        .from('stations')
        .update({ status: newStatus, feedback_admin: feedback.trim() || null })
        .eq('id', selected.id);
      if (upErr) throw upErr;
      setActionMsg({ ok: true, text: `Status atualizado para "${STATUS_BADGE[newStatus].label}" com sucesso!` });
      setStations(prev => prev.map(s => s.id === selected.id ? { ...s, status: newStatus } : s));
      setSelected(prev => prev ? { ...prev, status: newStatus } : null);
      setTimeout(() => { closeDetail(); fetchStations(); }, 1800);
    } catch (e) {
      setActionMsg({ ok: false, text: (e as Error).message });
    } finally {
      setActionLoading(false);
    }
  }

  const blocos = groupPepByBloco(pepItems);
  const maxScore = pepItems.reduce((s, it) => s + it.peso_adequado, 0);

  return (
    <>
      {/* ── List view ─────────────────────────────────────── */}
      <div className="flex flex-col gap-5">

        {/* Filter tabs + refresh */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex gap-1.5 bg-black/5 dark:bg-white/5 rounded-xl p-1">
            {FILTER_TABS.map(ft => (
              <button
                key={ft.id}
                onClick={() => setFilterTab(ft.id)}
                className={cn(
                  'px-4 py-2 rounded-lg text-xs font-bold transition-all',
                  filterTab === ft.id
                    ? 'bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {ft.label}
              </button>
            ))}
          </div>
          <button
            onClick={fetchStations}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-black/10 dark:border-white/10 text-muted-foreground hover:text-foreground hover:border-[#00F3E3]/40 transition-all"
          >
            <RefreshCcw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} />
            Atualizar
          </button>
        </div>

        {/* States */}
        {loading && (
          <div className="flex items-center justify-center py-16 gap-3 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span className="text-sm font-semibold">Carregando estações…</span>
          </div>
        )}

        {error && (
          <GlassCard className="p-5 flex items-start gap-3 border-rose-500/30">
            <AlertCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-rose-400">Erro ao carregar</p>
              <p className="text-xs text-muted-foreground mt-0.5">{error}</p>
              <p className="text-xs text-muted-foreground mt-1">Verifique se as variáveis <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_ANON_KEY</code> estão configuradas.</p>
            </div>
          </GlassCard>
        )}

        {!loading && !error && stations.length === 0 && (
          <GlassCard className="p-12 flex flex-col items-center gap-3 text-center">
            <ClipboardCheck className="h-10 w-10 text-muted-foreground/30" />
            <p className="text-sm font-semibold text-muted-foreground">Nenhuma estação encontrada neste filtro.</p>
          </GlassCard>
        )}

        {!loading && stations.length > 0 && (
          <GlassCard className="p-0 overflow-hidden">
            {/* Table header */}
            <div className="hidden sm:grid grid-cols-[1fr_160px_120px_100px_44px] gap-4 px-5 py-3 border-b border-black/5 dark:border-white/10">
              {['Estação', 'Colaborador', 'Grande Área', 'Status', ''].map(h => (
                <span key={h} className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{h}</span>
              ))}
            </div>

            <div className="divide-y divide-black/5 dark:divide-white/10">
              {stations.map((st, i) => {
                const badge = STATUS_BADGE[st.status];
                const areaBadge = AREA_COLORS[st.grande_area] ?? 'bg-black/10 text-foreground border-black/10';
                const stMaxScore = pepItems.filter(p => p.id).length; // placeholder — detail fetched on open
                return (
                  <motion.div
                    key={st.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    onClick={() => openDetail(st)}
                    className="hidden sm:grid grid-cols-[1fr_160px_120px_100px_44px] gap-4 px-5 py-4 items-center cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-foreground text-sm truncate group-hover:text-[#00A3A6] dark:group-hover:text-[#00F3E3] transition-colors">{st.titulo}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">{new Date(st.created_at).toLocaleDateString('pt-BR')}</p>
                    </div>
                    <p className="text-sm text-muted-foreground font-medium truncate">{profiles[st.criado_por] ?? '—'}</p>
                    <span className={cn('px-2 py-1 rounded-full text-[10px] font-bold border w-fit', areaBadge)}>
                      {AREA_LABELS[st.grande_area] ?? st.grande_area}
                    </span>
                    <span className={cn('px-2 py-1 rounded-full text-[10px] font-bold border w-fit', badge.cls)}>
                      {badge.label}
                    </span>
                    <ChevronRight className="h-4 w-4 text-muted-foreground/50 group-hover:text-[#00F3E3] transition-colors justify-self-end" />
                  </motion.div>
                );
              })}

              {/* Mobile cards */}
              {stations.map((st) => {
                const badge = STATUS_BADGE[st.status];
                const areaBadge = AREA_COLORS[st.grande_area] ?? 'bg-black/10 text-foreground border-black/10';
                return (
                  <div
                    key={`m-${st.id}`}
                    onClick={() => openDetail(st)}
                    className="sm:hidden px-4 py-4 flex items-start justify-between gap-3 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-sm text-foreground truncate">{st.titulo}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{profiles[st.criado_por] ?? '—'}</p>
                      <div className="flex gap-2 mt-2 flex-wrap">
                        <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-bold border', areaBadge)}>{AREA_LABELS[st.grande_area] ?? st.grande_area}</span>
                        <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-bold border', badge.cls)}>{badge.label}</span>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground/50 shrink-0 mt-1" />
                  </div>
                );
              })}
            </div>
          </GlassCard>
        )}
      </div>

      {/* ── Audit modal ───────────────────────────────────── */}
      <AnimatePresence>
        {selected && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeDetail}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            />

            {/* Panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 16 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="fixed inset-4 md:inset-8 z-50 flex flex-col rounded-3xl bg-background border border-black/10 dark:border-white/10 shadow-2xl overflow-hidden"
            >
              {/* Modal header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-black/5 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] shrink-0">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-bold border', STATUS_BADGE[selected.status].cls)}>
                      {STATUS_BADGE[selected.status].label}
                    </span>
                    <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-bold border', AREA_COLORS[selected.grande_area] ?? 'border-black/10')}>
                      {AREA_LABELS[selected.grande_area] ?? selected.grande_area}
                    </span>
                  </div>
                  <h2 className="font-extrabold text-foreground text-lg tracking-tight">{selected.titulo}</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Por <span className="font-semibold text-foreground">{profiles[selected.criado_por] ?? '—'}</span>
                    {' · '}{new Date(selected.created_at).toLocaleDateString('pt-BR')}
                  </p>
                </div>
                <button onClick={closeDetail} className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5 transition-all">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Modal body */}
              <div className="flex-1 overflow-y-auto">
                {detailLoading ? (
                  <div className="flex items-center justify-center h-64 gap-3 text-muted-foreground">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span className="text-sm font-semibold">Carregando detalhes…</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-0 h-full">

                    {/* Left — case data */}
                    <div className="p-6 flex flex-col gap-5 overflow-y-auto border-r border-black/5 dark:border-white/10">

                      {/* Briefing */}
                      <div>
                        <p className="text-[10px] font-bold text-[#00A3A6] dark:text-[#00F3E3] uppercase tracking-widest mb-2 flex items-center gap-1.5">
                          <FileText className="h-3.5 w-3.5" /> Briefing da Porta
                        </p>
                        <div className="rounded-xl bg-black/[0.03] dark:bg-white/[0.03] border border-black/8 dark:border-white/8 p-4 text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                          {selected.briefing_porta || <span className="text-muted-foreground italic">Não preenchido</span>}
                        </div>
                      </div>

                      {/* Roteiro */}
                      <div>
                        <p className="text-[10px] font-bold text-purple-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                          <MessageSquare className="h-3.5 w-3.5" /> Roteiro do Ator / IA
                        </p>
                        <div className="rounded-xl bg-purple-500/5 border border-purple-500/15 p-4 text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                          {selected.roteiro_ator || <span className="text-muted-foreground italic">Não preenchido</span>}
                        </div>
                      </div>

                      {/* Impressos */}
                      {impressos.length > 0 && (
                        <div>
                          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Exames / Impressos</p>
                          <div className="flex flex-col gap-2">
                            {impressos.map(imp => (
                              <a
                                key={imp.id}
                                href={imp.arquivo_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 text-sm text-[#00A3A6] dark:text-[#00F3E3] hover:underline"
                              >
                                <FileText className="h-3.5 w-3.5 shrink-0" />
                                {imp.nome_impresso}
                                <ExternalLink className="h-3 w-3 opacity-60" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* PEP */}
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">PEP — Padrão Esperado</p>
                          <span className="text-xs font-extrabold text-[#00A3A6] dark:text-[#00F3E3]">
                            {maxScore.toFixed(1)} pts máximo
                          </span>
                        </div>
                        {blocos.length === 0 ? (
                          <p className="text-xs text-muted-foreground italic">Nenhum item de PEP cadastrado.</p>
                        ) : (
                          <div className="flex flex-col gap-3">
                            {blocos.map((bloco, bi) => (
                              <div key={bi} className="rounded-xl border border-black/8 dark:border-white/10 overflow-hidden">
                                <div className="flex items-center gap-2 px-4 py-2.5 bg-black/[0.03] dark:bg-white/[0.03] border-b border-black/8 dark:border-white/10">
                                  <span className="h-5 w-5 rounded-full bg-[#00A3A6] dark:bg-[#00F3E3] text-white dark:text-black text-[10px] font-extrabold flex items-center justify-center shrink-0">{bi + 1}</span>
                                  <span className="text-xs font-bold text-foreground">{bloco.titulo}</span>
                                  <span className="ml-auto text-[10px] text-[#00A3A6] dark:text-[#00F3E3] font-bold tabular-nums">
                                    {bloco.items.reduce((s, it) => s + it.peso_adequado, 0).toFixed(1)} pts
                                  </span>
                                </div>
                                <div className="divide-y divide-black/5 dark:divide-white/10">
                                  {bloco.items.map((item, ii) => (
                                    <div key={item.id} className="px-4 py-3 grid grid-cols-[1fr_auto] gap-3 items-start">
                                      <div>
                                        <p className="text-xs font-semibold text-foreground">{ii + 1}. {item.descricao_item}</p>
                                      </div>
                                      <div className="flex flex-col gap-0.5 text-right shrink-0">
                                        <span className="text-[10px] text-emerald-500 font-bold">✓ {item.peso_adequado}</span>
                                        <span className="text-[10px] text-amber-500 font-bold">⚠ {item.peso_parcial}</span>
                                        <span className="text-[10px] text-rose-400 font-bold">✕ {item.peso_inadequado}</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right — auditor panel */}
                    <div className="p-6 flex flex-col gap-4 bg-black/[0.015] dark:bg-white/[0.015]">
                      <div>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-1.5">
                          <MessageSquare className="h-3.5 w-3.5" /> Painel do Auditor
                        </p>

                        <label className="text-xs font-semibold text-foreground/80 uppercase tracking-wider block mb-1.5">
                          Feedback para o colaborador
                        </label>
                        <textarea
                          value={feedback}
                          onChange={e => setFeedback(e.target.value)}
                          placeholder="Descreva os pontos de melhoria, aprovação ou justificativa de recusa…"
                          rows={8}
                          className="w-full px-4 py-3 rounded-xl bg-white/60 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-[#00F3E3]/50 transition-colors resize-none"
                        />
                        <p className="text-[10px] text-muted-foreground mt-1">
                          Obrigatório ao solicitar ajustes. Recomendado para todas as ações.
                        </p>
                      </div>

                      {/* Status message */}
                      <AnimatePresence>
                        {actionMsg && (
                          <motion.div
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className={cn(
                              'flex items-start gap-2.5 px-4 py-3 rounded-xl border text-sm font-semibold',
                              actionMsg.ok
                                ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-500'
                                : 'bg-rose-500/10 border-rose-400/30 text-rose-400'
                            )}
                          >
                            {actionMsg.ok ? <Check className="h-4 w-4 shrink-0 mt-0.5" /> : <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />}
                            {actionMsg.text}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Action buttons */}
                      <div className="flex flex-col gap-2.5 mt-auto pt-4 border-t border-black/5 dark:border-white/10">
                        <button
                          onClick={() => applyAction('Publicado')}
                          disabled={actionLoading}
                          className="flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white text-sm font-extrabold transition-all disabled:opacity-60 active:scale-[0.98] shadow-[0_4px_15px_rgba(34,197,94,0.3)]"
                        >
                          {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                          Aprovar e Publicar
                        </button>

                        <button
                          onClick={() => applyAction('Ajustes_Necessarios')}
                          disabled={actionLoading}
                          className="flex items-center justify-center gap-2 py-3 rounded-xl bg-amber-500/90 hover:bg-amber-400 text-white text-sm font-extrabold transition-all disabled:opacity-60 active:scale-[0.98] shadow-[0_4px_15px_rgba(245,158,11,0.25)]"
                        >
                          {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <AlertCircle className="h-4 w-4" />}
                          Solicitar Ajustes
                        </button>

                        <button
                          onClick={() => applyAction('Recusado')}
                          disabled={actionLoading}
                          className="flex items-center justify-center gap-2 py-3 rounded-xl bg-rose-500/90 hover:bg-rose-500 text-white text-sm font-extrabold transition-all disabled:opacity-60 active:scale-[0.98] shadow-[0_4px_15px_rgba(239,68,68,0.25)]"
                        >
                          {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
                          Recusar e Arquivar
                        </button>

                        <button
                          onClick={closeDetail}
                          className="py-2.5 rounded-xl border border-black/10 dark:border-white/10 text-xs font-semibold text-muted-foreground hover:text-foreground transition-all"
                        >
                          Fechar sem ação
                        </button>
                      </div>
                    </div>

                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

/* ══════════════════════════════════════════
   D) MENTORIAS & FATURAMENTO
══════════════════════════════════════════ */
function MentoriasTab() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

      {/* agenda */}
      <div className="lg:col-span-2 flex flex-col gap-4">
        <h2 className="font-extrabold text-foreground flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-[#00F3E3]" />
          Próximas Sessões de Mentoria
        </h2>
        {MOCK_MENTORIAS.map((m, i) => {
          const pct = Math.round((m.ocupadas / m.vagas) * 100);
          const full = m.ocupadas >= m.vagas;
          return (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
            >
              <GlassCard className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <p className="font-bold text-foreground truncate">{m.titulo}</p>
                    <span className={cn('shrink-0 text-[10px] font-bold px-2 py-1 rounded-full border', full ? 'bg-rose-500/15 text-rose-400 border-rose-500/25' : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25')}>
                      {full ? 'Lotado' : 'Vagas'}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground font-semibold mb-3">
                    <span>📅 {new Date(m.data + 'T00:00:00').toLocaleDateString('pt-BR', { day:'2-digit', month:'short' })}</span>
                    <span>🕐 {m.hora}</span>
                    <span>👥 {m.ocupadas}/{m.vagas}</span>
                  </div>
                  <div className="w-full h-1.5 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
                    <div
                      className={cn('h-full rounded-full transition-all', full ? 'bg-rose-400' : 'bg-gradient-to-r from-[#00A3A6] to-[#00F3E3]')}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                <div className="flex sm:flex-col gap-2 shrink-0">
                  <button className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-xs font-bold text-muted-foreground hover:text-foreground hover:border-[#00F3E3]/30 transition-all">
                    Editar
                  </button>
                  <button className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs font-bold text-rose-400 hover:bg-rose-500/20 transition-all">
                    Cancelar
                  </button>
                </div>
              </GlassCard>
            </motion.div>
          );
        })}

        <button className="flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-dashed border-[#00F3E3]/30 text-sm font-bold text-muted-foreground hover:text-[#00F3E3] hover:border-[#00F3E3]/60 transition-all">
          <Plus className="h-4 w-4" /> Nova Sessão de Mentoria
        </button>
      </div>

      {/* faturamento */}
      <div className="flex flex-col gap-4">
        <h2 className="font-extrabold text-foreground flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-[#00F3E3]" />
          Faturamento
        </h2>

        <GlassCard className="p-6 flex flex-col gap-5">
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Receita Bruta (Jun)</p>
            <p className="text-4xl font-extrabold tracking-tighter text-foreground">R$ 47.340</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-emerald-400 text-xs font-bold">▲ 12% vs mai</span>
            </div>
          </div>

          <div className="w-full h-px bg-black/5 dark:bg-white/10" />

          {[
            { label: 'Assinaturas Ativas', value: '318', icon: CheckCircle2, color: 'text-[#00F3E3]' },
            { label: 'Cancelamentos',      value: '7',   icon: Minus,        color: 'text-rose-400' },
            { label: 'Taxa de Retenção',   value: '97%', icon: TrendingUp,   color: 'text-emerald-400' },
          ].map(row => {
            const Icon = row.icon;
            return (
              <div key={row.label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className={cn('h-4 w-4', row.color)} />
                  <span className="text-sm text-muted-foreground font-medium">{row.label}</span>
                </div>
                <span className={cn('text-sm font-bold', row.color)}>{row.value}</span>
              </div>
            );
          })}

          <div className="w-full h-px bg-black/5 dark:bg-white/10" />

          <div className="rounded-xl bg-gradient-to-r from-[#00A3A6]/20 to-[#00F3E3]/10 border border-[#00F3E3]/20 p-4">
            <p className="text-xs font-bold text-muted-foreground mb-1">Próximo Repasse</p>
            <p className="text-lg font-extrabold text-foreground">01 Jul 2026</p>
            <p className="text-xs text-[#00A3A6] dark:text-[#00F3E3] font-semibold mt-1">R$ 44.200 estimado (líquido)</p>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
