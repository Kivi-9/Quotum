"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.quoteQuerySchema = exports.updateQuoteSchema = exports.createQuoteSchema = void 0;
const zod_1 = require("zod");
const client_1 = require("@prisma/client");
exports.createQuoteSchema = zod_1.z.object({
    text: zod_1.z.string().min(1, 'Текст цитаты обязателен').max(2000),
    author: zod_1.z.string().max(255).optional(),
    source: zod_1.z.string().max(500).optional(),
    mood: zod_1.z.nativeEnum(client_1.Mood).optional(),
    isPublic: zod_1.z.boolean().default(false),
    tags: zod_1.z.array(zod_1.z.string().min(1).max(100)).max(10).default([]),
});
exports.updateQuoteSchema = exports.createQuoteSchema.partial();
exports.quoteQuerySchema = zod_1.z.object({
    author: zod_1.z.string().optional(),
    mood: zod_1.z.nativeEnum(client_1.Mood).optional(),
    tags: zod_1.z.string().optional(),
    search: zod_1.z.string().optional(),
    isPublic: zod_1.z.string().transform(v => v === 'true').optional(),
    page: zod_1.z.string().transform(Number).default('1'),
    limit: zod_1.z.string().transform(Number).default('20'),
    sort: zod_1.z.enum(['createdAt', 'author']).default('createdAt'),
});
//# sourceMappingURL=quotes.schema.js.map