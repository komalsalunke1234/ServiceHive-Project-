import { Router } from 'express';
import { register, login, me, logout } from '../controllers/authController';
import { registerValidator, loginValidator } from '../validators/authValidators';
import { handleValidationErrors } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.post('/register', registerValidator, handleValidationErrors, register);
router.post('/login', loginValidator, handleValidationErrors, login);
router.post('/logout', requireAuth, logout);
router.get('/me', requireAuth, me);

export default router;
