/**
 * User Routes
 */

import { Router } from 'express';
import { UserController } from './user.controller';
import { requireAuth } from '../../shared/middlewares/auth.middleware';

const router = Router();
const controller = new UserController();

// All user routes require authentication
router.use(requireAuth);

router.get('/me', controller.getMe);
router.patch('/me', controller.updateMe);
router.delete('/me', controller.deleteMe);

export { router as userRouter };
