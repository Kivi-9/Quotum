import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import * as tagsController from './tags.controller';

const router = Router();

router.use(authenticate);
router.get('/', tagsController.getAllTags);

export default router;
