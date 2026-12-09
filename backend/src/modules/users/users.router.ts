import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import * as usersController from './users.controller';

const router = Router();

router.use(authenticate);
router.get('/me', usersController.getProfile);
router.patch('/me', usersController.updateProfile);
router.post('/me/change-password', usersController.changePassword);

export default router;
