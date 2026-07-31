import { Router } from 'express';
import {
  scheduleEmails,
  getScheduledEmails,
  getSentEmails,
  getSenders,
} from '../controllers/email.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// All email routes are protected
router.use(authMiddleware);

router.post('/schedule', scheduleEmails);
router.get('/scheduled', getScheduledEmails);
router.get('/sent', getSentEmails);
router.get('/senders', getSenders);

export default router;
