import pool from '../config/db.js';
import { sendSuccess } from '../utils/response.js';

export const getPlanes = async (req, res, next) => {
    try {
        const [planes] = await pool.query('SELECT * FROM planes_membresia WHERE activo = 1');
        return sendSuccess(res, { planes });
    } catch (error) {
        return next(error);
    }
};

export const getConfiguracion = async (req, res, next) => {
    try {
        const [configuracion] = await pool.query(
            "SELECT id, clave, valor, descripcion FROM configuracion WHERE clave IN ('max_capacidad')"
        );
        return sendSuccess(res, { configuracion });
    } catch (error) {
        return next(error);
    }
};

export const enviarContacto = async (req, res, next) => {
    try {
        return sendSuccess(res, {
            mensaje: '¡Gracias por escribirnos! Te contactaremos pronto.'
        });
    } catch (error) {
        return next(error);
    }
};
