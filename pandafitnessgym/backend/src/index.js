import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool, { testConnection } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import publicRoutes from './routes/public.routes.js';
import adminRoutes from './routes/admin.routes.js';
import recepcionRoutes from './routes/recepcion.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middlewares
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Rutas principales de la API
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/recepcion', recepcionRoutes);
app.use('/api', publicRoutes);

// Ruta de prueba
app.get('/api/saludo', (req, res) => {
    res.json({ mensaje: '¡Conexión exitosa entre Node.js y React!' });
});

// Ruta para verificar el estado de la base de datos pandafitnessv2
app.get('/api/db-status', async (req, res) => {
    try {
        const [roles] = await pool.query('SELECT * FROM roles');
        const [configuracion] = await pool.query('SELECT * FROM configuracion');
        res.json({
            conectado: true,
            database: process.env.DB_NAME || 'pandafitnessv2',
            mensaje: 'Conexión exitosa a la base de datos pandafitnessv2',
            roles,
            configuracion
        });
    } catch (error) {
        res.status(500).json({
            conectado: false,
            database: process.env.DB_NAME || 'pandafitnessv2',
            mensaje: 'Error al consultar la base de datos',
            error: error.message
        });
    }
});

app.listen(PORT, async () => {
    console.log(`Servidor backend corriendo en http://localhost:${PORT}`);
    await testConnection();
});
