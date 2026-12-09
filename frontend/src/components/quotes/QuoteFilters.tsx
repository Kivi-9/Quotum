import { Search, X } from 'lucide-react';
import { Mood, MOOD_LABELS, MOOD_EMOJI } from '../../types';
import { cn } from '../../utils/cn';

interface FiltersState {
  search: string;
  author: string;
  mood?: Mood;
  tags: string[];
}

interface QuoteFiltersProps {
  filters: FiltersState;
  onChange: (filters: FiltersState) => void;
  authors?: string[];
  availableTags?: string[];
}

const MOODS: Mood[] = [
  'INSPIRING', 'PHILOSOPHICAL', 'SAD', 'MOTIVATING', 'HUMOROUS', 'ROMANTIC', 'WISE',
];

export function QuoteFilters({ filters, onChange, authors = [], availableTags = [] }: QuoteFiltersProps) {
  function update(patch: Partial<FiltersState>) {
    onChange({ ...filters, ...patch });
  }

  function toggleTag(tag: string) {
    const next = filters.tags.includes(tag)
      ? filters.tags.filter((t) => t !== tag)
      : [...filters.tags, tag];
    update({ tags: next });
  }

  const hasActiveFilters =
    filters.search || filters.author || filters.mood || filters.tags.length > 0;

  return (
    <div className="flex flex-col gap-4 bg-surface border border-border rounded-card p-4">
      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
        <input
          value={filters.search}
          onChange={(e) => update({ search: e.target.value })}
          placeholder="Поиск по тексту..."
          className="w-full pl-9 pr-3 py-2.5 rounded-[10px] border border-border bg-bg text-text-primary placeholder:text-text-muted text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-all"
        />
        {filters.search && (
          <button
            onClick={() => update({ search: '' })}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Author */}
      {authors.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-text-secondary uppercase tracking-wide">Автор</label>
          <select
            value={filters.author}
            onChange={(e) => update({ author: e.target.value })}
            className="w-full px-3 py-2 rounded-[10px] border border-border bg-bg text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent appearance-none"
          >
            <option value="">Все авторы</option>
            {authors.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
      )}

      {/* Mood */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-medium text-text-secondary uppercase tracking-wide">Настроение</label>
        <div className="flex flex-wrap gap-1.5">
          {MOODS.map((m) => (
            <button
              key={m}
              onClick={() => update({ mood: filters.mood === m ? undefined : m })}
              className={cn(
                'px-2.5 py-1 rounded-full text-xs font-medium transition-all border',
                filters.mood === m
                  ? 'bg-accent text-white border-accent'
                  : 'bg-bg text-text-secondary border-border hover:border-accent hover:text-accent'
              )}
            >
              {MOOD_EMOJI[m]} {MOOD_LABELS[m]}
            </button>
          ))}
        </div>
      </div>

      {/* Tags */}
      {availableTags.length > 0 && (
        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-text-secondary uppercase tracking-wide">Теги</label>
          <div className="flex flex-wrap gap-1.5">
            {availableTags.slice(0, 20).map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={cn(
                  'px-2.5 py-1 rounded-full text-xs font-medium transition-all border',
                  filters.tags.includes(tag)
                    ? 'bg-accent-light text-accent border-accent'
                    : 'bg-bg text-text-secondary border-border hover:border-accent hover:text-accent'
                )}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Clear */}
      {hasActiveFilters && (
        <button
          onClick={() => onChange({ search: '', author: '', mood: undefined, tags: [] })}
          className="text-xs text-red-500 hover:text-red-600 self-start flex items-center gap-1 transition-colors"
        >
          <X size={12} /> Сбросить фильтры
        </button>
      )}
    </div>
  );
}
