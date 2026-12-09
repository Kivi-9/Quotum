"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
const quotes_schema_1 = require("./quotes.schema");
const quotesService = __importStar(require("./quotes.service"));
async function getMyQuotes(req, res, next) {
    try {
        const query = quotes_schema_1.quoteQuerySchema.parse(req.query);
        const result = await quotesService.getMyQuotes(req.userId, query);
        res.json(result);
    }
    catch (error) {
        next(error);
    }
}
async function getDeckQuotes(req, res, next) {
    try {
        const cursor = req.query.cursor;
        const result = await quotesService.getDeckQuotes(req.userId, cursor);
        res.json(result);
    }
    catch (error) {
        next(error);
    }
}
async function getQuoteById(req, res, next) {
    try {
        const quote = await quotesService.getQuoteById(req.params.id, req.userId);
        res.json(quote);
    }
    catch (error) {
        next(error);
    }
}
async function createQuote(req, res, next) {
    try {
        const input = quotes_schema_1.createQuoteSchema.parse(req.body);
        const quote = await quotesService.createQuote(req.userId, input);
        res.status(201).json(quote);
    }
    catch (error) {
        next(error);
    }
}
async function updateQuote(req, res, next) {
    try {
        const input = quotes_schema_1.updateQuoteSchema.parse(req.body);
        const quote = await quotesService.updateQuote(req.params.id, req.userId, input);
        res.json(quote);
    }
    catch (error) {
        next(error);
    }
}
async function deleteQuote(req, res, next) {
    try {
        await quotesService.deleteQuote(req.params.id, req.userId);
        res.status(204).send();
    }
    catch (error) {
        next(error);
    }
}
async function saveQuote(req, res, next) {
    try {
        await quotesService.saveQuote(req.userId, req.params.id);
        res.json({ message: 'Цитата сохранена' });
    }
    catch (error) {
        next(error);
    }
}
async function unsaveQuote(req, res, next) {
    try {
        await quotesService.unsaveQuote(req.userId, req.params.id);
        res.json({ message: 'Цитата удалена из сохранённых' });
    }
    catch (error) {
        next(error);
    }
}
async function getSavedQuotes(req, res, next) {
    try {
        const quotes = await quotesService.getSavedQuotes(req.userId);
        res.json(quotes);
    }
    catch (error) {
        next(error);
    }
}
async function getPublicQuotes(req, res, next) {
    try {
        const query = quotes_schema_1.quoteQuerySchema.parse(req.query);
        const result = await quotesService.getPublicQuotes(query);
        res.json(result);
    }
    catch (error) {
        next(error);
    }
}
async function getRandomPublicQuote(_req, res, next) {
    try {
        const quote = await quotesService.getRandomPublicQuote();
        res.json(quote);
    }
    catch (error) {
        next(error);
    }
}
async function getMyAuthors(req, res, next) {
    try {
        const authors = await quotesService.getMyAuthors(req.userId);
        res.json(authors);
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=quotes.controller.js.map