import { useState, useMemo } from 'react';
import { Compass, Shuffle } from 'lucide-react';
import { usePublicQuotes, useSavedQuotes, useSaveQuote, useUnsaveQuote } from '../hooks/useQuotes';
import { useTags } from '../hooks/useTags';
import { quotesApi } from '../api/quotes.api';
import { QuoteGrid } from '../components/quotes/QuoteGrid';
import { QuoteFilters } from '../components/quotes/QuoteFilters';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Quote, Mood } from '../types';

interface FiltersState {
  search: string;
  author: string;
  mood?: Mood;
  tags: string[];
}

const DEFAULT_FILTERS: FiltersState = { search: '', author: '', mood: undefined, tags: [] };

export function DiscoverPage() {
  const [filters, setFilters] = useState<FiltersState>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [randomQuote, setRandomQuote] = useState<Quote | null>(null);
  const [loadingRandom, setLoadingRandom] = useState(false);

  const queryParams = useMemo(() => ({
    search: filters.search || undefined,
    mood: filters.mood,
    tags: filters.tags.length ? filters.tags.join(',') : undefined,
    page,
    limit: 20,
  }), [filters, page]);

  const { data, isLoading } = usePublicQuotes(queryParams);
  const { data: savedQuotes } = useSavedQuotes();
  const savedIds = new Set((savedQuotes ?? []).map((q) => q.id));

  const { data: tags } = useTags();
  const tagNames = tags?.map((t) => t.name) ?? [];

  const saveQuote = useSaveQuote();
  const unsaveQuote = useUnsaveQuote();

  async function loadRandom() {
    setLoadingRandom(true);
    try {
      const quote = await quotesApi.getRandomPublicQuote();
      setRandomQuote(quote);
    } catch {
      // no public quotes
    } finally {
      setLoadingRandom(false);
    }
  }

  function handleFiltersChange(next: FiltersState) {
    setFilters(next);
    setPage(1);
  }

  const quotes = data?.quotes ?? [];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-serif text-2xl md:text-3xl font-semibold text-text-primary">
            Открыть
          </h1>
          <p className="text-text-secondary text-sm mt-0.5">Публичные цитаты сообщества</p>
        </div>
        <Button variant="secondary" size="md" onClick={loadRandom} loading={loadingRandom}>
          <Shuffle size={16} /> Случайная
        </Button>
      </div>

      {/* Filters */}
      <QuoteFilters
        filters={filters}
        onChange={handleFiltersChange}
        availableTags={tagNames}
      />

      {/* Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-surface rounded-card h-40 animate-pulse" />
          ))}
        </div>
      ) : quotes.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="Публичных цитат пока нет"
          description="Будьте первым — добавьте цитату и сделайте её публичной"
        />
      ) : (
        <QuoteGrid
          quotes={quotes}
          onSave={(id) => saveQuote.mutate(id)}
          onUnsave={(id) => unsaveQuote.mutate(id)}
          savedIds={savedIds}
        />
      )}

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <Button
            variant="secondary"
            size="sm"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Назад
          </Button>
          <span className="text-sm text-text-secondary tabular-nums">
            {page} / {data.totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page === data.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Вперёд
          </Button>
        </div>
      )}

      {/* Random quote modal */}
      <Modal open={!!randomQuote} onClose={() => setRandomQuote(null)} size="md">
        {randomQuote && (
          <div className="flex flex-col gap-4">
            <p className="font-serif text-xl leading-relaxed text-text-primary">{randomQuote.text}</p>
            {randomQuote.author && (
              <p className="text-text-secondary text-sm font-medium">— {randomQuote.author}</p>
            )}
            {randomQuote.source && (
              <p className="text-text-muted text-xs italic">{randomQuote.source}</p>
            )}
            <div className="pt-2 border-t border-border">
              <p className="text-xs text-text-muted mb-3">
                @{randomQuote.user?.username}
              </p>
              {!savedIds.has(randomQuote.id) ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => { saveQuote.mutate(randomQuote.id); setRandomQuote(null); }}
                >
                  Сохранить себе
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { unsaveQuote.mutate(randomQuote.id); setRandomQuote(null); }}
                >
                  Убрать из сохранённых
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
