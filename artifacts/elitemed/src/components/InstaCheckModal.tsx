import { Zap, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/GlassCard';

interface InstaCheckModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function InstaCheckModal({ isOpen, onClose }: InstaCheckModalProps) {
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
              {/* Pulsing Zap Icon */}
              <div className="relative flex items-center justify-center">
                <div className="absolute w-24 h-24 rounded-full bg-[#00F3E3]/10 animate-ping" />
                <div className="relative flex items-center justify-center w-20 h-20 rounded-full bg-[#00F3E3]/10 border-2 border-[#00F3E3]/30">
                  <Zap className="w-10 h-10 text-[#00F3E3] animate-pulse" />
                </div>
              </div>

              {/* Text */}
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-foreground">
                  Procurando parceiro de treino ideal...
                </h2>
                <p className="text-sm text-muted-foreground">
                  Conectando com médicos disponíveis no momento
                </p>
              </div>

              {/* Animated loading bar */}
              <div className="w-full h-1.5 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
                <motion.div
                  className="h-full w-1/3 rounded-full bg-gradient-to-r from-[#00A3A6] to-[#00F3E3]"
                  animate={{ x: ['-100%', '300%'] }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                />
              </div>

              {/* Cancel button */}
              <button
                onClick={onClose}
                className="w-full py-3 px-6 rounded-xl border border-red-400/40 bg-red-500/10 text-red-400 font-semibold text-sm hover:bg-red-500/20 transition-all flex items-center justify-center gap-2"
              >
                <X className="w-4 h-4" />
                Cancelar Busca
              </button>
            </GlassCard>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
