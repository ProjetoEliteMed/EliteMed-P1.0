import { motion, AnimatePresence } from 'framer-motion';
import { Zap } from 'lucide-react';
import { GlassCard } from './GlassCard';

interface InstaCheckModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function InstaCheckModal({ isOpen, onClose }: InstaCheckModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-sm mx-auto"
          >
            <GlassCard className="p-8 flex flex-col items-center text-center">
              <div className="h-24 w-24 rounded-full bg-[#00F3E3]/10 flex items-center justify-center mb-6">
                <Zap className="h-16 w-16 text-[#00F3E3] animate-pulse" />
              </div>
              
              <h2 className="text-xl font-bold text-foreground mb-2">
                Procurando parceiro de treino ideal...
              </h2>
              <p className="text-sm text-muted-foreground mb-8">
                Conectando com médicos disponíveis no momento
              </p>

              <div className="w-full h-1.5 bg-black/5 dark:bg-white/10 rounded-full overflow-hidden mb-8 relative">
                <motion.div
                  animate={{ x: ['-100%', '100%'] }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                  className="absolute top-0 left-0 h-full w-1/2 bg-gradient-to-r from-transparent via-[#00F3E3] to-transparent"
                />
              </div>

              <button
                onClick={onClose}
                className="w-full py-3 px-4 rounded-xl border border-red-500/30 text-red-500 font-semibold hover:bg-red-500/10 transition-colors"
                data-testid="btn-cancel-search"
              >
                Cancelar Busca
              </button>
            </GlassCard>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
