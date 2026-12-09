import { useState, useMemo } from 'react';
import { Plus, BookOpen } from 'lucide-react';
import { useMyQuotes, useCreateQuote, useUpdateQuote, useDeleteQuote, useMyAuthors, useSavedQuotes, useSaveQuote, useUnsaveQuote } from '../hooks/useQuotes';
import { useTags } from '../hooks/useTags';
import { QuoteGrid } from '../components/quotes/QuoteGrid';
import { QuoteFilters } from '../components/quotes/QuoteFilters';
import { QuoteForm } from '../components/quotes/QuoteForm';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Quote, QuoteFormData, Mood } from '../types';

interface FiltersState {
  search: string;
  author: string;
  mood?: Mood;
  tags: string[];
}

const DEFAULT_FILTERS: FiltersState = { search: '', author: '', mood: undefined, tags: [] };

export function CollectionPage() {
  const [filters, setFilters] = useState<FiltersState>(DEFAULT_FILTERS);
  const [formOpen, setFormOpen] = useState(false);
  const [editingQuote, setEditingQuote] = useState<Quote | null>(null);
  const [viewQuote, setViewQuote] = useState<Quote | null>(null);
  const [page, setPage] = useState(1);

  const queryParams = useMemo(() => ({
    search: filters.search || undefined,
    author: filters.author || undefined,
    mood: filters.mood,
    tags: filters.tags.length ? filters.tags.join(',') : undefined,
    page,
    limit: 20,
  }), [filters, page]);

  const { data, isLoading } = useMyQuotes(queryParams);
  const { data: savedQuotes } = useSavedQuotes();
  const savedIds = new Set((savedQuotes ?? []).map((q) => q.id));

  const { data: authors } = useMyAuthors();
  const { data: tags } = useTags();
  const tagNames = tags?.map((t) => t.name) ?? [];

  const createQuote = useCreateQuote();
  const updateQuote = useUpdateQuote();
  const deleteQuote = useDeleteQuote();
  const saveQuote = useSaveQuote();
  const unsaveQuote = useUnsaveQuote();

  function handleFiltersChange(next: FiltersState) {
    setFilters(next);
    setPage(1);
  }

  async function handleCreate(formData: QuoteFormData) {
    await createQuote.mutateAsync(formData);
    setFormOpen(false);
  }

  async function handleUpdate(formData: QuoteFormData) {
    if (!editingQuote) return;
    await updateQuote.mutateAsync({ id: editingQuote.id, data: formData });
    setEditingQuote(null);
  }

  async function handleDelete(id: string) {
    if (confirm('Удалить цитату?')) deleteQuote.mutate(id);
  }

  const quotes = data?.quotes ?? [];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl md:text-3xl font-semibold text-text-primary">
            Коллекция
          </h1>
          {data && (
            <p className="text-text-secondary text-sm mt-0.5">
              {data.total} цитат
            </p>
          )}
        </div>
        <Button onClick={() => setFormOpen(true)} variant="primary" size="md">
          <Plus size={18} /> Добавить
        </Button>
      </div>

      {/* Filters */}
      <QuoteFilters
        filters={filters}
        onChange={handleFiltersChange}
        authors={authors ?? []}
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
          icon={BookOpen}
          title="Ничего не найдено"
          description="Попробуйте изменить фильтры или добавить новую цитату"
          action={
            <Button onClick={() => setFormOpen(true)} variant="primary">
              <Plus size={16} /> Добавить цитату
            </Button>
          }
        />
      ) : (
        <QuoteGrid
          quotes={quotes}
          onEdit={setEditingQuote}
          onDelete={handleDelete}
          onSave={(id) => saveQuote.mutate(id)}
          onUnsave={(id) => unsaveQuote.mutate(id)}
          savedIds={savedIds}
          onCardClick={setViewQuote}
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

      {/* Modals */}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Новая цитата" size="md">
        <QuoteForm onSubmit={handleCreate} isLoading={createQuote.isPending} />
      </Modal>

      <Modal
        open={!!editingQuote}
        onClose={() => setEditingQuote(null)}
        title="Редактировать"
        size="md"
      >
        {editingQuote && (
          <QuoteForm
            initialData={editingQuote}
            onSubmit={handleUpdate}
            isLoading={updateQuote.isPending}
          />
        )}
      </Modal>

      <Modal open={!!viewQuote} onClose={() => setViewQuote(null)} size="md">
        {viewQuote && (
          <div className="flex flex-col gap-4">
            <p className="font-serif text-xl leading-relaxed text-text-primary">{viewQuote.text}</p>
            {viewQuote.author && (
              <p className="text-text-secondary text-sm font-medium">— {viewQuote.author}</p>
            )}
            {viewQuote.source && (
              <p className="text-text-muted text-xs italic">{viewQuote.source}</p>
            )}
            <div className="flex gap-2 pt-2 border-t border-border">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => { setEditingQuote(viewQuote); setViewQuote(null); }}
              >
                Редактировать
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => { handleDelete(viewQuote.id); setViewQuote(null); }}
              >
                Удалить
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
