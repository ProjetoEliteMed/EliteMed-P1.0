import { useState } from 'react';
import { Header } from '@/components/Header';
import { GlassCard } from '@/components/GlassCard';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Star, Zap, Trophy, Target, Flame, Stethoscope, Clock, Shield, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Achievement {
  id: number;
  icon: React.ElementType;
  title: string;
  description: string;
  unlocked: boolean;
  date?: string;
  rarity: 'comum' | 'raro' | 'épico' | 'lendário';
  xpReward: number;
}

const RARITY_COLORS = {
  comum:    { from: '#6b7280', to: '#9ca3af', glow: 'rgba(107,114,128,0.4)' },
  raro:     { from: '#00A3A6', to: '#00F3E3', glow: 'rgba(0,243,227,0.5)'   },
  épico:    { from: '#7c3aed', to: '#a855f7', glow: 'rgba(168,85,247,0.5)'  },
  lendário: { from: '#d97706', to: '#fbbf24', glow: 'rgba(251,191,36,0.6)'  },
};

const ACHIEVEMENTS: Achievement[] = [
  { id: 1,  icon: Zap,         title: 'Primeiro Treino',      description: 'Complete sua primeira estação de simulação.',   unlocked: true,  date: '10/01/2026', rarity: 'comum',    xpReward: 50   },
  { id: 2,  icon: Flame,       title: 'Sequência de 7 Dias',  description: 'Treine 7 dias consecutivos.',                  unlocked: true,  date: '17/01/2026', rarity: 'raro',     xpReward: 200  },
  { id: 3,  icon: Target,      title: 'Acerto em Cheio',      description: 'Obtenha 100% em uma estação de Clínica Médica.',unlocked: true,  date: '28/02/2026', rarity: 'raro',     xpReward: 300  },
  { id: 4,  icon: Trophy,      title: 'Top 10 Regional',      description: 'Entre no Top 10 do ranking de sua região.',    unlocked: true,  date: '15/03/2026', rarity: 'épico',    xpReward: 500  },
  { id: 5,  icon: Stethoscope, title: 'Especialista OSCE',    description: 'Complete 50 estações de simulação.',           unlocked: true,  date: '02/05/2026', rarity: 'épico',    xpReward: 750  },
  { id: 6,  icon: Star,        title: 'Nota Máxima',          description: 'Alcance 100% de acerto em 5 estações.',        unlocked: true,  date: '20/05/2026', rarity: 'épico',    xpReward: 600  },
  { id: 7,  icon: Clock,       title: 'Maratonista',          description: 'Acumule 40 horas de treino na plataforma.',    unlocked: true,  date: '10/06/2026', rarity: 'raro',     xpReward: 400  },
  { id: 8,  icon: Shield,      title: 'Lenda do EliteMed',    description: 'Alcance o Top 5 do ranking nacional.',        unlocked: false,                    rarity: 'lendário', xpReward: 2000 },
  { id: 9,  icon: Trophy,      title: 'Centenário de Estações', description: 'Complete 100 estações de simulação.',       unlocked: false,                    rarity: 'épico',    xpReward: 1000 },
  { id: 10, icon: Flame,       title: 'Sequência de 30 Dias', description: 'Treine 30 dias consecutivos sem faltar.',     unlocked: false,                    rarity: 'lendário', xpReward: 1500 },
  { id: 11, icon: Star,        title: 'Mestre de Pediatria',  description: 'Alcance 95%+ em todas as estações de Pediatria.', unlocked: false,                rarity: 'épico',    xpReward: 800  },
  { id: 12, icon: Target,      title: 'Perfeição em Cirurgia','description': 'Acerte 100% em 3 estações cirúrgicas seguidas.', unlocked: false,               rarity: 'raro',     xpReward: 350  },
];

const RARITY_ORDER = { lendário: 0, épico: 1, raro: 2, comum: 3 };

function AchievementCard({ ach, onOpen }: { ach: Achievement; onOpen: () => void }) {
  const Icon = ach.icon;
  const colors = RARITY_COLORS[ach.rarity];
  return (
    <motion.button
      onClick={onOpen}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className={cn('relative flex flex-col items-center gap-3 p-5 rounded-3xl border text-center w-full transition-all', ach.unlocked ? 'border-[#00F3E3]/20 bg-white/20 dark:bg-white/[0.03]' : 'border-black/5 dark:border-white/5 bg-black/5 dark:bg-black/20 grayscale-[0.6] opacity-60')}
    >
      {/* icon */}
      <div
        className="h-14 w-14 rounded-2xl flex items-center justify-center"
        style={ach.unlocked
          ? { background: `linear-gradient(135deg, ${colors.from}, ${colors.to})`, boxShadow: `0 4px 20px ${colors.glow}` }
          : { background: 'rgba(120,120,120,0.15)' }
        }
      >
        {ach.unlocked
          ? <Icon className="h-7 w-7 text-white drop-shadow-sm" />
          : <Lock className="h-6 w-6 text-muted-foreground" />
        }
      </div>
      {/* rarity badge */}
      <span className="text-[10px] font-bold uppercase tracking-widest capitalize" style={{ color: ach.unlocked ? colors.to : '#6b7280' }}>{ach.rarity}</span>
      <p className="text-sm font-extrabold text-foreground leading-tight">{ach.title}</p>
      <p className="text-[11px] text-muted-foreground leading-snug line-clamp-2">{ach.description}</p>
      {ach.unlocked && (
        <span className="text-[10px] font-bold text-[#00F3E3]">+{ach.xpReward} XP</span>
      )}
      {ach.unlocked && (
        <div className="absolute top-3 right-3 h-5 w-5 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
          <span className="text-[9px] text-emerald-500 font-extrabold">✓</span>
        </div>
      )}
    </motion.button>
  );
}

export function ConquistasPage() {
  const [filterUnlocked, setFilterUnlocked] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [detail, setDetail] = useState<Achievement | null>(null);

  const total   = ACHIEVEMENTS.length;
  const earned  = ACHIEVEMENTS.filter(a => a.unlocked).length;
  const totalXP = ACHIEVEMENTS.filter(a => a.unlocked).reduce((s, a) => s + a.xpReward, 0);

  const displayed = [...ACHIEVEMENTS]
    .sort((a, b) => {
      if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
      return RARITY_ORDER[a.rarity] - RARITY_ORDER[b.rarity];
    })
    .filter(a => filterUnlocked === 'all' ? true : filterUnlocked === 'unlocked' ? a.unlocked : !a.unlocked);

  return (
    <div className="min-h-[100dvh] bg-background relative pt-16 md:pl-[72px] lg:pl-56 pb-20 md:pb-0 transition-all duration-300">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-5%] left-[-5%] w-[400px] h-[400px] rounded-full bg-amber-500/5 blur-[100px]" />
        <div className="absolute bottom-10 right-[-5%] w-[300px] h-[300px] rounded-full bg-[#00F3E3]/6 blur-[80px]" />
      </div>
      <Header />

      {/* Detail modal */}
      <AnimatePresence>
        {detail && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setDetail(null)}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-white/60 dark:bg-[#0A2540]/90 backdrop-blur-2xl rounded-3xl border border-black/5 dark:border-white/10 shadow-2xl p-8 max-w-sm w-full text-center" onClick={e => e.stopPropagation()}>
              <button onClick={() => setDetail(null)} className="absolute top-4 right-4 h-8 w-8 rounded-full bg-black/10 dark:bg-white/10 flex items-center justify-center"><X className="h-4 w-4 text-muted-foreground" /></button>
              <div className="h-20 w-20 rounded-3xl flex items-center justify-center mx-auto mb-4" style={detail.unlocked ? { background: `linear-gradient(135deg, ${RARITY_COLORS[detail.rarity].from}, ${RARITY_COLORS[detail.rarity].to})`, boxShadow: `0 8px 30px ${RARITY_COLORS[detail.rarity].glow}` } : { background: 'rgba(120,120,120,0.15)' }}>
                {detail.unlocked ? <detail.icon className="h-10 w-10 text-white" /> : <Lock className="h-8 w-8 text-muted-foreground" />}
              </div>
              <span className="text-xs font-bold uppercase tracking-widest capitalize mb-1 block" style={{ color: RARITY_COLORS[detail.rarity].to }}>{detail.rarity}</span>
              <h3 className="text-xl font-extrabold text-foreground mb-2">{detail.title}</h3>
              <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{detail.description}</p>
              {detail.unlocked ? (
                <div className="flex items-center justify-center gap-3">
                  <span className="px-4 py-2 rounded-full bg-emerald-500/10 text-emerald-500 text-sm font-bold border border-emerald-500/20">✓ Desbloqueado</span>
                  <span className="px-4 py-2 rounded-full bg-[#00F3E3]/10 text-[#00F3E3] text-sm font-bold border border-[#00F3E3]/20">+{detail.xpReward} XP</span>
                </div>
              ) : (
                <span className="px-4 py-2 rounded-full bg-black/10 dark:bg-white/10 text-muted-foreground text-sm font-bold inline-block">🔒 Bloqueado</span>
              )}
              {detail.date && <p className="text-xs text-muted-foreground mt-3">Conquistado em {detail.date}</p>}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 flex flex-col gap-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Conquistas</h1>
          <p className="text-sm text-muted-foreground mt-1">Suas medalhas e troféus conquistados</p>
        </div>

        {/* summary bar */}
        <GlassCard className="p-5 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-300 flex items-center justify-center shadow-[0_4px_20px_rgba(251,191,36,0.4)]">
              <Trophy className="h-7 w-7 text-white" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-foreground">{earned}<span className="text-lg text-muted-foreground font-semibold">/{total}</span></p>
              <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Conquistas desbloqueadas</p>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <p className="text-xl font-extrabold text-[#00F3E3]">+{totalXP.toLocaleString('pt-BR')} XP</p>
            <p className="text-xs text-muted-foreground font-semibold">XP total ganho</p>
          </div>
          <div className="w-full">
            <div className="h-2 w-full bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
              <motion.div initial={{ width: 0 }} animate={{ width: `${(earned / total) * 100}%` }} transition={{ duration: 1, ease: 'easeOut' }} className="h-full rounded-full bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] shadow-[0_0_8px_rgba(0,243,227,0.5)]" />
            </div>
          </div>
        </GlassCard>

        {/* filter */}
        <div className="flex gap-2">
          {(['all', 'unlocked', 'locked'] as const).map(f => (
            <button key={f} onClick={() => setFilterUnlocked(f)} className={cn('px-4 py-2 rounded-xl text-sm font-bold transition-all', filterUnlocked === f ? 'bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white shadow-[0_2px_12px_rgba(0,243,227,0.3)]' : 'bg-white/20 dark:bg-white/[0.04] text-muted-foreground hover:text-foreground border border-black/10 dark:border-white/10')}>
              {f === 'all' ? 'Todas' : f === 'unlocked' ? '✓ Desbloqueadas' : '🔒 Bloqueadas'}
            </button>
          ))}
        </div>

        {/* trophy wall */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {displayed.map((ach, i) => (
            <motion.div key={ach.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: i * 0.04 }}>
              <AchievementCard ach={ach} onOpen={() => setDetail(ach)} />
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
