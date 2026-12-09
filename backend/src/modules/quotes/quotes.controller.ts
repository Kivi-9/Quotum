import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { quoteQuerySchema, createQuoteSchema, updateQuoteSchema } from './quotes.schema';
import * as quotesService from './quotes.service';

export async function getMyQuotes(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const query = quoteQuerySchema.parse(req.query);
    const result = await quotesService.getMyQuotes(req.userId!, query);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getDeckQuotes(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const cursor = req.query.cursor as string | undefined;
    const result = await quotesService.getDeckQuotes(req.userId!, cursor);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getQuoteById(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const quote = await quotesService.getQuoteById(req.params.id, req.userId!);
    res.json(quote);
  } catch (error) {
    next(error);
  }
}

export async function createQuote(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const input = createQuoteSchema.parse(req.body);
    const quote = await quotesService.createQuote(req.userId!, input);
    res.status(201).json(quote);
  } catch (error) {
    next(error);
  }
}

export async function updateQuote(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const input = updateQuoteSchema.parse(req.body);
    const quote = await quotesService.updateQuote(req.params.id, req.userId!, input);
    res.json(quote);
  } catch (error) {
    next(error);
  }
}

export async function deleteQuote(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await quotesService.deleteQuote(req.params.id, req.userId!);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function saveQuote(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await quotesService.saveQuote(req.userId!, req.params.id);
    res.json({ message: 'Цитата сохранена' });
  } catch (error) {
    next(error);
  }
}

export async function unsaveQuote(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await quotesService.unsaveQuote(req.userId!, req.params.id);
    res.json({ message: 'Цитата удалена из сохранённых' });
  } catch (error) {
    next(error);
  }
}

export async function getSavedQuotes(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const quotes = await quotesService.getSavedQuotes(req.userId!);
    res.json(quotes);
  } catch (error) {
    next(error);
  }
}

export async function getPublicQuotes(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const query = quoteQuerySchema.parse(req.query);
    const result = await quotesService.getPublicQuotes(query);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getRandomPublicQuote(_req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const quote = await quotesService.getRandomPublicQuote();
    res.json(quote);
  } catch (error) {
    next(error);
  }
}

export async function getMyAuthors(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const authors = await quotesService.getMyAuthors(req.userId!);
    res.json(authors);
  } catch (error) {
    next(error);
  }
}
