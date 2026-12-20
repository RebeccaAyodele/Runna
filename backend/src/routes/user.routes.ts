import { Router } from 'express';
import { getUserProfile, registerPushToken, removePushToken } from '../controllers/user.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/push-token', authenticate, registerPushToken);
router.delete('/push-token', authenticate, removePushToken);
router.get('/:id', authenticate, getUserProfile);

export default router;
