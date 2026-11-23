import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { testConnection } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import publicRoutes from './routes/public.routes.js';
import adminRoutes from './routes/admin.routes.js';
import recepcionRoutes from './routes/recepcion.routes.js';
import entrenadorRoutes from './routes/entrenador.routes.js';
import socioRoutes from './routes/socio.routes.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import { sendSuccess } from './utils/response.js';

const app = express();

const allowedOrigins = env.CORS_ORIGIN.split(',').map((origin) => origin.trim());

// Middlewares de seguridad y parsing
app.use(helmet());
app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(new Error('Origen no permitido por CORS'));
        },
        credentials: true
    })
);
app.use(express.json({ limit: '1mb' }));

// Health check mínimo (sin exponer tablas ni configuración sensible)
app.get('/api/health', (req, res) => {
    sendSuccess(res, { status: 'ok' });
});

// Rutas principales de la API
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/recepcion', recepcionRoutes);
app.use('/api/entrenador', entrenadorRoutes);
app.use('/api/socio', socioRoutes);
app.use('/api', publicRoutes);

// Manejo centralizado de 404 y errores
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.PORT, async () => {
    console.log(`Servidor backend corriendo en http://localhost:${env.PORT} (${env.NODE_ENV})`);
    await testConnection();
});
