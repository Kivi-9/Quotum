import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Quote, QuoteFormData, Mood, MOOD_LABELS, MOOD_EMOJI } from '../../types';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { cn } from '../../utils/cn';

interface QuoteFormProps {
  initialData?: Quote;
  onSubmit: (data: QuoteFormData) => void;
  isLoading?: boolean;
}

const MOODS: Mood[] = [
  'INSPIRING', 'PHILOSOPHICAL', 'SAD', 'MOTIVATING', 'HUMOROUS', 'ROMANTIC', 'WISE',
];

export function QuoteForm({ initialData, onSubmit, isLoading }: QuoteFormProps) {
  const [text, setText] = useState(initialData?.text ?? '');
  const [author, setAuthor] = useState(initialData?.author ?? '');
  const [source, setSource] = useState(initialData?.source ?? '');
  const [mood, setMood] = useState<Mood | undefined>(initialData?.mood ?? undefined);
  const [isPublic, setIsPublic] = useState(initialData?.isPublic ?? false);
  const [tags, setTags] = useState<string[]>(
    initialData?.tags.map((qt) => qt.tag.name) ?? []
  );
  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof QuoteFormData, string>>>({});

  useEffect(() => {
    if (initialData) {
      setText(initialData.text);
      setAuthor(initialData.author ?? '');
      setSource(initialData.source ?? '');
      setMood(initialData.mood ?? undefined);
      setIsPublic(initialData.isPublic);
      setTags(initialData.tags.map((qt) => qt.tag.name));
    }
  }, [initialData]);

  function addTag(value: string) {
    const trimmed = value.trim().toLowerCase();
    if (trimmed && !tags.includes(trimmed) && tags.length < 10) {
      setTags((prev) => [...prev, trimmed]);
    }
    setTagInput('');
  }

  function removeTag(tag: string) {
    setTags((prev) => prev.filter((t) => t !== tag));
  }

  function validate() {
    const errs: typeof errors = {};
    if (!text.trim()) errs.text = 'Текст обязателен';
    if (text.length > 2000) errs.text = 'Не более 2000 символов';
    return errs;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    onSubmit({ text: text.trim(), author: author.trim(), source: source.trim(), mood, isPublic, tags });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {/* Text */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-text-primary">
          Текст цитаты <span className="text-red-400">*</span>
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Введите текст цитаты..."
          rows={4}
          className={cn(
            'w-full px-3.5 py-2.5 rounded-[10px] border bg-surface text-text-primary placeholder:text-text-muted text-sm resize-none transition-all duration-150',
            'focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent',
            errors.text ? 'border-red-400' : 'border-border hover:border-text-muted'
          )}
        />
        {errors.text && <p className="text-xs text-red-500">{errors.text}</p>}
        <p className="text-xs text-text-muted text-right">{text.length}/2000</p>
      </div>

      {/* Author */}
      <Input
        label="Автор"
        value={author}
        onChange={(e) => setAuthor(e.target.value)}
        placeholder="Лев Толстой"
      />

      {/* Source */}
      <Input
        label="Источник"
        value={source}
        onChange={(e) => setSource(e.target.value)}
        placeholder="Война и мир"
      />

      {/* Mood */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-text-primary">Настроение</label>
        <div className="flex flex-wrap gap-2">
          {MOODS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMood(mood === m ? undefined : m)}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-150 border',
                mood === m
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
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-text-primary">Теги</label>
        <div className="flex flex-wrap gap-1.5 mb-1">
          {tags.map((tag) => (
            <Badge key={tag} variant="accent" className="gap-1">
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="hover:text-red-500 transition-colors"
              >
                <X size={11} />
              </button>
            </Badge>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault();
                addTag(tagInput);
              }
            }}
            placeholder="Добавить тег (Enter)"
            className="flex-1 px-3.5 py-2 rounded-[10px] border border-border bg-surface text-text-primary placeholder:text-text-muted text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => addTag(tagInput)}
            disabled={!tagInput.trim()}
          >
            Добавить
          </Button>
        </div>
        <p className="text-xs text-text-muted">{tags.length}/10 тегов</p>
      </div>

      {/* Public toggle */}
      <label className="flex items-center gap-3 cursor-pointer group">
        <div
          onClick={() => setIsPublic((p) => !p)}
          className={cn(
            'w-10 h-6 rounded-full transition-colors duration-200 relative',
            isPublic ? 'bg-accent' : 'bg-border'
          )}
        >
          <span
            className={cn(
              'absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200',
              isPublic ? 'translate-x-5' : 'translate-x-1'
            )}
          />
        </div>
        <div>
          <p className="text-sm font-medium text-text-primary">Публичная цитата</p>
          <p className="text-xs text-text-muted">Другие пользователи смогут её увидеть</p>
        </div>
      </label>

      <Button type="submit" variant="primary" size="lg" loading={isLoading} className="mt-1">
        {initialData ? 'Сохранить изменения' : 'Добавить цитату'}
      </Button>
    </form>
  );
}
