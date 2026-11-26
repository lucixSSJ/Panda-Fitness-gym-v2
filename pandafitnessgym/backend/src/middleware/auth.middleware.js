import { verifyJwt } from '../utils/jwt.js';
import { AppError } from '../utils/AppError.js';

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
        'asistencias:write',
        'clases:read',
        'clases:write'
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
        'inventario:read',
        'clases:read',
        'clases:write',
        'reservas:write'
    ],
    [ROLES.ENTRENADOR]: [
        'asistencias:read',
        'asistencias:write',
        'aforo:read',
        'socios:read',
        'rutinas:read',
        'rutinas:write',
        'clases:read'
    ],
    [ROLES.SOCIO]: [
        'perfil:read',
        'membresia:read',
        'rutinas:read',
        'asistencias:own',
        'clases:read',
        'reservas:write',
        'pagos:read'
    ]
};

export const verifyToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return next(new AppError('No autorizado. Token no proporcionado.', 401, 'AUTH_MISSING_TOKEN'));
        }

        const token = authHeader.split(' ')[1];
        req.user = verifyJwt(token);
        return next();
    } catch (error) {
        return next(error);
    }
};

export const authorizeRoles = (...allowedRoles) => {
    const normalizedAllowed = allowedRoles.map((r) => String(r).toLowerCase());

    return (req, res, next) => {
        if (!req.user) {
            return next(new AppError('Usuario no autenticado.', 401, 'AUTH_REQUIRED'));
        }

        const userRole = String(req.user.rol || ROLE_IDS[req.user.rol_id] || '').toLowerCase();

        if (!normalizedAllowed.includes(userRole)) {
            return next(
                new AppError(
                    `Acceso denegado. Se requiere rol: ${allowedRoles.join(' o ')}.`,
                    403,
                    'FORBIDDEN_ROLE'
                )
            );
        }

        return next();
    };
};

export const authorizeRoleIds = (...allowedRoleIds) => {
    const numericIds = allowedRoleIds.map((id) => Number(id));

    return (req, res, next) => {
        if (!req.user) {
            return next(new AppError('Usuario no autenticado.', 401, 'AUTH_REQUIRED'));
        }

        const userRolId = Number(req.user.rol_id);

        if (!numericIds.includes(userRolId)) {
            return next(
                new AppError(
                    `Acceso denegado. Esta interfaz es exclusiva para usuarios con rol_id ${numericIds.join(' o ')}.`,
                    403,
                    'FORBIDDEN_ROLE_ID'
                )
            );
        }

        return next();
    };
};

export const authorizePermissions = (...requiredPermissions) => {
    return (req, res, next) => {
        if (!req.user) {
            return next(new AppError('Usuario no autenticado.', 401, 'AUTH_REQUIRED'));
        }

        const userRole = String(req.user.rol || ROLE_IDS[req.user.rol_id] || '').toLowerCase();
        const userPermissions = ROLE_PERMISSIONS[userRole] || [];

        const hasAllPermissions = requiredPermissions.every((perm) =>
            userPermissions.includes(perm)
        );

        if (!hasAllPermissions) {
            return next(
                new AppError(
                    'No tienes los permisos necesarios para realizar esta acción.',
                    403,
                    'FORBIDDEN_PERMISSION'
                )
            );
        }

        return next();
    };
};
