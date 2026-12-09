import bcrypt from 'bcryptjs';
import { prisma } from '../../lib/prisma';
import { createError } from '../../middleware/errorHandler';

const BCRYPT_ROUNDS = 12;

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      username: true,
      avatarUrl: true,
      createdAt: true,
      _count: {
        select: {
          quotes: true,
          saved: true,
        },
      },
    },
  });

  if (!user) throw createError('Пользователь не найден', 404);
  return user;
}

export async function updateProfile(userId: string, data: { username?: string; avatarUrl?: string }) {
  if (data.username) {
    const existing = await prisma.user.findFirst({
      where: { username: data.username, NOT: { id: userId } },
    });
    if (existing) throw createError('Имя пользователя уже занято', 409);
  }

  return prisma.user.update({
    where: { id: userId },
    data,
    select: { id: true, email: true, username: true, avatarUrl: true, createdAt: true },
  });
}

export async function changePassword(userId: string, currentPassword: string, newPassword: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw createError('Пользователь не найден', 404);

  const match = await bcrypt.compare(currentPassword, user.password);
  if (!match) throw createError('Неверный текущий пароль', 401);

  const hashed = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await prisma.user.update({ where: { id: userId }, data: { password: hashed } });
}
