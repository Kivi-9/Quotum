"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProfile = getProfile;
exports.updateProfile = updateProfile;
exports.changePassword = changePassword;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma_1 = require("../../lib/prisma");
const errorHandler_1 = require("../../middleware/errorHandler");
const BCRYPT_ROUNDS = 12;
async function getProfile(userId) {
    const user = await prisma_1.prisma.user.findUnique({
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
    if (!user)
        throw (0, errorHandler_1.createError)('Пользователь не найден', 404);
    return user;
}
async function updateProfile(userId, data) {
    if (data.username) {
        const existing = await prisma_1.prisma.user.findFirst({
            where: { username: data.username, NOT: { id: userId } },
        });
        if (existing)
            throw (0, errorHandler_1.createError)('Имя пользователя уже занято', 409);
    }
    return prisma_1.prisma.user.update({
        where: { id: userId },
        data,
        select: { id: true, email: true, username: true, avatarUrl: true, createdAt: true },
    });
}
async function changePassword(userId, currentPassword, newPassword) {
    const user = await prisma_1.prisma.user.findUnique({ where: { id: userId } });
    if (!user)
        throw (0, errorHandler_1.createError)('Пользователь не найден', 404);
    const match = await bcryptjs_1.default.compare(currentPassword, user.password);
    if (!match)
        throw (0, errorHandler_1.createError)('Неверный текущий пароль', 401);
    const hashed = await bcryptjs_1.default.hash(newPassword, BCRYPT_ROUNDS);
    await prisma_1.prisma.user.update({ where: { id: userId }, data: { password: hashed } });
}
//# sourceMappingURL=users.service.js.map