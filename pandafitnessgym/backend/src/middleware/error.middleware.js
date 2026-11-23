import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export function notFoundHandler(req, res, next) {
    next(new AppError(`Ruta no encontrada: ${req.method} ${req.originalUrl}`, 404, 'ROUTE_NOT_FOUND'));
}

export function errorHandler(err, req, res, _next) {
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            success: false,
            error: {
                code: err.errorCode,
                message: err.message,
                ...(err.details ? { details: err.details } : {})
            }
        });
    }

    // Errores comunes de MySQL (ej. clave duplicada)
    if (err?.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
            success: false,
            error: {
                code: 'DUPLICATE_ENTRY',
                message: 'Ya existe un registro con los datos proporcionados.'
            }
        });
    }

    if (err?.type === 'entity.parse.failed') {
        return res.status(400).json({
            success: false,
            error: {
                code: 'INVALID_JSON',
                message: 'El cuerpo de la petición no es un JSON válido.'
            }
        });
    }

    console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err?.message || err);
    if (env.NODE_ENV !== 'production' && err?.stack) {
        console.error(err.stack);
    }

    return res.status(500).json({
        success: false,
        error: {
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Ocurrió un error interno en el servidor.'
        }
    });
}
