import { Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface PepItemData {
  id: string;
  titulo: string;
  descricao: string;
  peso_adequado: number;
  peso_parcial: number;
  peso_inadequado: number;
}

interface Props {
  item: PepItemData;
  onChange: (updated: PepItemData) => void;
  onRemove: () => void;
}

interface ScoreRowProps {
  badge: string;
  badgeCls: string;
  value: number;
  onChange: (v: number) => void;
}

function ScoreRow({ badge, badgeCls, value, onChange }: ScoreRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <span className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold tracking-wide border shrink-0',
        badgeCls
      )}>
        {badge}
      </span>
      <input
        type="number"
        min={0}
        step={0.5}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className={cn(
          'w-16 h-7 px-2 text-sm text-right font-extrabold rounded-lg',
          'bg-black/[0.06] dark:bg-black/40',
          'border border-black/10 dark:border-white/10',
          'focus:outline-none focus:border-[#00F3E3]/60',
          'text-foreground tabular-nums transition-colors'
        )}
      />
    </div>
  );
}

export function PepItem({ item, onChange, onRemove }: Props) {
  function update(patch: Partial<PepItemData>) {
    onChange({ ...item, ...patch });
  }

  return (
    <div className="flex gap-0 rounded-xl overflow-hidden border border-black/8 dark:border-white/[0.08] bg-white/30 dark:bg-white/[0.02]">

      {/* ── Left: action fields ────────────────────────── */}
      <div className="flex-1 flex flex-col gap-2.5 p-4 min-w-0">
        <input
          type="text"
          value={item.titulo}
          onChange={(e) => update({ titulo: e.target.value })}
          placeholder="Título da ação esperada..."
          className={cn(
            'w-full h-9 px-3 rounded-lg text-sm font-semibold',
            'bg-black/[0.04] dark:bg-white/[0.04]',
            'border border-black/10 dark:border-white/10',
            'text-foreground placeholder:text-muted-foreground/40',
            'focus:outline-none focus:border-[#00F3E3]/50 transition-colors'
          )}
        />
        <textarea
          value={item.descricao}
          onChange={(e) => update({ descricao: e.target.value })}
          placeholder="Texto descritivo com mais detalhes..."
          rows={3}
          className={cn(
            'w-full px-3 py-2 rounded-lg text-xs',
            'bg-black/[0.04] dark:bg-white/[0.04]',
            'border border-black/10 dark:border-white/10',
            'text-foreground placeholder:text-muted-foreground/40',
            'focus:outline-none focus:border-[#00F3E3]/50 transition-colors resize-none leading-relaxed'
          )}
        />
      </div>

      {/* ── Divider ────────────────────────────────────── */}
      <div className="w-px bg-black/8 dark:bg-white/8 shrink-0" />

      {/* ── Right: scoring sub-card ─────────────────────── */}
      <div className={cn(
        'w-48 shrink-0 flex flex-col p-3',
        'bg-black/[0.04] dark:bg-black/30'
      )}>
        <p className="text-[9px] font-extrabold text-muted-foreground uppercase tracking-[0.15em] mb-1 pb-1.5 border-b border-black/8 dark:border-white/8">
          Pontuação (prévia)
        </p>

        <ScoreRow
          badge="✓ Adequado"
          badgeCls="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
          value={item.peso_adequado}
          onChange={(v) => update({ peso_adequado: v })}
        />
        <div className="w-full h-px bg-black/6 dark:bg-white/6" />
        <ScoreRow
          badge="⚠ Parcialmente"
          badgeCls="bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20"
          value={item.peso_parcial}
          onChange={(v) => update({ peso_parcial: v })}
        />
        <div className="w-full h-px bg-black/6 dark:bg-white/6" />
        <ScoreRow
          badge="✕ Inadequado"
          badgeCls="bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/20"
          value={item.peso_inadequado}
          onChange={(v) => update({ peso_inadequado: v })}
        />

        <div className="mt-auto pt-2 border-t border-black/8 dark:border-white/8 flex justify-between items-center">
          <span className="text-[9px] text-muted-foreground font-medium">Máx.</span>
          <span className="text-xs font-extrabold text-[#00A3A6] dark:text-[#00F3E3] tabular-nums">
            {item.peso_adequado.toFixed(1)} pt
          </span>
        </div>
      </div>

      {/* ── Remove ─────────────────────────────────────── */}
      <div className="flex items-start pt-3 pr-2 pl-1 shrink-0">
        <button
          type="button"
          onClick={onRemove}
          title="Remover item"
          className="p-1.5 rounded-lg text-muted-foreground/50 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
