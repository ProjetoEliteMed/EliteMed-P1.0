import { Check, AlertTriangle, X, Trash2 } from 'lucide-react';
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

function ScoreInput({
  icon: Icon,
  label,
  value,
  color,
  onChange,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  color: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className={cn('flex items-center gap-1.5 text-xs font-semibold', color)}>
        <Icon className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">{label}</span>
      </div>
      <input
        type="number"
        min={0}
        step={0.5}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="w-16 h-7 px-2 text-xs text-right font-bold rounded-lg bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 focus:outline-none focus:border-[#00F3E3]/50 text-foreground"
      />
    </div>
  );
}

export function PepItem({ item, onChange, onRemove }: Props) {
  function update(patch: Partial<PepItemData>) {
    onChange({ ...item, ...patch });
  }

  const maxScore = item.peso_adequado;

  return (
    <div className="flex gap-3 p-4 rounded-xl bg-black/[0.03] dark:bg-white/[0.03] border border-black/8 dark:border-white/8">
      {/* Left — text fields */}
      <div className="flex-1 flex flex-col gap-2 min-w-0">
        <input
          type="text"
          value={item.titulo}
          onChange={(e) => update({ titulo: e.target.value })}
          placeholder="Título da ação esperada..."
          className="w-full h-9 px-3 rounded-lg bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm font-semibold text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-[#00F3E3]/50 transition-colors"
        />
        <textarea
          value={item.descricao}
          onChange={(e) => update({ descricao: e.target.value })}
          placeholder="Texto descritivo com mais detalhes..."
          rows={2}
          className="w-full px-3 py-2 rounded-lg bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-xs text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-[#00F3E3]/50 transition-colors resize-none"
        />
      </div>

      {/* Right — scoring */}
      <div className="w-44 shrink-0 flex flex-col gap-1.5 p-3 rounded-xl bg-white/50 dark:bg-white/[0.04] border border-black/8 dark:border-white/10">
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">
          Pontuação (prévia)
        </p>
        <ScoreInput
          icon={Check}
          label="Adequado"
          value={item.peso_adequado}
          color="text-emerald-500"
          onChange={(v) => update({ peso_adequado: v })}
        />
        <ScoreInput
          icon={AlertTriangle}
          label="Parcialmente"
          value={item.peso_parcial}
          color="text-amber-500"
          onChange={(v) => update({ peso_parcial: v })}
        />
        <ScoreInput
          icon={X}
          label="Inadequado"
          value={item.peso_inadequado}
          color="text-red-400"
          onChange={(v) => update({ peso_inadequado: v })}
        />
        <div className="mt-1 pt-1.5 border-t border-black/8 dark:border-white/10 flex justify-between items-center">
          <span className="text-[10px] text-muted-foreground font-medium">Máx. desta ação</span>
          <span className="text-xs font-extrabold text-[#00A3A6] dark:text-[#00F3E3]">{maxScore} pt</span>
        </div>
      </div>

      {/* Remove button */}
      <button
        type="button"
        onClick={onRemove}
        className="self-start mt-0.5 p-1.5 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-all"
        title="Remover item"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
