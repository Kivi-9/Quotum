import { useState } from 'react';
import { Plus, BookOpen } from 'lucide-react';
import { useDeckQuotes, useCreateQuote, useUpdateQuote, useDeleteQuote, useSavedQuotes, useSaveQuote, useUnsaveQuote } from '../hooks/useQuotes';
import { QuoteDeck } from '../components/quotes/QuoteDeck';
import { QuoteForm } from '../components/quotes/QuoteForm';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Quote, QuoteFormData } from '../types';

export function DeckPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [editingQuote, setEditingQuote] = useState<Quote | null>(null);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isLoading,
  } = useDeckQuotes();

  const { data: savedQuotes } = useSavedQuotes();
  const savedIds = new Set((savedQuotes ?? []).map((q) => q.id));

  const allQuotes = data?.pages.flatMap((p) => p.quotes) ?? [];

  const createQuote = useCreateQuote();
  const updateQuote = useUpdateQuote();
  const deleteQuote = useDeleteQuote();
  const saveQuote = useSaveQuote();
  const unsaveQuote = useUnsaveQuote();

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
    if (confirm('Удалить цитату?')) {
      await deleteQuote.mutateAsync(id);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          <p className="text-text-muted text-sm">Загружаем цитаты...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl md:text-3xl font-semibold text-text-primary">
            Моя колода
          </h1>
          <p className="text-text-secondary text-sm mt-0.5">
            {allQuotes.length > 0 ? `${allQuotes.length} цитат${allQuotes.length === 1 ? 'а' : 'ы'}` : 'Нет цитат'}
          </p>
        </div>
        <Button onClick={() => setFormOpen(true)} variant="primary" size="md">
          <Plus size={18} /> Добавить
        </Button>
      </div>

      {/* Deck or Empty */}
      {allQuotes.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Коллекция пуста"
          description="Добавьте первую цитату, которая вас вдохновляет"
          action={
            <Button onClick={() => setFormOpen(true)} variant="primary">
              <Plus size={16} /> Добавить цитату
            </Button>
          }
        />
      ) : (
        <QuoteDeck
          quotes={allQuotes}
          onLoadMore={() => fetchNextPage()}
          hasMore={!!hasNextPage}
          onEdit={setEditingQuote}
          onDelete={handleDelete}
          onSave={(id) => saveQuote.mutate(id)}
          onUnsave={(id) => unsaveQuote.mutate(id)}
          savedIds={savedIds}
        />
      )}

      {/* Add quote modal */}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Новая цитата" size="md">
        <QuoteForm
          onSubmit={handleCreate}
          isLoading={createQuote.isPending}
        />
      </Modal>

      {/* Edit quote modal */}
      <Modal
        open={!!editingQuote}
        onClose={() => setEditingQuote(null)}
        title="Редактировать цитату"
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
    </div>
  );
}
