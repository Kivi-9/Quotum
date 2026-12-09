import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
export declare function getProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function updateProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function changePassword(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=users.controller.d.ts.map