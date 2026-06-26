import { useState, useEffect, useRef } from 'react';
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
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link } from 'wouter';

type Tab = 'dashboard' | 'checklist' | 'usuarios' | 'mentorias';

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'dashboard',  label: 'Métricas',   icon: LayoutDashboard },
  { id: 'checklist',  label: 'Estações',   icon: ClipboardList   },
  { id: 'usuarios',   label: 'Usuários',   icon: Users           },
  { id: 'mentorias',  label: 'Mentorias',  icon: CalendarDays    },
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
