import { useState } from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '@/components/GlassCard';
import { Header } from '@/components/Header';
import { usePlayer, type Episode } from '@/context/PlayerContext';
import { Play, Pause, Headphones, Mic, Clock, TrendingUp } from 'lucide-react';

// ─── Mock data ─────────────────────────────────────────────────────────────────

const EPISODES: Episode[] = [
  { id: '42', number: 42, title: 'Manejo da Sepse Grave e Choque Séptico',             duration: '38:20', durationSeconds: 2300 },
  { id: '41', number: 41, title: 'Síndromes Coronarianas Agudas no Pronto-Socorro',     duration: '31:05', durationSeconds: 1865 },
  { id: '40', number: 40, title: 'Pediatria em Foco: Febre sem Foco no Lactente',       duration: '26:42', durationSeconds: 1602 },
  { id: '39', number: 39, title: 'Pré-eclâmpsia: O Que Mudou com as Novas Diretrizes',  duration: '29:18', durationSeconds: 1758 },
  { id: '38', number: 38, title: 'Emergências Psiquiátricas na Medicina de Família',    duration: '24:55', durationSeconds: 1495 },
  { id: '37', number: 37, title: 'OSCE na Prática: Erros Mais Comuns dos Candidatos',   duration: '33:10', durationSeconds: 1990 },
  { id: '36', number: 36, title: 'Trauma para Generalistas: ATLS Simplificado',         duration: '28:47', durationSeconds: 1727 },
  { id: '35', number: 35, title: 'Endocrinologia Clínica: DM2 Descompensado',           duration: '22:33', durationSeconds: 1353 },
  { id: '34', number: 34, title: 'Raciocínio Clínico: Como Pensar Rápido na Prova',     duration: '19:55', durationSeconds: 1195 },
  { id: '33', number: 33, title: 'Casos Clínicos Comentados — Ginecologia Vol. 3',      duration: '41:08', durationSeconds: 2468 },
];

// Deterministic gradient per episode to avoid random re-renders
const COVER_GRADIENTS = [
  'from-[#00A3A6] to-[#00F3E3]',
  'from-violet-500 to-[#00A3A6]',
  'from-[#00F3E3] to-emerald-400',
  'from-rose-400 to-[#00A3A6]',
  'from-amber-400 to-[#00F3E3]',
  'from-indigo-400 to-[#00A3A6]',
  'from-[#00A3A6] to-violet-500',
  'from-emerald-400 to-[#00A3A6]',
  'from-[#00F3E3] to-indigo-400',
  'from-rose-500 to-amber-400',
];

// ─── Episode Cover ─────────────────────────────────────────────────────────────

function EpisodeCover({ ep, size = 'md' }: { ep: Episode; size?: 'sm' | 'md' | 'lg' }) {
  const idx = parseInt(ep.id, 10) % COVER_GRADIENTS.length;
  const gradient = COVER_GRADIENTS[idx];
  const sizeClasses = size === 'lg' ? 'w-24 h-24' : size === 'md' ? 'w-14 h-14' : 'w-10 h-10';
  const textSize = size === 'lg' ? 'text-xl' : size === 'md' ? 'text-sm' : 'text-[11px]';

  return (
    <div className={`${sizeClasses} rounded-2xl bg-gradient-to-br ${gradient} flex flex-col items-center justify-center shrink-0 shadow-lg overflow-hidden relative`}>
      {/* Geometric decoration */}
      <div className="absolute top-1 right-1 w-6 h-6 rounded-full bg-white/10" />
      <div className="absolute bottom-1 left-1 w-4 h-4 rounded-full bg-white/10" />
      <span className={`font-extrabold text-white relative z-10 ${textSize}`}>#{ep.number}</span>
    </div>
  );
}

// ─── Component ─────────────────────────────────────────────────────────────────

export function ElitecastPage() {
  const { episode: currentEp, isPlaying, play, pause, resume } = usePlayer();
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const featured = EPISODES[0];
  const rest = EPISODES.slice(1);

  // Extra bottom padding when player is active
  const playerPb = currentEp ? 'pb-44 md:pb-20' : 'pb-20 md:pb-4';

  function handlePlay(ep: Episode) {
    if (currentEp?.id === ep.id) {
      isPlaying ? pause() : resume();
    } else {
      play(ep);
    }
  }

  const isEpPlaying = (ep: Episode) => currentEp?.id === ep.id && isPlaying;

  return (
    <div className={`min-h-[100dvh] bg-background pt-16 md:pl-[72px] lg:pl-56 transition-all duration-300 ${playerPb}`}>
      <Header />

      {/* Background blob */}
      <div className="absolute top-[-5%] right-[-5%] w-[600px] h-[600px] rounded-full bg-[#00F3E3]/5 blur-[120px] pointer-events-none" />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8 relative z-10">

        {/* Page header */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-11 h-11 rounded-2xl bg-[#00F3E3]/10 border border-[#00F3E3]/20">
            <Headphones className="w-5 h-5 text-[#00F3E3]" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Elitecast</h1>
            <p className="text-sm text-muted-foreground">Aulas em áudio para estudar onde estiver</p>
          </div>
        </div>

        {/* ── Featured Episode Banner ── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#01162B] via-[#00A3A6]/30 to-[#0A2540] border border-[#00F3E3]/20 shadow-[0_16px_64px_-16px_rgba(0,243,227,0.25)]">
            {/* Decorative shapes */}
            <div className="absolute top-[-40px] right-[-40px] w-48 h-48 rounded-full bg-[#00F3E3]/10 blur-2xl" />
            <div className="absolute bottom-[-30px] left-[20%] w-32 h-32 rounded-full bg-[#00A3A6]/15 blur-xl" />

            <div className="relative z-10 p-6 md:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <EpisodeCover ep={featured} size="lg" />

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#00F3E3]/15 border border-[#00F3E3]/30 text-[#00F3E3]">
                    <TrendingUp className="w-3 h-3" /> MAIS RECENTE
                  </span>
                  <span className="text-xs text-white/50 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {featured.duration}
                  </span>
                </div>
                <h2 className="text-xl md:text-2xl font-extrabold text-white leading-tight mb-1">
                  Elitecast #{featured.number}
                </h2>
                <p className="text-base text-white/80 font-medium mb-4">{featured.title}</p>
                <button
                  onClick={() => handlePlay(featured)}
                  className="flex items-center gap-2.5 px-6 py-3 rounded-xl bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white font-bold text-sm shadow-[0_0_20px_rgba(0,243,227,0.5)] hover:shadow-[0_0_32px_rgba(0,243,227,0.7)] hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  {isEpPlaying(featured)
                    ? <><Pause className="w-4 h-4 fill-white" /> Pausar</>
                    : <><Play className="w-4 h-4 fill-white translate-x-0.5" /> Ouvir Episódio</>
                  }
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── Episode list ── */}
        <div>
          <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
            <Mic className="w-4 h-4" /> Episódios anteriores
          </h3>
          <div className="flex flex-col gap-3">
            {rest.map((ep, i) => {
              const playing = isEpPlaying(ep);
              const hovered = hoveredId === ep.id;

              return (
                <motion.div
                  key={ep.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.04 }}
                  onMouseEnter={() => setHoveredId(ep.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  <GlassCard className={`p-4 transition-all duration-200 ${playing ? 'border-[#00F3E3]/40 shadow-[0_0_24px_rgba(0,243,227,0.1)]' : ''}`}>
                    <div className="flex items-center gap-4">
                      {/* Cover */}
                      <div className="relative shrink-0">
                        <EpisodeCover ep={ep} size="sm" />
                        {playing && (
                          <div className="absolute inset-0 rounded-2xl ring-2 ring-[#00F3E3]/60 animate-pulse" />
                        )}
                      </div>

                      {/* Title + duration */}
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-semibold leading-snug ${playing ? 'text-[#00A3A6] dark:text-[#00F3E3]' : 'text-foreground'}`}>
                          {ep.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          {playing && (
                            <span className="flex items-center gap-1 text-[11px] text-[#00F3E3] font-semibold">
                              <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00F3E3] opacity-75" />
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00F3E3]" />
                              </span>
                              Tocando
                            </span>
                          )}
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {ep.duration}
                          </span>
                        </div>
                      </div>

                      {/* Play button */}
                      <button
                        onClick={() => handlePlay(ep)}
                        className={`flex items-center justify-center w-10 h-10 rounded-full shrink-0 transition-all ${
                          playing
                            ? 'bg-gradient-to-br from-[#00A3A6] to-[#00F3E3] shadow-[0_0_16px_rgba(0,243,227,0.5)] scale-110'
                            : hovered
                            ? 'bg-gradient-to-br from-[#00A3A6] to-[#00F3E3] shadow-[0_0_12px_rgba(0,243,227,0.35)] scale-105'
                            : 'bg-black/5 dark:bg-white/10 hover:bg-[#00F3E3]/10'
                        }`}
                      >
                        {playing
                          ? <Pause className="w-4 h-4 text-white fill-white" />
                          : <Play className={`w-4 h-4 translate-x-0.5 ${hovered ? 'text-white fill-white' : 'text-muted-foreground'}`} />
                        }
                      </button>
                    </div>
                  </GlassCard>
                </motion.div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
