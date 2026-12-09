import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
export declare function getMyQuotes(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getDeckQuotes(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getQuoteById(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function createQuote(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function updateQuote(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function deleteQuote(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function saveQuote(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function unsaveQuote(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getSavedQuotes(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getPublicQuotes(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getRandomPublicQuote(_req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getMyAuthors(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=quotes.controller.d.ts.map