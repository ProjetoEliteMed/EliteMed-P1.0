import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/GlassCard';
import { Header } from '@/components/Header';
import { useLocation } from 'wouter';
import {
  Stethoscope,
  ClipboardList,
  Dice5,
  ChevronRight,
  Clock,
  FileText,
  Lock,
  Unlock,
  CheckSquare,
  X,
  Star,
  Download,
  Home,
  AlertTriangle,
  Eye,
  EyeOff,
  Heart,
  Activity,
  Zap,
  Image,
  TestTube,
  ArrowLeft,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

type Phase = 'role-select' | 'prep' | 'active' | 'feedback';
type Role = 'doctor' | 'patient' | 'random';
type ViewAs = 'doctor' | 'patient';
type Tab = 'tarefas' | 'impressos' | 'pep';
type ChecklistScore = 'adequate' | 'partial' | 'inadequate' | null;

// ─── Mock Data ─────────────────────────────────────────────────────────────────

const EXAM_ITEMS = [
  { id: 'ecg',    label: 'Eletrocardiograma (ECG)',    icon: Activity },
  { id: 'trop',   label: 'Troponina sérica',           icon: TestTube },
  { id: 'rx',     label: 'Radiografia de tórax PA',   icon: Image    },
  { id: 'hemo',   label: 'Hemograma completo',         icon: TestTube },
  { id: 'eco',    label: 'Ecocardiograma',             icon: Heart    },
];

const CHECKLIST_ITEMS = [
  { id: 'hands',    label: 'Lavou as mãos ao entrar?' },
  { id: 'intro',    label: 'Se apresentou ao paciente?' },
  { id: 'bp',       label: 'Aferiu a pressão arterial?' },
  { id: 'ausculta', label: 'Realizou ausculta cardíaca e pulmonar?' },
  { id: 'exams',    label: 'Solicitou exames pertinentes?' },
  { id: 'dx',       label: 'Discutiu hipóteses diagnósticas?' },
  { id: 'tx',       label: 'Explicou o plano de tratamento ao paciente?' },
  { id: 'empathy',  label: 'Demonstrou empatia e boa comunicação?' },
];

const CASE_TEXT = `Paciente do sexo masculino, 45 anos, apresenta-se à emergência com queixa de dor torácica em aperto, de início há 2 horas, com irradiação para o membro superior esquerdo e mandíbula. Refere sudorese intensa e náuseas. Nega alergias. Faz uso de Atorvastatina e Metformina.

Frequência cardíaca: 92 bpm · PA: 155/95 mmHg · SpO₂: 96% · FR: 18 irpm

**Tarefa:** Realize a anamnese dirigida, exame físico cardiovascular e respiratório, solicite os exames pertinentes, comunique ao paciente as hipóteses diagnósticas e o plano de conduta imediata. Você tem 10 minutos.`;

const PATIENT_SCRIPT = `**Seu Papel:** Paciente — Fábio Andrade, 45 anos, motorista de caminhão.

**Contexto Pessoal:** Fuma há 20 anos (1 maço/dia), estressado com dívidas. Nunca ia ao médico. Tem medo de "coisa séria".

**Como Simular:**
— Segure o lado esquerdo do peito e faça expressão de dor ao ser tocado
— Diga: *"Doutora(a), essa dor tá me espremendo o peito desde 2 horas atrás"*
— Se perguntado sobre irradiação: *"Desce pelo braço esquerdo e sobe pro queixo"*
— Se perguntado sobre suor: mostre as mãos suadas e diga que se sentiu enjoado
— Se o médico não se apresentar, espere e fique mais resistente
— Se ele não lavar as mãos, comente: *"O senhor vai me examinar assim?"*

**Achados ao Exame:** Coração: bulhas normorítmicas, sem sopros · Pulmões: murmúrio vesicular diminuído na base direita · Abdome: sem alterações`;

// ─── Helpers ────────────────────────────────────────────────────────────────────

function fmt(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function calcScore(scores: Record<string, ChecklistScore>): number {
  const filled = Object.values(scores).filter(Boolean);
  if (filled.length === 0) return 0;
  const points = filled.reduce((acc, v) => acc + (v === 'adequate' ? 2 : v === 'partial' ? 1 : 0), 0);
  return Math.round((points / (CHECKLIST_ITEMS.length * 2)) * 100);
}

// ─── Sub-views ──────────────────────────────────────────────────────────────────

// PHASE A — Role Selection
function RoleSelect({ onAdvance }: { onAdvance: (role: Role) => void }) {
  const [selected, setSelected] = useState<Role | null>(null);
  const [, setLocation] = useLocation();

  const cards: { id: Role; label: string; sub: string; Icon: React.FC<{ className?: string }> }[] = [
    { id: 'doctor',  label: 'Médico (Candidato)',           sub: 'Recebe o caso clínico e deve conduzir a consulta.', Icon: Stethoscope  },
    { id: 'patient', label: 'Paciente Ator / Avaliador',   sub: 'Interpreta o paciente e pontua o checklist OSCE.',  Icon: ClipboardList },
    { id: 'random',  label: 'Aleatório',                   sub: 'O sistema sorteia seu papel automaticamente.',       Icon: Dice5        },
  ];

  return (
    <div className="min-h-[100dvh] bg-background flex items-center justify-center px-4 pt-16 pb-20 md:pb-4 md:pl-[72px] lg:pl-56">
      <Header />
      <div className="w-full max-w-xl flex flex-col gap-6">
        {/* Back */}
        <button onClick={() => setLocation('/lobby')} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors w-fit">
          <ArrowLeft className="w-4 h-4" /> Voltar ao Lobby
        </button>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <GlassCard className="p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#00F3E3]/10 border border-[#00F3E3]/20 mb-4">
                <Zap className="w-7 h-7 text-[#00F3E3]" />
              </div>
              <h1 className="text-2xl font-bold text-foreground">Qual será seu papel?</h1>
              <p className="text-sm text-muted-foreground mt-1">Escolha como você participará desta simulação</p>
            </div>

            {/* Cards */}
            <div className="flex flex-col gap-3 mb-8">
              {cards.map(({ id, label, sub, Icon }) => (
                <button
                  key={id}
                  onClick={() => setSelected(id)}
                  className={`w-full text-left flex items-center gap-4 p-4 rounded-2xl border transition-all duration-200 ${
                    selected === id
                      ? 'border-[#00F3E3]/60 bg-[#00F3E3]/10 shadow-[0_0_20px_rgba(0,243,227,0.15)]'
                      : 'border-black/5 dark:border-white/10 bg-white/20 dark:bg-white/[0.02] hover:bg-white/40 dark:hover:bg-white/[0.05]'
                  }`}
                >
                  <div className={`flex items-center justify-center w-11 h-11 rounded-xl shrink-0 transition-colors ${selected === id ? 'bg-[#00F3E3]/20' : 'bg-black/5 dark:bg-white/10'}`}>
                    <Icon className={`w-5 h-5 ${selected === id ? 'text-[#00F3E3]' : 'text-muted-foreground'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold text-sm ${selected === id ? 'text-[#00F3E3]' : 'text-foreground'}`}>{label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{sub}</p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center transition-all ${selected === id ? 'border-[#00F3E3] bg-[#00F3E3]' : 'border-black/20 dark:border-white/20'}`}>
                    {selected === id && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>
                </button>
              ))}
            </div>

            <button
              disabled={!selected}
              onClick={() => selected && onAdvance(selected)}
              className="w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white shadow-[0_0_20px_rgba(0,243,227,0.4)] enabled:hover:shadow-[0_0_30px_rgba(0,243,227,0.6)] enabled:hover:scale-[1.01]"
            >
              Avançar <ChevronRight className="w-4 h-4" />
            </button>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
}

// PHASE B — Preparation
function PrepScreen({ role, onStart }: { role: Role; onStart: () => void }) {
  // Resolve random role once on mount so rerenders don't flip it
  const resolvedRoleRef = useRef<'doctor' | 'patient'>(
    role === 'random' ? (Math.random() > 0.5 ? 'doctor' : 'patient') : role
  );
  const resolvedRole = resolvedRoleRef.current;

  const [countdown, setCountdown] = useState(5);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (resolvedRole === 'doctor' && !started) {
      const interval = setInterval(() => {
        setCountdown((c) => {
          if (c <= 1) { clearInterval(interval); setStarted(true); return 0; }
          return c - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
    return undefined;
  }, [resolvedRole, started]);

  useEffect(() => {
    if (started) {
      const t = setTimeout(onStart, 800);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [started, onStart]);

  const circumference = 2 * Math.PI * 36;
  const progress = (countdown / 5) * 100;

  return (
    <div className="min-h-[100dvh] bg-background flex items-center justify-center px-4 pt-16 pb-20 md:pb-4 md:pl-[72px] lg:pl-56">
      <Header />
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-[#00F3E3]/5 blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
          <GlassCard className="p-10 flex flex-col items-center gap-6 text-center">
            {resolvedRole === 'doctor' ? (
              <>
                {/* Doctor waiting — countdown ring */}
                <div className="relative flex items-center justify-center w-28 h-28">
                  <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 112 112">
                    <circle cx="56" cy="56" r="48" fill="none" stroke="currentColor" strokeWidth="4" className="text-black/5 dark:text-white/10" />
                    <circle cx="56" cy="56" r="48" fill="none" stroke="#00F3E3" strokeWidth="4" strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 48}
                      strokeDashoffset={(2 * Math.PI * 48) * (1 - progress / 100)}
                      style={{ transition: 'stroke-dashoffset 0.9s linear' }}
                    />
                  </svg>
                  <div className="flex flex-col items-center">
                    <span className="text-4xl font-bold text-[#00F3E3] tabular-nums">{countdown}</span>
                    <span className="text-xs text-muted-foreground">seg</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00A3A6]/10 border border-[#00A3A6]/30 text-[#00A3A6] text-xs font-medium">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#00A3A6] animate-pulse" />
                    Papel: Médico Candidato
                  </div>
                  <h2 className="text-xl font-bold text-foreground">Lendo o caso clínico...</h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Aguardando o paciente iniciar a estação. Use esse tempo para ler o caso na porta da sala.
                  </p>
                </div>

                <div className="w-full p-4 rounded-xl bg-[#00F3E3]/5 border border-[#00F3E3]/20 text-left">
                  <p className="text-xs text-muted-foreground font-medium mb-1">CASO CLÍNICO — ESTAÇÃO DE CARDIOLOGIA</p>
                  <p className="text-sm text-foreground leading-relaxed">
                    Paciente masculino, 45 anos. Dor torácica em aperto há 2 horas com irradiação para MSE e mandíbula.
                    Conduta médica imediata.
                  </p>
                </div>
              </>
            ) : (
              <>
                {/* Patient — configure and start */}
                <div className="w-16 h-16 rounded-2xl bg-[#00F3E3]/10 border border-[#00F3E3]/20 flex items-center justify-center">
                  <ClipboardList className="w-8 h-8 text-[#00F3E3]" />
                </div>
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00F3E3]/10 border border-[#00F3E3]/30 text-[#00A3A6] text-xs font-medium">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#00F3E3] animate-pulse" />
                    Papel: Paciente Ator / Avaliador
                  </div>
                  <h2 className="text-xl font-bold text-foreground">Configurando a Sala</h2>
                  <p className="text-sm text-muted-foreground">Revise o roteiro e defina a duração da estação.</p>
                </div>

                {/* Duration selector */}
                <div className="w-full flex flex-col gap-2">
                  <label className="text-xs text-muted-foreground font-medium text-left">Duração da estação</label>
                  <div className="flex gap-2">
                    {[5, 10, 15].map((min) => (
                      <button key={min} className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-all ${min === 10 ? 'border-[#00F3E3]/60 bg-[#00F3E3]/10 text-[#00F3E3]' : 'border-black/10 dark:border-white/10 text-muted-foreground hover:text-foreground'}`}>
                        {min} min
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={onStart}
                  className="w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white shadow-[0_0_20px_rgba(0,243,227,0.4)] hover:shadow-[0_0_30px_rgba(0,243,227,0.6)] hover:scale-[1.01] transition-all"
                >
                  <Zap className="w-4 h-4" /> Iniciar Estação
                </button>
              </>
            )}
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
}

// PHASE C — Active Station
function ActiveStation({
  onEnd,
  examsReleased,
  setExamsReleased,
  checklist,
  setChecklist,
}: {
  onEnd: () => void;
  examsReleased: Record<string, boolean>;
  setExamsReleased: (v: Record<string, boolean>) => void;
  checklist: Record<string, ChecklistScore>;
  setChecklist: (v: Record<string, ChecklistScore>) => void;
}) {
  const [timeLeft, setTimeLeft] = useState(600);
  const [tab, setTab] = useState<Tab>('tarefas');
  const [viewAs, setViewAs] = useState<ViewAs>('doctor');
  const [showEndConfirm, setShowEndConfirm] = useState(false);

  const isUrgent = timeLeft < 60;

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(interval); onEnd(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [onEnd]);

  const tabs: { id: Tab; label: string }[] = [
    { id: 'tarefas',   label: 'Tarefas'   },
    { id: 'impressos', label: 'Impressos' },
    { id: 'pep',       label: 'PEP / Checklist' },
  ];

  function releaseExam(id: string) {
    setExamsReleased({ ...examsReleased, [id]: true });
  }

  function setChecklistItem(id: string, score: ChecklistScore) {
    setChecklist({ ...checklist, [id]: checklist[id] === score ? null : score });
  }

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col pt-16 md:pl-[72px] lg:pl-56 pb-20 md:pb-0 transition-all">
      <Header />

      {/* ── TOP BAR: Timer + Controls ── */}
      <div className="sticky top-16 z-30 w-full px-4 py-3 bg-background/90 backdrop-blur-xl border-b border-black/5 dark:border-white/10">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4 flex-wrap">
          {/* Timer */}
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono font-bold text-2xl transition-all ${
              isUrgent
                ? 'text-red-400 bg-red-500/10 border border-red-400/30 animate-pulse'
                : 'text-[#00F3E3] bg-[#00F3E3]/5 border border-[#00F3E3]/20'
            }`}>
              {isUrgent && <AlertTriangle className="w-5 h-5 shrink-0" />}
              <Clock className="w-5 h-5 shrink-0" />
              {fmt(timeLeft)}
            </div>
            {isUrgent && <span className="text-xs text-red-400 font-semibold animate-pulse hidden sm:inline">Menos de 1 minuto!</span>}
          </div>

          {/* Role toggle */}
          <div className="flex items-center gap-1.5 px-1.5 py-1.5 rounded-xl bg-white/40 dark:bg-white/[0.03] border border-black/5 dark:border-white/10">
            {(['doctor', 'patient'] as ViewAs[]).map((v) => (
              <button
                key={v}
                onClick={() => setViewAs(v)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  viewAs === v
                    ? 'bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {v === 'doctor' ? <><Eye className="w-3.5 h-3.5" /> Médico</> : <><EyeOff className="w-3.5 h-3.5" /> Paciente</>}
              </button>
            ))}
          </div>

          {/* End button */}
          <button
            onClick={() => setShowEndConfirm(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-red-400/40 bg-red-500/10 text-red-400 text-sm font-semibold hover:bg-red-500/20 transition-all shrink-0"
          >
            <X className="w-4 h-4" /> Encerrar
          </button>
        </div>

        {/* Tab bar */}
        <div className="max-w-4xl mx-auto mt-3 flex gap-1 p-1 rounded-xl bg-white/30 dark:bg-white/[0.02] border border-black/5 dark:border-white/10">
          {tabs.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex-1 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                tab === id
                  ? 'bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* ── TAB CONTENT ── */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${tab}-${viewAs}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >

            {/* ─── TAREFAS ─────────────────────────── */}
            {tab === 'tarefas' && viewAs === 'doctor' && (
              <GlassCard className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <FileText className="w-5 h-5 text-[#00F3E3]" />
                  <h2 className="font-bold text-foreground">Caso Clínico — Cardiologia</h2>
                  <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-[#00A3A6]/10 text-[#00A3A6] font-medium border border-[#00A3A6]/20">Estação OSCE</span>
                </div>
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  {CASE_TEXT.split('\n\n').map((para, i) => (
                    <p key={i} className="text-sm text-foreground leading-relaxed mb-3 last:mb-0">{para}</p>
                  ))}
                </div>
              </GlassCard>
            )}

            {tab === 'tarefas' && viewAs === 'patient' && (
              <GlassCard className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <ClipboardList className="w-5 h-5 text-[#00F3E3]" />
                  <h2 className="font-bold text-foreground">Roteiro do Paciente Ator</h2>
                  <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-500 font-medium border border-amber-400/20">Confidencial</span>
                </div>
                <div className="flex flex-col gap-4">
                  {PATIENT_SCRIPT.split('\n\n').map((block, i) => {
                    const [title, ...rest] = block.split('\n');
                    const cleanTitle = title.replace(/\*\*/g, '');
                    return (
                      <div key={i} className={`p-4 rounded-xl ${i === 0 ? 'bg-amber-400/5 border border-amber-400/20' : 'bg-white/20 dark:bg-white/[0.02] border border-black/5 dark:border-white/10'}`}>
                        <p className="text-xs font-bold text-amber-500 mb-2 uppercase tracking-wide">{cleanTitle}</p>
                        {rest.map((line, j) => (
                          <p key={j} className="text-sm text-foreground leading-relaxed mb-1 last:mb-0">
                            {line.startsWith('—') ? <span className="text-muted-foreground italic">{line}</span> : line.replace(/\*\*/g, '')}
                          </p>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </GlassCard>
            )}

            {/* ─── IMPRESSOS ────────────────────────── */}
            {tab === 'impressos' && viewAs === 'doctor' && (
              <GlassCard className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <FileText className="w-5 h-5 text-[#00F3E3]" />
                  <h2 className="font-bold text-foreground">Exames Solicitados</h2>
                </div>
                <div className="flex flex-col gap-3">
                  {EXAM_ITEMS.map(({ id, label, icon: Icon }) => {
                    const released = examsReleased[id];
                    return (
                      <div key={id} className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${released ? 'border-[#00F3E3]/30 bg-[#00F3E3]/5' : 'border-black/5 dark:border-white/10 bg-white/20 dark:bg-white/[0.02]'}`}>
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${released ? 'bg-[#00F3E3]/15' : 'bg-black/5 dark:bg-white/10'}`}>
                          <Icon className={`w-4 h-4 ${released ? 'text-[#00F3E3]' : 'text-muted-foreground'}`} />
                        </div>
                        <p className="flex-1 text-sm font-medium text-foreground">{label}</p>
                        {released ? (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-[#00F3E3] font-semibold flex items-center gap-1">
                              <Unlock className="w-3 h-3" /> Liberado
                            </span>
                            <button className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 text-muted-foreground" title="Baixar">
                              <Download className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Lock className="w-3 h-3" /> Aguardando liberação
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </GlassCard>
            )}

            {tab === 'impressos' && viewAs === 'patient' && (
              <GlassCard className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Unlock className="w-5 h-5 text-[#00F3E3]" />
                  <h2 className="font-bold text-foreground">Liberação de Exames</h2>
                  <p className="ml-auto text-xs text-muted-foreground">Clique para liberar ao médico</p>
                </div>
                <div className="flex flex-col gap-3">
                  {EXAM_ITEMS.map(({ id, label, icon: Icon }) => {
                    const released = examsReleased[id];
                    return (
                      <div key={id} className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${released ? 'border-[#00F3E3]/30 bg-[#00F3E3]/5' : 'border-black/5 dark:border-white/10 bg-white/20 dark:bg-white/[0.02]'}`}>
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${released ? 'bg-[#00F3E3]/15' : 'bg-black/5 dark:bg-white/10'}`}>
                          <Icon className={`w-4 h-4 ${released ? 'text-[#00F3E3]' : 'text-muted-foreground'}`} />
                        </div>
                        <p className="flex-1 text-sm font-medium text-foreground">{label}</p>
                        <button
                          onClick={() => !released && releaseExam(id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                            released
                              ? 'bg-[#00F3E3]/10 text-[#00F3E3] border border-[#00F3E3]/30 cursor-default'
                              : 'bg-green-500/20 border border-green-500/40 text-green-500 hover:bg-green-500/30'
                          }`}
                        >
                          {released ? <><Unlock className="w-3 h-3" /> Liberado</> : <><Unlock className="w-3 h-3" /> Liberar</>}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </GlassCard>
            )}

            {/* ─── PEP ──────────────────────────────── */}
            {tab === 'pep' && viewAs === 'doctor' && (
              <GlassCard className="p-10 flex flex-col items-center gap-4 text-center">
                <div className="w-14 h-14 rounded-2xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center">
                  <Lock className="w-7 h-7 text-amber-500" />
                </div>
                <div>
                  <h2 className="font-bold text-foreground text-lg mb-1">Conteúdo Restrito</h2>
                  <p className="text-sm text-muted-foreground max-w-xs mx-auto leading-relaxed">
                    O Prontuário e o Checklist de Avaliação OSCE são restritos ao Avaliador durante a simulação. Você terá acesso ao resultado completo no relatório final.
                  </p>
                </div>
                <div className="px-4 py-3 rounded-xl bg-amber-400/5 border border-amber-400/20">
                  <p className="text-xs text-amber-500 font-medium">Foque na consulta — o checklist é preenchido pelo avaliador em tempo real.</p>
                </div>
              </GlassCard>
            )}

            {tab === 'pep' && viewAs === 'patient' && (
              <GlassCard className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <CheckSquare className="w-5 h-5 text-[#00F3E3]" />
                  <h2 className="font-bold text-foreground">Checklist de Avaliação OSCE</h2>
                  <span className="ml-auto text-xs font-semibold text-foreground">
                    {Object.values(checklist).filter(Boolean).length}/{CHECKLIST_ITEMS.length} avaliados
                  </span>
                </div>

                <div className="flex flex-col gap-2 mb-4">
                  {CHECKLIST_ITEMS.map(({ id, label }) => (
                    <div key={id} className="flex items-center gap-3 p-3 rounded-xl bg-white/20 dark:bg-white/[0.02] border border-black/5 dark:border-white/10">
                      <p className="flex-1 text-sm text-foreground leading-snug">{label}</p>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {(
                          [
                            { score: 'adequate'   as ChecklistScore, label: 'A', color: 'bg-[#00A3A6] border-[#00A3A6]',   ring: 'ring-[#00A3A6]/40' },
                            { score: 'partial'    as ChecklistScore, label: 'P', color: 'bg-amber-500 border-amber-500',    ring: 'ring-amber-500/40' },
                            { score: 'inadequate' as ChecklistScore, label: 'I', color: 'bg-red-500 border-red-500',         ring: 'ring-red-500/40'   },
                          ]
                        ).map(({ score, label: lbl, color, ring }) => (
                          <button
                            key={score}
                            onClick={() => setChecklistItem(id, score)}
                            title={score === 'adequate' ? 'Adequado' : score === 'partial' ? 'Parcial' : 'Inadequado'}
                            className={`w-7 h-7 rounded-full text-xs font-bold border-2 transition-all flex items-center justify-center ${
                              checklist[id] === score
                                ? `${color} text-white ring-2 ${ring} scale-110`
                                : 'border-black/10 dark:border-white/20 text-muted-foreground hover:border-current'
                            }`}
                          >
                            {lbl}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Score preview */}
                <div className="p-3 rounded-xl bg-[#00F3E3]/5 border border-[#00F3E3]/20 flex items-center justify-between">
                  <span className="text-sm text-muted-foreground font-medium">Pontuação parcial</span>
                  <span className="text-lg font-bold text-[#00F3E3]">{calcScore(checklist)}%</span>
                </div>
              </GlassCard>
            )}

          </motion.div>
        </AnimatePresence>
      </main>

      {/* End confirmation overlay */}
      <AnimatePresence>
        {showEndConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-sm"
            >
              <GlassCard className="p-8 text-center flex flex-col items-center gap-5">
                <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-400/30 flex items-center justify-center">
                  <X className="w-7 h-7 text-red-400" />
                </div>
                <div>
                  <h2 className="font-bold text-foreground text-lg mb-1">Encerrar simulação?</h2>
                  <p className="text-sm text-muted-foreground">Esta ação é irreversível. Você será levado ao relatório final.</p>
                </div>
                <div className="flex gap-3 w-full">
                  <button onClick={() => setShowEndConfirm(false)} className="flex-1 py-3 rounded-xl border border-black/10 dark:border-white/10 text-muted-foreground text-sm font-semibold hover:text-foreground transition-all">
                    Continuar
                  </button>
                  <button onClick={onEnd} className="flex-1 py-3 rounded-xl bg-red-500/20 border border-red-500/40 text-red-400 text-sm font-semibold hover:bg-red-500/30 transition-all">
                    Encerrar
                  </button>
                </div>
              </GlassCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// PHASE D — Feedback
function FeedbackScreen({
  checklist,
  onHome,
}: {
  checklist: Record<string, ChecklistScore>;
  onHome: () => void;
}) {
  const [stars, setStars] = useState(0);
  const [hovered, setHovered] = useState(0);
  const score = calcScore(checklist);

  const scoreColor =
    score >= 75 ? 'text-[#00F3E3]' :
    score >= 50 ? 'text-amber-400' :
    'text-red-400';

  const scoreLabel =
    score >= 75 ? 'Aprovado ✓' :
    score >= 50 ? 'Recuperação' :
    'Reprovado';

  const scoreBg =
    score >= 75 ? 'from-[#00A3A6] to-[#00F3E3]' :
    score >= 50 ? 'from-amber-500 to-amber-400' :
    'from-red-600 to-red-400';

  return (
    <div className="min-h-[100dvh] bg-background pt-16 md:pl-[72px] lg:pl-56 pb-20 md:pb-4 transition-all">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-8 flex flex-col gap-6">
        {/* Score hero */}
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <GlassCard className="p-8 flex flex-col items-center gap-4 text-center">
            <div className={`w-28 h-28 rounded-full bg-gradient-to-br ${scoreBg} flex items-center justify-center shadow-[0_0_40px_rgba(0,243,227,0.3)]`}>
              <span className="text-4xl font-extrabold text-white">{score}%</span>
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest mb-1">Resultado Final</p>
              <h1 className={`text-3xl font-extrabold ${scoreColor}`}>{scoreLabel}</h1>
              <p className="text-sm text-muted-foreground mt-1">Estação de Cardiologia — OSCE Revalida</p>
            </div>

            {/* Star rating */}
            <div className="flex flex-col items-center gap-2 pt-2">
              <p className="text-sm text-muted-foreground">Dificuldade da estação</p>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    onMouseEnter={() => setHovered(n)}
                    onMouseLeave={() => setHovered(0)}
                    onClick={() => setStars(n)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-7 h-7 transition-colors ${
                        n <= (hovered || stars)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-black/15 dark:text-white/15'
                      }`}
                    />
                  </button>
                ))}
              </div>
              {stars > 0 && <p className="text-xs text-muted-foreground">Obrigado pelo feedback!</p>}
            </div>
          </GlassCard>
        </motion.div>

        {/* PEP unlocked checklist */}
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
          <GlassCard className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <CheckSquare className="w-5 h-5 text-[#00F3E3]" />
              <h2 className="font-bold text-foreground">Prontuário de Avaliação — Desbloqueado</h2>
            </div>
            <div className="flex flex-col gap-2">
              {CHECKLIST_ITEMS.map(({ id, label }) => {
                const score = checklist[id];
                const scoreMap: Record<NonNullable<ChecklistScore>, { label: string; bg: string; text: string; dot: string }> = {
                  adequate:   { label: 'Adequado',   bg: 'bg-[#00A3A6]/10 border-[#00A3A6]/30', text: 'text-[#00A3A6]', dot: 'bg-[#00A3A6]' },
                  partial:    { label: 'Parcial',    bg: 'bg-amber-400/10 border-amber-400/30', text: 'text-amber-500',  dot: 'bg-amber-500'  },
                  inadequate: { label: 'Inadequado', bg: 'bg-red-500/10 border-red-400/30',     text: 'text-red-400',   dot: 'bg-red-400'    },
                };
                const cfg = (score ? scoreMap[score] : null) ?? { label: 'Não avaliado', bg: 'bg-black/5 dark:bg-white/5 border-black/5 dark:border-white/10', text: 'text-muted-foreground', dot: 'bg-gray-400' };

                return (
                  <div key={id} className={`flex items-center gap-3 p-3 rounded-xl border ${cfg.bg}`}>
                    <div className={`w-2 h-2 rounded-full shrink-0 ${cfg.dot}`} />
                    <p className="flex-1 text-sm text-foreground">{label}</p>
                    <span className={`text-xs font-semibold ${cfg.text}`}>{cfg.label}</span>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </motion.div>

        {/* Action buttons */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="flex gap-3"
        >
          <button className="flex-1 py-3.5 rounded-xl border border-black/10 dark:border-white/10 bg-white/30 dark:bg-white/[0.03] text-foreground text-sm font-semibold flex items-center justify-center gap-2 hover:bg-white/50 dark:hover:bg-white/[0.06] transition-all">
            <Download className="w-4 h-4" /> Salvar Relatório
          </button>
          <button
            onClick={onHome}
            className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,243,227,0.4)] hover:shadow-[0_0_30px_rgba(0,243,227,0.6)] hover:scale-[1.01] transition-all"
          >
            <Home className="w-4 h-4" /> Voltar ao Início
          </button>
        </motion.div>
      </main>
    </div>
  );
}

// ─── Main Page ──────────────────────────────────────────────────────────────────

export function SimulacaoPage() {
  const [phase, setPhase] = useState<Phase>('role-select');
  const [role, setRole] = useState<Role>('doctor');
  const [examsReleased, setExamsReleased] = useState<Record<string, boolean>>({});
  const [checklist, setChecklist] = useState<Record<string, ChecklistScore>>(
    Object.fromEntries(CHECKLIST_ITEMS.map(({ id }) => [id, null]))
  );
  const [, setLocation] = useLocation();

  const handleRoleAdvance = (r: Role) => { setRole(r); setPhase('prep'); };
  const handleStart = useCallback(() => setPhase('active'), []);
  const handleEnd = useCallback(() => setPhase('feedback'), []);
  const handleHome = () => setLocation('/dashboard');

  return (
    <>
      {phase === 'role-select' && <RoleSelect onAdvance={handleRoleAdvance} />}
      {phase === 'prep'        && <PrepScreen role={role} onStart={handleStart} />}
      {phase === 'active'      && (
        <ActiveStation
          onEnd={handleEnd}
          examsReleased={examsReleased}
          setExamsReleased={setExamsReleased}
          checklist={checklist}
          setChecklist={setChecklist}
        />
      )}
      {phase === 'feedback'    && <FeedbackScreen checklist={checklist} onHome={handleHome} />}
    </>
  );
}
