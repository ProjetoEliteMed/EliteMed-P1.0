import { Header } from '@/components/Header';
import { GlassCard } from '@/components/GlassCard';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Stethoscope, Users } from 'lucide-react';

/* ── mock data ───────────────────────────────────────────────── */
const AREAS = [
  { name: 'Clínica Médica', pct: 85, color: '#00F3E3', stroke: '#00F3E3' },
  { name: 'Cirurgia',       pct: 78, color: '#00A3A6', stroke: '#00A3A6' },
  { name: 'Pediatria',      pct: 92, color: '#22c55e', stroke: '#22c55e' },
  { name: 'Ginecologia',    pct: 81, color: '#a855f7', stroke: '#a855f7' },
  { name: 'Preventiva',     pct: 76, color: '#f59e0b', stroke: '#f59e0b' },
];

const EVOLUTION = [
  { month: 'Jan', score: 64 },
  { month: 'Fev', score: 69 },
  { month: 'Mar', score: 71 },
  { month: 'Abr', score: 76 },
  { month: 'Mai', score: 80 },
  { month: 'Jun', score: 83 },
];

const BEST  = AREAS.reduce((a, b) => a.pct > b.pct ? a : b);
const WORST = AREAS.reduce((a, b) => a.pct < b.pct ? a : b);

/* ── Arc progress component ─────────────────────────────────── */
function ArcProgress({ pct, color, name }: { pct: number; color: string; name: string }) {
  const R = 42;
  const C = 2 * Math.PI * R;
  const dash = (pct / 100) * C;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative h-28 w-28">
        <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100" width="112" height="112">
          <circle cx="50" cy="50" r={R} fill="none" strokeWidth="8" stroke="rgba(255,255,255,0.08)" />
          <motion.circle
            cx="50" cy="50" r={R}
            fill="none" strokeWidth="8"
            stroke={color}
            strokeLinecap="round"
            strokeDasharray={`${C}`}
            initial={{ strokeDashoffset: C }}
            animate={{ strokeDashoffset: C - dash }}
            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
            style={{ filter: `drop-shadow(0 0 6px ${color}aa)` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-extrabold text-foreground leading-none">{pct}%</span>
        </div>
      </div>
      <span className="text-xs font-bold text-muted-foreground text-center">{name}</span>
    </div>
  );
}

/* ── Mini line chart (SVG) ──────────────────────────────────── */
function LineChart() {
  const W = 600, H = 120;
  const pad = { top: 16, bottom: 24, left: 32, right: 16 };
  const xs = EVOLUTION.map((_, i) => pad.left + i * ((W - pad.left - pad.right) / (EVOLUTION.length - 1)));
  const minV = 55, maxV = 100;
  const ys = EVOLUTION.map(d => pad.top + (1 - (d.score - minV) / (maxV - minV)) * (H - pad.top - pad.bottom));
  const path = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${x},${ys[i]}`).join(' ');
  const area = `${path} L${xs[xs.length - 1]},${H - pad.bottom} L${xs[0]},${H - pad.bottom} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 140 }}>
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#00F3E3" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#00F3E3" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* area fill */}
      <path d={area} fill="url(#areaGrad)" />
      {/* line */}
      <motion.path
        d={path}
        fill="none"
        stroke="#00F3E3"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
        style={{ filter: 'drop-shadow(0 0 4px rgba(0,243,227,0.6))' }}
      />
      {/* dots */}
      {xs.map((x, i) => (
        <circle key={i} cx={x} cy={ys[i]} r={4} fill="#00F3E3" stroke="#0A2540" strokeWidth={2} style={{ filter: 'drop-shadow(0 0 4px rgba(0,243,227,0.8))' }} />
      ))}
      {/* x labels */}
      {xs.map((x, i) => (
        <text key={i} x={x} y={H - 4} textAnchor="middle" fontSize={10} fill="currentColor" opacity={0.5} className="fill-muted-foreground">{EVOLUTION[i].month}</text>
      ))}
      {/* y labels */}
      {[60, 75, 90].map(v => {
        const y = pad.top + (1 - (v - minV) / (maxV - minV)) * (H - pad.top - pad.bottom);
        return (
          <g key={v}>
            <line x1={pad.left - 4} y1={y} x2={W - pad.right} y2={y} stroke="currentColor" strokeOpacity="0.08" strokeDasharray="4 3" />
            <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize={9} fill="currentColor" opacity={0.4} className="fill-muted-foreground">{v}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function ProgressoPage() {
  return (
    <div className="min-h-[100dvh] bg-background relative pt-16 md:pl-[72px] lg:pl-56 pb-20 md:pb-0 transition-all duration-300">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-5%] right-[-5%] w-[500px] h-[500px] rounded-full bg-[#00F3E3]/6 blur-[100px]" />
      </div>
      <Header />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 flex flex-col gap-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Meu Progresso</h1>
          <p className="text-sm text-muted-foreground mt-1">Acompanhe sua evolução nas grandes áreas do OSCE</p>
        </div>

        {/* Arc progress grid */}
        <GlassCard className="p-6">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-6">Desempenho por Grande Área</p>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-6 justify-items-center">
            {AREAS.map((area, i) => (
              <motion.div key={area.name} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: i * 0.1 }}>
                <ArcProgress pct={area.pct} color={area.color} name={area.name} />
              </motion.div>
            ))}
          </div>
        </GlassCard>

        {/* Grade evolution chart */}
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Evolução da Nota (2026)</p>
            <div className="flex items-center gap-1.5 text-[#00F3E3]">
              <TrendingUp className="h-4 w-4" />
              <span className="text-sm font-bold">+19pts</span>
            </div>
          </div>
          <LineChart />
        </GlassCard>

        {/* Best / Worst */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <GlassCard className="p-5 flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <TrendingUp className="h-6 w-6 text-emerald-500" />
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-0.5">Melhor Área</p>
              <p className="font-extrabold text-foreground">{BEST.name}</p>
              <p className="text-emerald-500 font-bold text-sm">{BEST.pct}% de acerto</p>
            </div>
          </GlassCard>
          <GlassCard className="p-5 flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center shrink-0">
              <TrendingDown className="h-6 w-6 text-red-400" />
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-0.5">Área para Melhorar</p>
              <p className="font-extrabold text-foreground">{WORST.name}</p>
              <p className="text-red-400 font-bold text-sm">{WORST.pct}% de acerto</p>
            </div>
          </GlassCard>
        </div>

        {/* Simulator counters */}
        <GlassCard className="p-6">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">Simulados</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Como Paciente',    value: 34, icon: Users,       color: '#00F3E3' },
              { label: 'Como Ator',        value: 23, icon: Stethoscope, color: '#00A3A6' },
              { label: 'Estações Feitas',  value: 57, icon: TrendingUp,  color: '#22c55e' },
              { label: 'Média Final',      value: '83%', icon: TrendingUp, color: '#f59e0b' },
            ].map(item => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="bg-black/5 dark:bg-white/5 rounded-2xl p-4 flex flex-col items-center gap-2 text-center">
                  <Icon className="h-5 w-5" style={{ color: item.color }} />
                  <span className="text-2xl font-extrabold text-foreground">{item.value}</span>
                  <span className="text-[11px] font-semibold text-muted-foreground leading-tight">{item.label}</span>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </main>
    </div>
  );
}
