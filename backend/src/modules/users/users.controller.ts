import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import * as usersService from './users.service';

export async function getProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const user = await usersService.getProfile(req.userId!);
    res.json(user);
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const user = await usersService.updateProfile(req.userId!, req.body);
    res.json(user);
  } catch (error) {
    next(error);
  }
}

export async function changePassword(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { currentPassword, newPassword } = req.body;
    await usersService.changePassword(req.userId!, currentPassword, newPassword);
    res.json({ message: 'Пароль изменён' });
  } catch (error) {
    next(error);
  }
}
