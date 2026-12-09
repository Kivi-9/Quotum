import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { CreateQuoteInput, UpdateQuoteInput, QuoteQuery } from './quotes.schema';
import { createError } from '../../middleware/errorHandler';

const quoteSelect = {
  id: true,
  text: true,
  author: true,
  source: true,
  mood: true,
  isPublic: true,
  createdAt: true,
  updatedAt: true,
  userId: true,
  user: { select: { id: true, username: true, avatarUrl: true } },
  tags: { include: { tag: { select: { id: true, name: true } } } },
  _count: { select: { savedBy: true } },
} satisfies Prisma.QuoteSelect;

async function upsertTags(tagNames: string[]) {
  const tags = await Promise.all(
    tagNames.map(name =>
      prisma.tag.upsert({
        where: { name: name.toLowerCase().trim() },
        create: { name: name.toLowerCase().trim() },
        update: {},
      })
    )
  );
  return tags;
}

export async function getMyQuotes(userId: string, query: QuoteQuery) {
  const { author, mood, tags, search, isPublic, page, limit, sort } = query;

  const where: Prisma.QuoteWhereInput = { userId };

  if (author) where.author = { contains: author, mode: 'insensitive' };
  if (mood) where.mood = mood;
  if (typeof isPublic === 'boolean') where.isPublic = isPublic;
  if (search) {
    where.OR = [
      { text: { contains: search, mode: 'insensitive' } },
      { author: { contains: search, mode: 'insensitive' } },
    ];
  }
  if (tags) {
    const tagList = tags.split(',').map(t => t.trim().toLowerCase());
    where.tags = { some: { tag: { name: { in: tagList } } } };
  }

  const [quotes, total] = await Promise.all([
    prisma.quote.findMany({
      where,
      select: quoteSelect,
      orderBy: sort === 'author' ? { author: 'asc' } : { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.quote.count({ where }),
  ]);

  return { quotes, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function getDeckQuotes(userId: string, cursor?: string) {
  const limit = 10;
  const quotes = await prisma.quote.findMany({
    where: { userId },
    select: quoteSelect,
    orderBy: { createdAt: 'desc' },
    take: limit,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
  });
  return { quotes, nextCursor: quotes.length === limit ? quotes[quotes.length - 1].id : null };
}

export async function getQuoteById(id: string, userId: string) {
  const quote = await prisma.quote.findUnique({ where: { id }, select: quoteSelect });
  if (!quote) throw createError('Цитата не найдена', 404);
  if (quote.userId !== userId && !quote.isPublic) throw createError('Доступ запрещён', 403);
  return quote;
}

export async function createQuote(userId: string, input: CreateQuoteInput) {
  const { tags: tagNames, ...quoteData } = input;
  const tags = tagNames.length > 0 ? await upsertTags(tagNames) : [];

  return prisma.quote.create({
    data: {
      ...quoteData,
      userId,
      tags: {
        create: tags.map(tag => ({ tagId: tag.id })),
      },
    },
    select: quoteSelect,
  });
}

export async function updateQuote(id: string, userId: string, input: UpdateQuoteInput) {
  const quote = await prisma.quote.findUnique({ where: { id } });
  if (!quote) throw createError('Цитата не найдена', 404);
  if (quote.userId !== userId) throw createError('Доступ запрещён', 403);

  const { tags: tagNames, ...quoteData } = input;

  if (tagNames !== undefined) {
    await prisma.quoteTag.deleteMany({ where: { quoteId: id } });
    if (tagNames.length > 0) {
      const tags = await upsertTags(tagNames);
      await prisma.quoteTag.createMany({
        data: tags.map(tag => ({ quoteId: id, tagId: tag.id })),
      });
    }
  }

  return prisma.quote.update({
    where: { id },
    data: quoteData,
    select: quoteSelect,
  });
}

export async function deleteQuote(id: string, userId: string) {
  const quote = await prisma.quote.findUnique({ where: { id } });
  if (!quote) throw createError('Цитата не найдена', 404);
  if (quote.userId !== userId) throw createError('Доступ запрещён', 403);
  await prisma.quote.delete({ where: { id } });
}

export async function saveQuote(userId: string, quoteId: string) {
  const quote = await prisma.quote.findUnique({ where: { id: quoteId } });
  if (!quote) throw createError('Цитата не найдена', 404);
  if (!quote.isPublic && quote.userId !== userId) throw createError('Доступ запрещён', 403);

  await prisma.savedQuote.upsert({
    where: { userId_quoteId: { userId, quoteId } },
    create: { userId, quoteId },
    update: {},
  });
}

export async function unsaveQuote(userId: string, quoteId: string) {
  await prisma.savedQuote.deleteMany({ where: { userId, quoteId } });
}

export async function getSavedQuotes(userId: string) {
  const saved = await prisma.savedQuote.findMany({
    where: { userId },
    include: { quote: { select: quoteSelect } },
    orderBy: { savedAt: 'desc' },
  });
  return saved.map(s => ({ ...s.quote, savedAt: s.savedAt }));
}

export async function getPublicQuotes(query: QuoteQuery) {
  const { author, mood, tags, search, page, limit } = query;

  const where: Prisma.QuoteWhereInput = { isPublic: true };

  if (author) where.author = { contains: author, mode: 'insensitive' };
  if (mood) where.mood = mood;
  if (search) {
    where.OR = [
      { text: { contains: search, mode: 'insensitive' } },
      { author: { contains: search, mode: 'insensitive' } },
    ];
  }
  if (tags) {
    const tagList = tags.split(',').map(t => t.trim().toLowerCase());
    where.tags = { some: { tag: { name: { in: tagList } } } };
  }

  const [quotes, total] = await Promise.all([
    prisma.quote.findMany({
      where,
      select: quoteSelect,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.quote.count({ where }),
  ]);

  return { quotes, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function getRandomPublicQuote() {
  const count = await prisma.quote.count({ where: { isPublic: true } });
  if (count === 0) throw createError('Публичных цитат нет', 404);
  const skip = Math.floor(Math.random() * count);
  const quotes = await prisma.quote.findMany({
    where: { isPublic: true },
    select: quoteSelect,
    skip,
    take: 1,
  });
  return quotes[0];
}

export async function getMyAuthors(userId: string) {
  const quotes = await prisma.quote.findMany({
    where: { userId, author: { not: null } },
    select: { author: true },
    distinct: ['author'],
    orderBy: { author: 'asc' },
  });
  return quotes.map(q => q.author).filter(Boolean);
}
