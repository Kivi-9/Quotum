import { Quote as QuoteIcon, Globe, Lock, Trash2, Edit2, Bookmark, BookmarkCheck } from 'lucide-react';
import { Quote, MOOD_LABELS, MOOD_EMOJI } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';
import { useAuthStore } from '../../store/authStore';

interface QuoteCardProps {
  quote: Quote;
  onEdit?: (quote: Quote) => void;
  onDelete?: (id: string) => void;
  onSave?: (id: string) => void;
  onUnsave?: (id: string) => void;
  isSaved?: boolean;
  variant?: 'deck' | 'grid' | 'list';
  className?: string;
}

export function QuoteCard({
  quote,
  onEdit,
  onDelete,
  onSave,
  onUnsave,
  isSaved,
  variant = 'grid',
  className,
}: QuoteCardProps) {
  const currentUserId = useAuthStore((s) => s.user?.id);
  const isOwner = currentUserId === quote.userId;

  const tags = quote.tags.map((qt) => qt.tag);

  if (variant === 'deck') {
    return (
      <div
        className={cn(
          'w-full bg-surface rounded-card shadow-card p-8 flex flex-col gap-6 select-none',
          className
        )}
      >
        {/* Quote icon */}
        <QuoteIcon size={32} className="text-accent opacity-40" />

        {/* Text */}
        <p className="font-serif text-2xl leading-relaxed text-text-primary flex-1">
          {quote.text}
        </p>

        {/* Author & Source */}
        {(quote.author || quote.source) && (
          <div className="flex flex-col gap-0.5">
            {quote.author && (
              <span className="font-medium text-text-primary text-sm">— {quote.author}</span>
            )}
            {quote.source && (
              <span className="text-text-muted text-xs italic">{quote.source}</span>
            )}
          </div>
        )}

        {/* Tags & Mood */}
        <div className="flex flex-wrap gap-2">
          {quote.mood && (
            <Badge variant="mood">
              {MOOD_EMOJI[quote.mood]} {MOOD_LABELS[quote.mood]}
            </Badge>
          )}
          {tags.map((tag) => (
            <Badge key={tag.id} variant="accent">
              {tag.name}
            </Badge>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-border">
          <div className="flex items-center gap-1.5">
            {quote.isPublic ? (
              <span className="flex items-center gap-1 text-xs text-text-muted">
                <Globe size={12} /> публичная
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs text-text-muted">
                <Lock size={12} /> приватная
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {!isOwner && onSave && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => (isSaved ? onUnsave?.(quote.id) : onSave(quote.id))}
              >
                {isSaved ? <BookmarkCheck size={16} className="text-accent" /> : <Bookmark size={16} />}
                {isSaved ? 'Сохранено' : 'Сохранить'}
              </Button>
            )}
            {isOwner && onEdit && (
              <Button variant="ghost" size="sm" onClick={() => onEdit(quote)}>
                <Edit2 size={14} /> Изменить
              </Button>
            )}
            {isOwner && onDelete && (
              <Button variant="ghost" size="sm" onClick={() => onDelete(quote.id)}
                className="text-red-500 hover:bg-red-50 hover:text-red-600">
                <Trash2 size={14} />
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Grid / List variant
  return (
    <div
      className={cn(
        'bg-surface rounded-card shadow-card hover:shadow-card-hover transition-shadow duration-200 p-5 flex flex-col gap-3 cursor-default',
        variant === 'list' && 'flex-row gap-4',
        className
      )}
    >
      <div className="flex flex-col gap-2 flex-1 min-w-0">
        <p className={cn(
          'font-serif text-text-primary leading-relaxed',
          variant === 'grid' ? 'text-base line-clamp-4' : 'text-sm line-clamp-2'
        )}>
          {quote.text}
        </p>

        {(quote.author || quote.source) && (
          <p className="text-xs text-text-secondary">
            {quote.author && <span className="font-medium">— {quote.author}</span>}
            {quote.source && <span className="text-text-muted italic"> · {quote.source}</span>}
          </p>
        )}

        <div className="flex flex-wrap gap-1.5 mt-auto pt-2">
          {quote.mood && (
            <Badge variant="mood" className="text-xs">
              {MOOD_EMOJI[quote.mood]} {MOOD_LABELS[quote.mood]}
            </Badge>
          )}
          {tags.slice(0, 3).map((tag) => (
            <Badge key={tag.id} variant="default" className="text-xs">
              {tag.name}
            </Badge>
          ))}
          {tags.length > 3 && (
            <Badge variant="muted" className="text-xs">+{tags.length - 3}</Badge>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-1.5 shrink-0">
        {!isOwner && onSave && (
          <button
            onClick={() => (isSaved ? onUnsave?.(quote.id) : onSave(quote.id))}
            className="p-1.5 rounded-lg text-text-muted hover:text-accent hover:bg-accent-light transition-colors"
          >
            {isSaved ? <BookmarkCheck size={15} className="text-accent" /> : <Bookmark size={15} />}
          </button>
        )}
        {isOwner && onEdit && (
          <button
            onClick={() => onEdit(quote)}
            className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-border transition-colors"
          >
            <Edit2 size={15} />
          </button>
        )}
        {isOwner && onDelete && (
          <button
            onClick={() => onDelete(quote.id)}
            className="p-1.5 rounded-lg text-text-muted hover:text-red-500 hover:bg-red-50 transition-colors"
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>
    </div>
  );
}
