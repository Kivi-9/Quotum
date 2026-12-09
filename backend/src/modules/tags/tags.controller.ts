import { Request, Response, NextFunction } from 'express';
import * as tagsService from './tags.service';

export async function getAllTags(_req: Request, res: Response, next: NextFunction) {
  try {
    const tags = await tagsService.getAllTags();
    res.json(tags);
  } catch (error) {
    next(error);
  }
}
