import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Quote } from '../../types';
import { QuoteCard } from './QuoteCard';
import { Button } from '../ui/Button';

interface QuoteDeckProps {
  quotes: Quote[];
  onLoadMore?: () => void;
  hasMore?: boolean;
  onEdit?: (quote: Quote) => void;
  onDelete?: (id: string) => void;
  onSave?: (id: string) => void;
  onUnsave?: (id: string) => void;
  savedIds?: Set<string>;
}

type Direction = 'left' | 'right';

const variants = {
  enter: (dir: Direction) => ({
    x: dir === 'right' ? 320 : -320,
    opacity: 0,
    scale: 0.92,
  }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit: (dir: Direction) => ({
    x: dir === 'right' ? -320 : 320,
    opacity: 0,
    scale: 0.92,
  }),
};

export function QuoteDeck({
  quotes,
  onLoadMore,
  hasMore,
  onEdit,
  onDelete,
  onSave,
  onUnsave,
  savedIds = new Set(),
}: QuoteDeckProps) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<Direction>('right');

  const current = useMemo(() => quotes[index], [quotes, index]);

  function goTo(newDir: Direction) {
    if (newDir === 'right') {
      if (index >= quotes.length - 1) {
        if (hasMore) onLoadMore?.();
        return;
      }
      setDirection('right');
      setIndex((i) => i + 1);
    } else {
      if (index <= 0) return;
      setDirection('left');
      setIndex((i) => i - 1);
    }
  }

  if (!current) return null;

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-xl mx-auto">
      {/* Progress indicator */}
      <div className="flex items-center gap-1.5">
        {quotes.map((_, i) => (
          <button
            key={i}
            onClick={() => { setDirection(i > index ? 'right' : 'left'); setIndex(i); }}
            className={`w-2 h-2 rounded-full transition-all duration-200 ${
              i === index ? 'bg-accent w-5' : 'bg-border'
            }`}
          />
        ))}
        {hasMore && <span className="w-2 h-2 rounded-full bg-border opacity-50" />}
      </div>

      {/* Card — overflow-x clipped so slide animation never causes horizontal scroll,
           but height is fully unconstrained so tall quotes show completely */}
      <div className="relative w-full" style={{ overflowX: 'clip' }}>
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={current.id}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 380, damping: 36, mass: 0.8 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.15}
            onDragEnd={(_, info) => {
              if (info.offset.x < -80) goTo('right');
              else if (info.offset.x > 80) goTo('left');
            }}
          >
            <QuoteCard
              quote={current}
              variant="deck"
              onEdit={onEdit}
              onDelete={onDelete}
              onSave={onSave}
              onUnsave={onUnsave}
              isSaved={savedIds.has(current.id)}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation buttons */}
      <div className="flex items-center gap-4">
        <Button
          variant="secondary"
          size="md"
          onClick={() => goTo('left')}
          disabled={index === 0}
        >
          <ChevronLeft size={18} /> Назад
        </Button>

        <span className="text-sm text-text-muted tabular-nums">
          {index + 1} / {quotes.length}{hasMore ? '+' : ''}
        </span>

        <Button
          variant="secondary"
          size="md"
          onClick={() => goTo('right')}
          disabled={index >= quotes.length - 1 && !hasMore}
        >
          Далее <ChevronRight size={18} />
        </Button>
      </div>
    </div>
  );
}
