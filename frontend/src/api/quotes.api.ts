import { apiClient } from './client';
import { Quote, PaginatedResponse, DeckResponse, QuoteFormData, Mood } from '../types';

export interface QuotesQueryParams {
  author?: string;
  mood?: Mood;
  tags?: string;
  search?: string;
  isPublic?: boolean;
  page?: number;
  limit?: number;
  sort?: 'createdAt' | 'author';
}

export const quotesApi = {
  getMyQuotes: (params?: QuotesQueryParams) =>
    apiClient.get<PaginatedResponse<Quote>>('/quotes', { params }).then((r) => r.data),

  getDeckQuotes: (cursor?: string) =>
    apiClient
      .get<DeckResponse>('/quotes/deck', { params: cursor ? { cursor } : {} })
      .then((r) => r.data),

  getQuoteById: (id: string) =>
    apiClient.get<Quote>(`/quotes/${id}`).then((r) => r.data),

  createQuote: (data: QuoteFormData) =>
    apiClient.post<Quote>('/quotes', data).then((r) => r.data),

  updateQuote: (id: string, data: Partial<QuoteFormData>) =>
    apiClient.patch<Quote>(`/quotes/${id}`, data).then((r) => r.data),

  deleteQuote: (id: string) =>
    apiClient.delete(`/quotes/${id}`).then((r) => r.data),

  saveQuote: (id: string) =>
    apiClient.post(`/quotes/${id}/save`).then((r) => r.data),

  unsaveQuote: (id: string) =>
    apiClient.delete(`/quotes/${id}/save`).then((r) => r.data),

  getSavedQuotes: () =>
    apiClient.get<Quote[]>('/quotes/saved').then((r) => r.data),

  getMyAuthors: () =>
    apiClient.get<string[]>('/quotes/authors').then((r) => r.data),

  getPublicQuotes: (params?: QuotesQueryParams) =>
    apiClient.get<PaginatedResponse<Quote>>('/discover', { params }).then((r) => r.data),

  getRandomPublicQuote: () =>
    apiClient.get<Quote>('/discover/random').then((r) => r.data),
};
