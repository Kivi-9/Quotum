import { prisma } from '../../lib/prisma';

export async function getAllTags() {
  const tags = await prisma.tag.findMany({
    include: {
      _count: { select: { quotes: true } },
    },
    orderBy: { quotes: { _count: 'desc' } },
  });
  return tags.map(tag => ({ id: tag.id, name: tag.name, count: tag._count.quotes }));
}
