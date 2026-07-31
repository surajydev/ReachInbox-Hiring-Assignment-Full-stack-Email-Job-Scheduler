import { Router } from 'express';
import { googleAuth, googleCallback, getMe } from '../controllers/auth.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Google OAuth
router.get('/google', googleAuth);
router.get('/google/callback', ...googleCallback);

// Protected
router.get('/me', authMiddleware, getMe);

export default router;
