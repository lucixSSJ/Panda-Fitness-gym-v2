import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { login, verificarSesion } from '../controllers/auth.controller.js';
import { verifyToken } from '../middleware/auth.middleware.js';
import { validateRequest } from '../middleware/validate.middleware.js';
import { loginSchema } from '../schemas/auth.schema.js';

const router = Router();

const loginRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 15,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
        res.status(429).json({
            success: false,
            error: {
                code: 'TOO_MANY_REQUESTS',
                message: 'Demasiados intentos de inicio de sesión. Intenta nuevamente en unos minutos.'
            }
        });
    }
});

router.post('/login', loginRateLimiter, validateRequest({ body: loginSchema }), login);
router.get('/me', verifyToken, verificarSesion);

export default router;
