import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middlewares
app.use(cors({ origin: 'http://localhost:5173' })); // Puerto predeterminado de Vite
app.use(express.json());

// Ruta de prueba
app.get('/api/saludo', (req, res) => {
    res.json({ mensaje: '¡Conexión exitosa entre Node.js y React!' });
});

app.listen(PORT, () => {
    console.log(`Servidor backend corriendo en http://localhost:${PORT}`);
});