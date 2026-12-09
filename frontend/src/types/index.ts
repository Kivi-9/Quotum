export type Mood =
  | 'INSPIRING'
  | 'PHILOSOPHICAL'
  | 'SAD'
  | 'MOTIVATING'
  | 'HUMOROUS'
  | 'ROMANTIC'
  | 'WISE';

export const MOOD_LABELS: Record<Mood, string> = {
  INSPIRING: 'вдохновляющее',
  PHILOSOPHICAL: 'философское',
  SAD: 'грустное',
  MOTIVATING: 'мотивирующее',
  HUMOROUS: 'юмористическое',
  ROMANTIC: 'романтическое',
  WISE: 'мудрое',
};

export const MOOD_EMOJI: Record<Mood, string> = {
  INSPIRING: '✨',
  PHILOSOPHICAL: '🧠',
  SAD: '🌧',
  MOTIVATING: '🔥',
  HUMOROUS: '😄',
  ROMANTIC: '💫',
  WISE: '🦉',
};

export interface Tag {
  id: string;
  name: string;
  count?: number;
}

export interface User {
  id: string;
  email: string;
  username: string;
  avatarUrl?: string | null;
  createdAt: string;
  _count?: {
    quotes: number;
    saved: number;
  };
}

export interface QuoteAuthor {
  id: string;
  username: string;
  avatarUrl?: string | null;
}

export interface Quote {
  id: string;
  text: string;
  author?: string | null;
  source?: string | null;
  mood?: Mood | null;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
  userId: string;
  user?: QuoteAuthor;
  tags: { tag: Tag }[];
  savedAt?: string;
  _count?: { savedBy: number };
}

export interface PaginatedResponse<T> {
  quotes: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DeckResponse {
  quotes: Quote[];
  nextCursor: string | null;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export interface QuoteFormData {
  text: string;
  author: string;
  source: string;
  mood?: Mood;
  isPublic: boolean;
  tags: string[];
}
