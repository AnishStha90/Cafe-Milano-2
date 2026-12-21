import { Router } from 'express';
import * as auth from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { loginLimiter } from '../middleware/rateLimiters.js';
import { loginRules, passwordRules } from '../utils/validators.js';

const router = Router();

router.post('/login', loginLimiter, validate(loginRules), auth.login);
router.post('/logout', auth.logout);
router.get('/me', protect, auth.me);
router.patch('/password', protect, validate(passwordRules), auth.changePassword);

export default router;
