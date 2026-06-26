import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, X } from 'lucide-react';
import { usePlayer } from '@/context/PlayerContext';

export function BottomPlayer() {
  const { episode, isPlaying, progress, speed, pause, resume, setSpeed, close } = usePlayer();

  const speeds: (1 | 1.5 | 2)[] = [1, 1.5, 2];

  return (
    <AnimatePresence>
      {episode && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 300 }}
          // On mobile: sits above the 80px NavBar. On desktop: sits at the bottom (no NavBar offset needed)
          className="fixed bottom-20 md:bottom-0 left-0 right-0 z-[55] md:pl-[72px] lg:pl-56"
        >
          <div className="bg-white/70 dark:bg-[#01162B]/80 backdrop-blur-2xl border-t border-black/10 dark:border-white/10 shadow-[0_-8px_32px_rgba(0,0,0,0.12)] px-4 py-3">
            <div className="max-w-4xl mx-auto flex items-center gap-3">

              {/* Episode cover thumbnail */}
              <div className="w-10 h-10 rounded-lg shrink-0 bg-gradient-to-br from-[#00A3A6] to-[#00F3E3] flex items-center justify-center shadow-md">
                <span className="text-white font-bold text-xs">#{episode.number}</span>
              </div>

              {/* Title + progress */}
              <div className="flex-1 min-w-0 flex flex-col gap-1">
                <p className="text-xs font-semibold text-foreground truncate leading-none">{episode.title}</p>
                {/* Progress bar */}
                <div className="w-full h-1 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-[10px] text-muted-foreground leading-none">{Math.round(progress)}% concluído</p>
              </div>

              {/* Speed selector */}
              <div className="flex items-center gap-0.5 shrink-0">
                {speeds.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSpeed(s)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all ${
                      speed === s
                        ? 'bg-[#00F3E3]/20 text-[#00A3A6] dark:text-[#00F3E3]'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>

              {/* Play/Pause */}
              <button
                onClick={isPlaying ? pause : resume}
                className="flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-[#00A3A6] to-[#00F3E3] text-white shadow-[0_0_16px_rgba(0,243,227,0.4)] hover:shadow-[0_0_24px_rgba(0,243,227,0.6)] hover:scale-105 transition-all shrink-0"
              >
                {isPlaying
                  ? <Pause className="w-4 h-4 fill-white" />
                  : <Play className="w-4 h-4 fill-white translate-x-0.5" />
                }
              </button>

              {/* Close */}
              <button
                onClick={close}
                className="flex items-center justify-center w-7 h-7 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-muted-foreground hover:text-foreground transition-all shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
