import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import * as quotesController from './quotes.controller';

const router = Router();

router.use(authenticate);

router.get('/saved', quotesController.getSavedQuotes);
router.get('/deck', quotesController.getDeckQuotes);
router.get('/authors', quotesController.getMyAuthors);
router.get('/', quotesController.getMyQuotes);
router.get('/:id', quotesController.getQuoteById);
router.post('/', quotesController.createQuote);
router.patch('/:id', quotesController.updateQuote);
router.delete('/:id', quotesController.deleteQuote);
router.post('/:id/save', quotesController.saveQuote);
router.delete('/:id/save', quotesController.unsaveQuote);

export default router;
