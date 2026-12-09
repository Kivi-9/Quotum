"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllTags = getAllTags;
const prisma_1 = require("../../lib/prisma");
async function getAllTags() {
    const tags = await prisma_1.prisma.tag.findMany({
        include: {
            _count: { select: { quotes: true } },
        },
        orderBy: { quotes: { _count: 'desc' } },
    });
    return tags.map(tag => ({ id: tag.id, name: tag.name, count: tag._count.quotes }));
}
//# sourceMappingURL=tags.service.js.map