"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
exports.refresh = refresh;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma_1 = require("../../lib/prisma");
const jwt_1 = require("../../lib/jwt");
const errorHandler_1 = require("../../middleware/errorHandler");
const BCRYPT_ROUNDS = 12;
async function register(input) {
    const existing = await prisma_1.prisma.user.findFirst({
        where: {
            OR: [{ email: input.email }, { username: input.username }],
        },
    });
    if (existing) {
        if (existing.email === input.email) {
            throw (0, errorHandler_1.createError)('Email уже используется', 409);
        }
        throw (0, errorHandler_1.createError)('Имя пользователя уже занято', 409);
    }
    const hashedPassword = await bcryptjs_1.default.hash(input.password, BCRYPT_ROUNDS);
    const user = await prisma_1.prisma.user.create({
        data: {
            email: input.email,
            username: input.username,
            password: hashedPassword,
        },
        select: { id: true, email: true, username: true, avatarUrl: true, createdAt: true },
    });
    const accessToken = (0, jwt_1.signAccessToken)({ userId: user.id, email: user.email });
    const refreshToken = (0, jwt_1.signRefreshToken)({ userId: user.id, email: user.email });
    return { user, accessToken, refreshToken };
}
async function login(input) {
    const user = await prisma_1.prisma.user.findUnique({ where: { email: input.email } });
    if (!user) {
        throw (0, errorHandler_1.createError)('Неверный email или пароль', 401);
    }
    const passwordMatch = await bcryptjs_1.default.compare(input.password, user.password);
    if (!passwordMatch) {
        throw (0, errorHandler_1.createError)('Неверный email или пароль', 401);
    }
    const accessToken = (0, jwt_1.signAccessToken)({ userId: user.id, email: user.email });
    const refreshToken = (0, jwt_1.signRefreshToken)({ userId: user.id, email: user.email });
    const { password: _, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, accessToken, refreshToken };
}
async function refresh(refreshToken) {
    try {
        const payload = (0, jwt_1.verifyRefreshToken)(refreshToken);
        const user = await prisma_1.prisma.user.findUnique({
            where: { id: payload.userId },
            select: { id: true, email: true },
        });
        if (!user) {
            throw (0, errorHandler_1.createError)('Пользователь не найден', 401);
        }
        const newAccessToken = (0, jwt_1.signAccessToken)({ userId: user.id, email: user.email });
        const newRefreshToken = (0, jwt_1.signRefreshToken)({ userId: user.id, email: user.email });
        return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    }
    catch {
        throw (0, errorHandler_1.createError)('Refresh токен недействителен', 401);
    }
}
//# sourceMappingURL=auth.service.js.map