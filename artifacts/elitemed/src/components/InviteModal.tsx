import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/GlassCard';

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function InviteModal({ isOpen, onClose }: InviteModalProps) {
  const [seconds, setSeconds] = useState(30);

  useEffect(() => {
    if (!isOpen) return;
    setSeconds(30);
    const interval = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          clearInterval(interval);
          onClose();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, onClose]);

  const progress = (seconds / 30) * 100;
  const circumference = 2 * Math.PI * 36; // r=36

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="w-full max-w-sm"
          >
            <GlassCard className="p-8 flex flex-col items-center gap-6 text-center">
              {/* Inviter Avatar */}
              <div className="flex flex-col items-center gap-3">
                <div className="w-18 h-18 p-[2px] rounded-full bg-gradient-to-tr from-[#00A3A6] to-[#00F3E3] shadow-[0_0_20px_rgba(0,243,227,0.3)]">
                  <div className="w-16 h-16 rounded-full bg-background flex items-center justify-center">
                    <span className="font-bold text-lg text-foreground">JM</span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground font-medium">Dra. Juliana Mendes</p>
              </div>

              {/* Invite text */}
              <div className="space-y-1">
                <p className="text-foreground font-medium leading-relaxed">
                  <span className="font-bold">Dra. Juliana Mendes</span> convidou você para uma
                </p>
                <p className="text-lg font-bold text-[#00F3E3]">Estação de Pediatria</p>
              </div>

              {/* Countdown ring */}
              <div className="relative flex items-center justify-center w-20 h-20">
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 80 80">
                  <circle
                    cx="40" cy="40" r="36"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    className="text-black/5 dark:text-white/10"
                  />
                  <circle
                    cx="40" cy="40" r="36"
                    fill="none"
                    stroke="#00F3E3"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - progress / 100)}
                    style={{ transition: 'stroke-dashoffset 0.9s linear' }}
                  />
                </svg>
                <span className="text-3xl font-bold text-foreground tabular-nums">{seconds}</span>
              </div>

              {/* Action buttons */}
              <div className="flex gap-3 w-full">
                <button
                  onClick={onClose}
                  className="flex-1 py-3 rounded-xl bg-red-500/20 border border-red-500/40 text-red-400 font-semibold text-sm hover:bg-red-500/30 transition-all"
                >
                  Recusar
                </button>
                <button
                  onClick={onClose}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white font-semibold text-sm shadow-[0_0_20px_rgba(0,243,227,0.4)] hover:shadow-[0_0_30px_rgba(0,243,227,0.6)] hover:scale-[1.02] transition-all"
                >
                  Aceitar
                </button>
              </div>
            </GlassCard>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
