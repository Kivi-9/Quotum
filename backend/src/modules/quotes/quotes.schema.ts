import { z } from 'zod';
import { Mood } from '@prisma/client';

export const createQuoteSchema = z.object({
  text: z.string().min(1, 'Текст цитаты обязателен').max(2000),
  author: z.string().max(255).optional(),
  source: z.string().max(500).optional(),
  mood: z.nativeEnum(Mood).optional(),
  isPublic: z.boolean().default(false),
  tags: z.array(z.string().min(1).max(100)).max(10).default([]),
});

export const updateQuoteSchema = createQuoteSchema.partial();

export const quoteQuerySchema = z.object({
  author: z.string().optional(),
  mood: z.nativeEnum(Mood).optional(),
  tags: z.string().optional(),
  search: z.string().optional(),
  isPublic: z.string().transform(v => v === 'true').optional(),
  page: z.string().transform(Number).default('1'),
  limit: z.string().transform(Number).default('20'),
  sort: z.enum(['createdAt', 'author']).default('createdAt'),
});

export type CreateQuoteInput = z.infer<typeof createQuoteSchema>;
export type UpdateQuoteInput = z.infer<typeof updateQuoteSchema>;
export type QuoteQuery = z.infer<typeof quoteQuerySchema>;
