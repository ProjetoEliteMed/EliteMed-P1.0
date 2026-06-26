import { motion, AnimatePresence } from 'framer-motion';
import { X, Trophy, Clock, Stethoscope, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface PublicProfile {
  id: string;
  name: string;
  initials: string;
  specialty: string;
  ranking: number;
  stations: number;
  hoursTraining: number;
  avgGeneral: number;
  avgByArea: { area: string; avg: number }[];
}

const AREA_COLORS: Record<string, string> = {
  'Clínica Médica': '#00F3E3',
  'Cirurgia':       '#00A3A6',
  'Pediatria':      '#22c55e',
  'Ginecologia':    '#a855f7',
  'Preventiva':     '#f59e0b',
};

interface Props {
  profile: PublicProfile | null;
  onClose: () => void;
}

export function PublicProfileModal({ profile, onClose }: Props) {
  return (
    <AnimatePresence>
      {profile && (
        <motion.div
          key="overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 24 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="relative w-full max-w-md bg-white/50 dark:bg-[#0A2540]/80 backdrop-blur-2xl rounded-3xl border border-black/5 dark:border-white/10 shadow-2xl overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            {/* header gradient */}
            <div className="relative h-28 bg-gradient-to-br from-[#00A3A6] to-[#00F3E3] flex items-end px-6 pb-0">
              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top_right,white,transparent)]" />
              <button
                onClick={onClose}
                className="absolute top-4 right-4 h-8 w-8 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white hover:bg-white/30 transition-all"
              >
                <X className="h-4 w-4" />
              </button>
              {/* avatar overlapping */}
              <div className="absolute -bottom-8 left-6 p-[3px] rounded-full bg-gradient-to-tr from-[#00A3A6] to-[#00F3E3] shadow-xl">
                <div className="h-16 w-16 rounded-full bg-[#01162B] flex items-center justify-center">
                  <span className="text-xl font-extrabold text-white">{profile.initials}</span>
                </div>
              </div>
            </div>

            {/* body */}
            <div className="px-6 pt-12 pb-6 flex flex-col gap-5">
              <div>
                <h2 className="text-xl font-extrabold text-foreground tracking-tight">{profile.name}</h2>
                <p className="text-sm text-muted-foreground font-medium mt-0.5">{profile.specialty}</p>
              </div>

              {/* key stats row */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { icon: Trophy,      label: 'Ranking',   value: `${profile.ranking}º`,          color: 'text-amber-400' },
                  { icon: Stethoscope, label: 'Estações',  value: `${profile.stations}`,           color: 'text-[#00F3E3]' },
                  { icon: Clock,       label: 'Horas',     value: `${profile.hoursTraining}h`,     color: 'text-[#00A3A6]' },
                ].map(stat => {
                  const Icon = stat.icon;
                  return (
                    <div key={stat.label} className="bg-black/5 dark:bg-white/5 rounded-2xl p-3 flex flex-col items-center gap-1">
                      <Icon className={cn('h-5 w-5', stat.color)} />
                      <span className="text-lg font-extrabold text-foreground">{stat.value}</span>
                      <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">{stat.label}</span>
                    </div>
                  );
                })}
              </div>

              {/* avg general */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Média Geral</span>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-[#00F3E3]" />
                    <span className="text-lg font-extrabold text-foreground">{profile.avgGeneral}%</span>
                  </div>
                </div>
                <div className="w-full h-2 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] shadow-[0_0_8px_rgba(0,243,227,0.5)] transition-all"
                    style={{ width: `${profile.avgGeneral}%` }}
                  />
                </div>
              </div>

              {/* by area */}
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Desempenho por Grande Área</p>
                <div className="flex flex-col gap-2">
                  {profile.avgByArea.map(row => (
                    <div key={row.area} className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-muted-foreground w-32 shrink-0">{row.area}</span>
                      <div className="flex-1 h-1.5 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${row.avg}%`, backgroundColor: AREA_COLORS[row.area] ?? '#00F3E3' }}
                        />
                      </div>
                      <span className="text-xs font-bold text-foreground w-8 text-right">{row.avg}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
