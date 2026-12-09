import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import authRouter from './modules/auth/auth.router';
import quotesRouter from './modules/quotes/quotes.router';
import tagsRouter from './modules/tags/tags.router';
import usersRouter from './modules/users/users.router';
import * as quotesController from './modules/quotes/quotes.controller';
import { authenticate } from './middleware/auth';

const app = express();

app.use(cors({
  origin: env.FRONTEND_URL,
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX ?? '500', 10),
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

app.use('/api/auth', authRouter);
app.use('/api/quotes', quotesRouter);
app.use('/api/tags', tagsRouter);
app.use('/api/users', usersRouter);

app.get('/api/discover', authenticate, quotesController.getPublicQuotes);
app.get('/api/discover/random', authenticate, quotesController.getRandomPublicQuote);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

export default app;
