"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = authenticate;
const jwt_1 = require("../lib/jwt");
function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ message: 'Токен не предоставлен' });
        return;
    }
    const token = authHeader.substring(7);
    try {
        const payload = (0, jwt_1.verifyAccessToken)(token);
        req.userId = payload.userId;
        req.userEmail = payload.email;
        next();
    }
    catch {
        res.status(401).json({ message: 'Токен недействителен или истёк' });
    }
}
//# sourceMappingURL=auth.js.map