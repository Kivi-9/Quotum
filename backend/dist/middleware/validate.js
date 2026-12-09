"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = validate;
const zod_1 = require("zod");
function validate(schema) {
    return (req, res, next) => {
        try {
            req.body = schema.parse(req.body);
            next();
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                res.status(400).json({
                    message: 'Ошибка валидации',
                    errors: error.flatten().fieldErrors,
                });
                return;
            }
            next(error);
        }
    };
}
//# sourceMappingURL=validate.js.map