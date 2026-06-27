import { Plus, GripVertical, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { PepItem, type PepItemData } from './PepItem';
import { cn } from '@/lib/utils';

export interface PepBlocoData {
  id: string;
  titulo: string;
  items: PepItemData[];
}

interface Props {
  bloco: PepBlocoData;
  index: number;
  onChange: (updated: PepBlocoData) => void;
  onRemove: () => void;
}

function newItem(): PepItemData {
  return {
    id: crypto.randomUUID(),
    titulo: '',
    descricao: '',
    peso_adequado: 1,
    peso_parcial: 0.5,
    peso_inadequado: 0,
  };
}

export function PepBloco({ bloco, index, onChange, onRemove }: Props) {
  const [collapsed, setCollapsed] = useState(false);

  const maxScore = bloco.items.reduce((sum, it) => sum + it.peso_adequado, 0);

  function updateItem(id: string, updated: PepItemData) {
    onChange({ ...bloco, items: bloco.items.map((it) => (it.id === id ? updated : it)) });
  }

  function removeItem(id: string) {
    onChange({ ...bloco, items: bloco.items.filter((it) => it.id !== id) });
  }

  function addItem() {
    onChange({ ...bloco, items: [...bloco.items, newItem()] });
  }

  return (
    <div className="rounded-2xl border border-black/8 dark:border-white/10 overflow-hidden">
      {/* Block header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-black/[0.03] dark:bg-white/[0.04] border-b border-black/8 dark:border-white/10">
        <GripVertical className="h-4 w-4 text-muted-foreground/50 shrink-0 cursor-grab" />

        {/* Block number badge */}
        <span className="flex-shrink-0 h-6 w-6 rounded-full bg-[#00A3A6] dark:bg-[#00F3E3] text-white dark:text-black text-xs font-extrabold flex items-center justify-center">
          {index + 1}
        </span>

        <input
          type="text"
          value={bloco.titulo}
          onChange={(e) => onChange({ ...bloco, titulo: e.target.value })}
          placeholder={`BLOCO ${index + 1} — Ex: Anamnese`}
          className="flex-1 bg-transparent text-sm font-bold text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
        />

        <div className="flex items-center gap-2 ml-auto shrink-0">
          <span className="text-xs font-bold text-[#00A3A6] dark:text-[#00F3E3] tabular-nums">
            {maxScore.toFixed(1)} pts
          </span>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="p-1 rounded-lg text-muted-foreground hover:text-foreground transition-colors"
          >
            {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="p-1 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-all"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Block body */}
      {!collapsed && (
        <div className="p-4 flex flex-col gap-3">
          {bloco.items.length === 0 && (
            <p className="text-xs text-center text-muted-foreground py-4">
              Nenhum item ainda. Clique em "+ Adicionar item" para começar.
            </p>
          )}

          {bloco.items.map((item) => (
            <PepItem
              key={item.id}
              item={item}
              onChange={(updated) => updateItem(item.id, updated)}
              onRemove={() => removeItem(item.id)}
            />
          ))}

          <button
            type="button"
            onClick={addItem}
            className={cn(
              'flex items-center gap-1.5 self-start px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
              'text-[#00A3A6] dark:text-[#00F3E3] border border-[#00A3A6]/30 dark:border-[#00F3E3]/30',
              'hover:bg-[#00F3E3]/10'
            )}
          >
            <Plus className="h-3.5 w-3.5" />
            Adicionar item
          </button>
        </div>
      )}
    </div>
  );
}
