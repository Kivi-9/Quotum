import {
  useQuery,
  useMutation,
  useInfiniteQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { quotesApi, QuotesQueryParams } from '../api/quotes.api';
import { QuoteFormData } from '../types';

export const QUOTES_KEY = 'quotes';
export const DECK_KEY = 'deck';
export const SAVED_KEY = 'saved';
export const PUBLIC_KEY = 'public';
export const AUTHORS_KEY = 'authors';

export function useMyQuotes(params?: QuotesQueryParams) {
  return useQuery({
    queryKey: [QUOTES_KEY, params],
    queryFn: () => quotesApi.getMyQuotes(params),
  });
}

export function useDeckQuotes() {
  return useInfiniteQuery({
    queryKey: [DECK_KEY],
    queryFn: ({ pageParam }) => quotesApi.getDeckQuotes(pageParam as string | undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}

export function useCreateQuote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: QuoteFormData) => quotesApi.createQuote(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUOTES_KEY] });
      qc.invalidateQueries({ queryKey: [DECK_KEY] });
    },
  });
}

export function useUpdateQuote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<QuoteFormData> }) =>
      quotesApi.updateQuote(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUOTES_KEY] });
      qc.invalidateQueries({ queryKey: [DECK_KEY] });
    },
  });
}

export function useDeleteQuote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => quotesApi.deleteQuote(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUOTES_KEY] });
      qc.invalidateQueries({ queryKey: [DECK_KEY] });
    },
  });
}

export function useSaveQuote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => quotesApi.saveQuote(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [SAVED_KEY] }),
  });
}

export function useUnsaveQuote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => quotesApi.unsaveQuote(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [SAVED_KEY] }),
  });
}

export function useSavedQuotes() {
  return useQuery({
    queryKey: [SAVED_KEY],
    queryFn: () => quotesApi.getSavedQuotes(),
  });
}

export function usePublicQuotes(params?: QuotesQueryParams) {
  return useQuery({
    queryKey: [PUBLIC_KEY, params],
    queryFn: () => quotesApi.getPublicQuotes(params),
  });
}

export function useMyAuthors() {
  return useQuery({
    queryKey: [AUTHORS_KEY],
    queryFn: () => quotesApi.getMyAuthors(),
  });
}
