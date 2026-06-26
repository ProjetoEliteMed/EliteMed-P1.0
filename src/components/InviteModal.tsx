import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from './GlassCard';

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function InviteModal({ isOpen, onClose }: InviteModalProps) {
  const [timeLeft, setTimeLeft] = useState(30);

  useEffect(() => {
    if (isOpen) {
      setTimeLeft(30);
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            onClose();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [isOpen, onClose]);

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
              <div className="h-20 w-20 rounded-full bg-gradient-to-tr from-[#00A3A6] to-[#00F3E3] p-[2px] shadow-lg mb-6">
                <div className="h-full w-full rounded-full bg-background flex items-center justify-center">
                  <span className="font-bold text-xl text-foreground">JM</span>
                </div>
              </div>

              <div className="mb-6">
                <p className="text-lg text-foreground">
                  <span className="font-bold block text-xl mb-1">Dra. Juliana Mendes</span>
                  <span className="text-muted-foreground block text-sm mb-1">convidou você para uma</span>
                  <span className="text-[#00F3E3] font-bold">Estação de Pediatria</span>
                </p>
              </div>

              <div className="mb-8 border-4 border-[#00F3E3] rounded-full w-20 h-20 flex items-center justify-center shadow-[0_0_15px_rgba(0,243,227,0.2)]">
                <span className="text-4xl font-bold text-foreground">
                  {timeLeft}
                </span>
              </div>

              <div className="w-full flex items-center gap-3">
                <button
                  onClick={onClose}
                  className="flex-1 py-3 px-4 rounded-xl bg-red-500/20 border border-red-500/40 text-red-400 font-semibold hover:bg-red-500/30 transition-colors"
                  data-testid="btn-decline-invite"
                >
                  Recusar
                </button>
                <button
                  onClick={onClose}
                  className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-[#00A3A6] to-[#00F3E3] text-white font-semibold shadow-[0_0_20px_rgba(0,243,227,0.4)] hover:shadow-[0_0_25px_rgba(0,243,227,0.6)] transition-shadow"
                  data-testid="btn-accept-invite"
                >
                  Aceitar
                </button>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
