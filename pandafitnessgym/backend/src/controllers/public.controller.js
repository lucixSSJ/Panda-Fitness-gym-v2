import pool from '../config/db.js';

export const getPlanes = async (req, res) => {
    try {
        const [planes] = await pool.query('SELECT * FROM planes_membresia WHERE activo = 1');
        res.json({ ok: true, planes });
    } catch (error) {
        res.status(500).json({
            ok: false,
            mensaje: 'Error al obtener los planes de membresía',
            error: error.message
        });
    }
};

export const getConfiguracion = async (req, res) => {
    try {
        const [configuracion] = await pool.query('SELECT * FROM configuracion');
        res.json({ ok: true, configuracion });
    } catch (error) {
        res.status(500).json({
            ok: false,
            mensaje: 'Error al obtener la configuración',
            error: error.message
        });
    }
};

export const enviarContacto = async (req, res) => {
    const { nombre, email, telefono, mensaje } = req.body;

    if (!nombre || !email || !telefono || !mensaje) {
        return res.status(400).json({
            ok: false,
            mensaje: 'Todos los campos del formulario son obligatorios.'
        });
    }

    return res.json({
        ok: true,
        mensaje: '¡Gracias por escribirnos! Te contactaremos pronto.'
    });
};

