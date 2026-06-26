import React from 'react';
import { cn } from '@/lib/utils';
import { motion, HTMLMotionProps } from 'framer-motion';

interface GlassCardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  className?: string;
}

export function GlassCard({ children, className, ...props }: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={cn(
        "relative overflow-hidden rounded-2xl shadow-xl",
        // Light theme glass
        "bg-white/40 backdrop-blur-xl border border-black/5",
        // Dark theme glass
        "dark:bg-white/[0.03] dark:border-white/10 dark:shadow-black/50",
        className
      )}
      {...props}
    >
      {/* Subtle inner highlight to make it feel more physical */}
      <div className="pointer-events-none absolute inset-0 rounded-2xl border-[0.5px] border-white/20 dark:border-white/5 mix-blend-overlay"></div>
      
      <div className="relative z-10 w-full h-full">
        {children}
      </div>
    </motion.div>
  );
}
