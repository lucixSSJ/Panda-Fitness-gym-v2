import { Router } from 'express';
import { login, verificarSesion } from '../controllers/auth.controller.js';
import { verifyToken } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/login', login);
router.get('/me', verifyToken, verificarSesion);

export default router;
