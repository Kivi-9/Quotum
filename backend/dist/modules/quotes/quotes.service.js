"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMyQuotes = getMyQuotes;
exports.getDeckQuotes = getDeckQuotes;
exports.getQuoteById = getQuoteById;
exports.createQuote = createQuote;
exports.updateQuote = updateQuote;
exports.deleteQuote = deleteQuote;
exports.saveQuote = saveQuote;
exports.unsaveQuote = unsaveQuote;
exports.getSavedQuotes = getSavedQuotes;
exports.getPublicQuotes = getPublicQuotes;
exports.getRandomPublicQuote = getRandomPublicQuote;
exports.getMyAuthors = getMyAuthors;
const prisma_1 = require("../../lib/prisma");
const errorHandler_1 = require("../../middleware/errorHandler");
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
};
async function upsertTags(tagNames) {
    const tags = await Promise.all(tagNames.map(name => prisma_1.prisma.tag.upsert({
        where: { name: name.toLowerCase().trim() },
        create: { name: name.toLowerCase().trim() },
        update: {},
    })));
    return tags;
}
async function getMyQuotes(userId, query) {
    const { author, mood, tags, search, isPublic, page, limit, sort } = query;
    const where = { userId };
    if (author)
        where.author = { contains: author, mode: 'insensitive' };
    if (mood)
        where.mood = mood;
    if (typeof isPublic === 'boolean')
        where.isPublic = isPublic;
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
        prisma_1.prisma.quote.findMany({
            where,
            select: quoteSelect,
            orderBy: sort === 'author' ? { author: 'asc' } : { createdAt: 'desc' },
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma_1.prisma.quote.count({ where }),
    ]);
    return { quotes, total, page, limit, totalPages: Math.ceil(total / limit) };
}
async function getDeckQuotes(userId, cursor) {
    const limit = 10;
    const quotes = await prisma_1.prisma.quote.findMany({
        where: { userId },
        select: quoteSelect,
        orderBy: { createdAt: 'desc' },
        take: limit,
        ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    });
    return { quotes, nextCursor: quotes.length === limit ? quotes[quotes.length - 1].id : null };
}
async function getQuoteById(id, userId) {
    const quote = await prisma_1.prisma.quote.findUnique({ where: { id }, select: quoteSelect });
    if (!quote)
        throw (0, errorHandler_1.createError)('Цитата не найдена', 404);
    if (quote.userId !== userId && !quote.isPublic)
        throw (0, errorHandler_1.createError)('Доступ запрещён', 403);
    return quote;
}
async function createQuote(userId, input) {
    const { tags: tagNames, ...quoteData } = input;
    const tags = tagNames.length > 0 ? await upsertTags(tagNames) : [];
    return prisma_1.prisma.quote.create({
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
async function updateQuote(id, userId, input) {
    const quote = await prisma_1.prisma.quote.findUnique({ where: { id } });
    if (!quote)
        throw (0, errorHandler_1.createError)('Цитата не найдена', 404);
    if (quote.userId !== userId)
        throw (0, errorHandler_1.createError)('Доступ запрещён', 403);
    const { tags: tagNames, ...quoteData } = input;
    if (tagNames !== undefined) {
        await prisma_1.prisma.quoteTag.deleteMany({ where: { quoteId: id } });
        if (tagNames.length > 0) {
            const tags = await upsertTags(tagNames);
            await prisma_1.prisma.quoteTag.createMany({
                data: tags.map(tag => ({ quoteId: id, tagId: tag.id })),
            });
        }
    }
    return prisma_1.prisma.quote.update({
        where: { id },
        data: quoteData,
        select: quoteSelect,
    });
}
async function deleteQuote(id, userId) {
    const quote = await prisma_1.prisma.quote.findUnique({ where: { id } });
    if (!quote)
        throw (0, errorHandler_1.createError)('Цитата не найдена', 404);
    if (quote.userId !== userId)
        throw (0, errorHandler_1.createError)('Доступ запрещён', 403);
    await prisma_1.prisma.quote.delete({ where: { id } });
}
async function saveQuote(userId, quoteId) {
    const quote = await prisma_1.prisma.quote.findUnique({ where: { id: quoteId } });
    if (!quote)
        throw (0, errorHandler_1.createError)('Цитата не найдена', 404);
    if (!quote.isPublic && quote.userId !== userId)
        throw (0, errorHandler_1.createError)('Доступ запрещён', 403);
    await prisma_1.prisma.savedQuote.upsert({
        where: { userId_quoteId: { userId, quoteId } },
        create: { userId, quoteId },
        update: {},
    });
}
async function unsaveQuote(userId, quoteId) {
    await prisma_1.prisma.savedQuote.deleteMany({ where: { userId, quoteId } });
}
async function getSavedQuotes(userId) {
    const saved = await prisma_1.prisma.savedQuote.findMany({
        where: { userId },
        include: { quote: { select: quoteSelect } },
        orderBy: { savedAt: 'desc' },
    });
    return saved.map(s => ({ ...s.quote, savedAt: s.savedAt }));
}
async function getPublicQuotes(query) {
    const { author, mood, tags, search, page, limit } = query;
    const where = { isPublic: true };
    if (author)
        where.author = { contains: author, mode: 'insensitive' };
    if (mood)
        where.mood = mood;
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
        prisma_1.prisma.quote.findMany({
            where,
            select: quoteSelect,
            orderBy: { createdAt: 'desc' },
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma_1.prisma.quote.count({ where }),
    ]);
    return { quotes, total, page, limit, totalPages: Math.ceil(total / limit) };
}
async function getRandomPublicQuote() {
    const count = await prisma_1.prisma.quote.count({ where: { isPublic: true } });
    if (count === 0)
        throw (0, errorHandler_1.createError)('Публичных цитат нет', 404);
    const skip = Math.floor(Math.random() * count);
    const quotes = await prisma_1.prisma.quote.findMany({
        where: { isPublic: true },
        select: quoteSelect,
        skip,
        take: 1,
    });
    return quotes[0];
}
async function getMyAuthors(userId) {
    const quotes = await prisma_1.prisma.quote.findMany({
        where: { userId, author: { not: null } },
        select: { author: true },
        distinct: ['author'],
        orderBy: { author: 'asc' },
    });
    return quotes.map(q => q.author).filter(Boolean);
}
//# sourceMappingURL=quotes.service.js.map