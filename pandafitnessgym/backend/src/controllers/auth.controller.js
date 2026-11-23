import pool from '../config/db.js';
import { generateToken } from '../utils/jwt.js';
import { verifyPassword } from '../utils/password.js';
import { ROLE_IDS, ROLE_PERMISSIONS, ROLE_ROUTES } from '../middleware/auth.middleware.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/response.js';

export const login = async (req, res, next) => {
    try {
        const { dni, password, password_hash } = req.body;
        const claveIngresada = password ?? password_hash;

        const [rows] = await pool.query(
            `SELECT u.id, u.nombre, u.apellido, u.dni, u.email, u.password_hash, u.telefono, u.rol_id, u.activo, r.nombre AS rol
             FROM usuarios u
             INNER JOIN roles r ON u.rol_id = r.id
             WHERE u.dni = ?
             LIMIT 1`,
            [dni]
        );

        if (rows.length === 0) {
            throw new AppError('DNI o contraseña incorrectos.', 401, 'AUTH_INVALID_CREDENTIALS');
        }

        const usuario = rows[0];

        if (!usuario.activo) {
            throw new AppError(
                'Tu cuenta se encuentra inactiva. Contacta con administración.',
                403,
                'AUTH_ACCOUNT_INACTIVE'
            );
        }

        const passwordValida = verifyPassword(claveIngresada, usuario.password_hash);
        if (!passwordValida) {
            throw new AppError('DNI o contraseña incorrectos.', 401, 'AUTH_INVALID_CREDENTIALS');
        }

        const rolNombre = String(usuario.rol || ROLE_IDS[usuario.rol_id] || '').toLowerCase();
        const permisos = ROLE_PERMISSIONS[rolNombre] || [];
        const redirectTo = ROLE_ROUTES[rolNombre] || '/';

        const userData = {
            id: usuario.id,
            nombre: usuario.nombre,
            apellido: usuario.apellido,
            dni: usuario.dni,
            email: usuario.email,
            telefono: usuario.telefono,
            rol_id: usuario.rol_id,
            rol: rolNombre,
            permisos
        };

        const token = generateToken({
            id: usuario.id,
            dni: usuario.dni,
            rol_id: usuario.rol_id,
            rol: rolNombre
        });

        return sendSuccess(res, {
            mensaje: `¡Bienvenido, ${usuario.nombre} ${usuario.apellido}!`,
            token,
            redirectTo,
            usuario: userData
        });
    } catch (error) {
        return next(error);
    }
};

export const verificarSesion = async (req, res, next) => {
    try {
        const [rows] = await pool.query(
            `SELECT u.id, u.nombre, u.apellido, u.dni, u.email, u.telefono, u.rol_id, u.activo, r.nombre AS rol
             FROM usuarios u
             INNER JOIN roles r ON u.rol_id = r.id
             WHERE u.id = ?
             LIMIT 1`,
            [req.user.id]
        );

        if (rows.length === 0 || !rows[0].activo) {
            throw new AppError('Usuario no encontrado o inactivo.', 401, 'AUTH_USER_INACTIVE');
        }

        const usuario = rows[0];
        const rolNombre = String(usuario.rol || ROLE_IDS[usuario.rol_id] || '').toLowerCase();
        const permisos = ROLE_PERMISSIONS[rolNombre] || [];
        const redirectTo = ROLE_ROUTES[rolNombre] || '/';

        return sendSuccess(res, {
            redirectTo,
            usuario: {
                ...usuario,
                rol: rolNombre,
                permisos
            }
        });
    } catch (error) {
        return next(error);
    }
};
