"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
exports.registerSchema = zod_1.z.object({
    email: zod_1.z.string().email('Некорректный email'),
    username: zod_1.z
        .string()
        .min(3, 'Имя пользователя должно содержать минимум 3 символа')
        .max(50, 'Имя пользователя не должно превышать 50 символов')
        .regex(/^[a-zA-Z0-9_]+$/, 'Только буквы, цифры и _'),
    password: zod_1.z.string().min(6, 'Пароль должен содержать минимум 6 символов'),
});
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Некорректный email'),
    password: zod_1.z.string().min(1, 'Пароль обязателен'),
});
//# sourceMappingURL=auth.schema.js.map