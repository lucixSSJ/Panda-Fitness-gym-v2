import pool from '../config/db.js';
import { generateToken } from '../utils/jwt.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { ROLE_IDS, ROLE_PERMISSIONS, ROLE_ROUTES } from '../middleware/auth.middleware.js';

export const login = async (req, res) => {
    try {
        const { dni, password, password_hash } = req.body;
        const claveIngresada = password ?? password_hash;

        if (!dni || !claveIngresada) {
            return res.status(400).json({
                ok: false,
                mensaje: 'Por favor, ingresa tu DNI y contraseña.'
            });
        }

        const [rows] = await pool.query(
            `SELECT u.id, u.nombre, u.apellido, u.dni, u.email, u.password_hash, u.telefono, u.rol_id, u.activo, r.nombre AS rol
             FROM usuarios u
             INNER JOIN roles r ON u.rol_id = r.id
             WHERE u.dni = ?
             LIMIT 1`,
            [String(dni).trim()]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                ok: false,
                mensaje: 'DNI o contraseña incorrectos.'
            });
        }

        const usuario = rows[0];

        if (!usuario.activo) {
            return res.status(403).json({
                ok: false,
                mensaje: 'Tu cuenta se encuentra inactiva. Contacta con administración.'
            });
        }

        const passwordValida = verifyPassword(claveIngresada, usuario.password_hash);
        if (!passwordValida) {
            return res.status(401).json({
                ok: false,
                mensaje: 'DNI o contraseña incorrectos.'
            });
        }

        // Si la contraseña almacenada aún no estaba encriptada (ej. 'hash_aqui' del SQL inicial), la encriptamos automáticamente
        if (!usuario.password_hash.startsWith('$scrypt$')) {
            const nuevoHash = hashPassword(claveIngresada);
            await pool.query('UPDATE usuarios SET password_hash = ? WHERE id = ?', [nuevoHash, usuario.id]);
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

        return res.json({
            ok: true,
            mensaje: `¡Bienvenido, ${usuario.nombre} ${usuario.apellido}!`,
            token,
            redirectTo,
            usuario: userData
        });
    } catch (error) {
        console.error('Error en login:', error.message);
        return res.status(500).json({
            ok: false,
            mensaje: 'Error al conectar con la base de datos pandafitnessv2.',
            error: error.message
        });
    }
};

export const verificarSesion = async (req, res) => {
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
            return res.status(401).json({
                ok: false,
                mensaje: 'Usuario no encontrado o inactivo.'
            });
        }

        const usuario = rows[0];
        const rolNombre = String(usuario.rol || ROLE_IDS[usuario.rol_id] || '').toLowerCase();
        const permisos = ROLE_PERMISSIONS[rolNombre] || [];
        const redirectTo = ROLE_ROUTES[rolNombre] || '/';

        return res.json({
            ok: true,
            redirectTo,
            usuario: {
                ...usuario,
                rol: rolNombre,
                permisos
            }
        });
    } catch (error) {
        return res.status(500).json({
            ok: false,
            mensaje: 'Error al verificar sesión.',
            error: error.message
        });
    }
};
