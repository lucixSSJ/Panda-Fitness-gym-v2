import { verifyJwt } from '../utils/jwt.js';

export const ROLES = {
    ADMINISTRADOR: 'administrador',
    ENTRENADOR: 'entrenador',
    RECEPCIONISTA: 'recepcionista',
    SOCIO: 'socio'
};

export const ROLE_IDS = {
    1: ROLES.ADMINISTRADOR,
    2: ROLES.ENTRENADOR,
    3: ROLES.RECEPCIONISTA,
    4: ROLES.SOCIO
};

export const ROLE_ROUTES = {
    [ROLES.ADMINISTRADOR]: '/admin',
    [ROLES.ENTRENADOR]: '/entrenador',
    [ROLES.RECEPCIONISTA]: '/recepcion',
    [ROLES.SOCIO]: '/socio'
};

export const ROLE_PERMISSIONS = {
    [ROLES.ADMINISTRADOR]: [
        'dashboard:read',
        'planes:read',
        'planes:write',
        'personal:read',
        'personal:write',
        'inventario:read',
        'inventario:write',
        'caja:read',
        'caja:audit',
        'ajustes:read',
        'ajustes:write',
        'socios:read',
        'socios:write',
        'asistencias:read',
        'asistencias:write'
    ],
    [ROLES.RECEPCIONISTA]: [
        'caja:open',
        'caja:close',
        'ventas:pos',
        'socios:read',
        'socios:write',
        'membresias:assign',
        'pagos:create',
        'asistencias:read',
        'asistencias:write',
        'inventario:read'
    ],
    [ROLES.ENTRENADOR]: [
        'asistencias:read',
        'aforo:read',
        'socios:read',
        'rutinas:read',
        'rutinas:write'
    ],
    [ROLES.SOCIO]: [
        'perfil:read',
        'membresia:read',
        'rutinas:read',
        'asistencias:own'
    ]
};

export const verifyToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                ok: false,
                mensaje: 'No autorizado. Token no proporcionado.'
            });
        }

        const token = authHeader.split(' ')[1];
        const decoded = verifyJwt(token);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            ok: false,
            mensaje: 'Sesión inválida o expirada. Por favor, inicia sesión nuevamente.',
            error: error.message
        });
    }
};

export const authorizeRoles = (...allowedRoles) => {
    const normalizedAllowed = allowedRoles.map((r) => String(r).toLowerCase());

    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                ok: false,
                mensaje: 'Usuario no autenticado.'
            });
        }

        const userRole = String(req.user.rol || ROLE_IDS[req.user.rol_id] || '').toLowerCase();

        if (!normalizedAllowed.includes(userRole)) {
            return res.status(403).json({
                ok: false,
                mensaje: `Acceso denegado. Se requiere rol: ${allowedRoles.join(' o ')}.`
            });
        }

        next();
    };
};

export const authorizeRoleIds = (...allowedRoleIds) => {
    const numericIds = allowedRoleIds.map((id) => Number(id));

    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                ok: false,
                mensaje: 'Usuario no autenticado.'
            });
        }

        const userRolId = Number(req.user.rol_id);

        if (!numericIds.includes(userRolId)) {
            return res.status(403).json({
                ok: false,
                mensaje: `Acceso denegado. Esta interfaz es exclusiva para usuarios con rol_id ${numericIds.join(' o ')}.`
            });
        }

        next();
    };
};

export const authorizePermissions = (...requiredPermissions) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                ok: false,
                mensaje: 'Usuario no autenticado.'
            });
        }

        const userRole = String(req.user.rol || ROLE_IDS[req.user.rol_id] || '').toLowerCase();
        const userPermissions = ROLE_PERMISSIONS[userRole] || [];

        const hasAllPermissions = requiredPermissions.every((perm) =>
            userPermissions.includes(perm)
        );

        if (!hasAllPermissions) {
            return res.status(403).json({
                ok: false,
                mensaje: 'No tienes los permisos necesarios para realizar esta acción.'
            });
        }

        next();
    };
};

