import { LayoutGrid, List } from 'lucide-react';
import { useState } from 'react';
import { Quote } from '../../types';
import { QuoteCard } from './QuoteCard';
import { cn } from '../../utils/cn';

interface QuoteGridProps {
  quotes: Quote[];
  onEdit?: (quote: Quote) => void;
  onDelete?: (id: string) => void;
  onSave?: (id: string) => void;
  onUnsave?: (id: string) => void;
  savedIds?: Set<string>;
  onCardClick?: (quote: Quote) => void;
}

export function QuoteGrid({
  quotes,
  onEdit,
  onDelete,
  onSave,
  onUnsave,
  savedIds = new Set(),
  onCardClick,
}: QuoteGridProps) {
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');

  return (
    <div className="flex flex-col gap-4">
      {/* Layout switcher */}
      <div className="flex justify-end gap-1">
        <button
          onClick={() => setLayout('grid')}
          className={cn(
            'p-2 rounded-lg transition-colors',
            layout === 'grid' ? 'bg-accent-light text-accent' : 'text-text-muted hover:bg-border'
          )}
        >
          <LayoutGrid size={18} />
        </button>
        <button
          onClick={() => setLayout('list')}
          className={cn(
            'p-2 rounded-lg transition-colors',
            layout === 'list' ? 'bg-accent-light text-accent' : 'text-text-muted hover:bg-border'
          )}
        >
          <List size={18} />
        </button>
      </div>

      {/* Cards */}
      <div
        className={cn(
          layout === 'grid'
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
            : 'flex flex-col gap-3'
        )}
      >
        {quotes.map((quote) => (
          <div
            key={quote.id}
            onClick={() => onCardClick?.(quote)}
            className={onCardClick ? 'cursor-pointer' : ''}
          >
            <QuoteCard
              quote={quote}
              variant={layout}
              onEdit={onEdit}
              onDelete={onDelete}
              onSave={onSave}
              onUnsave={onUnsave}
              isSaved={savedIds.has(quote.id)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
