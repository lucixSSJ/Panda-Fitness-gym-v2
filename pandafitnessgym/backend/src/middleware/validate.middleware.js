import { AppError } from '../utils/AppError.js';

/**
 * Valida req.body, req.params y/o req.query usando un esquema Zod.
 * Ejemplo: validateRequest({ body: loginSchema })
 */
export function validateRequest(schemas = {}) {
    return (req, res, next) => {
        try {
            if (schemas.params) {
                const parsed = schemas.params.safeParse(req.params);
                if (!parsed.success) {
                    return next(buildValidationError(parsed.error));
                }
                req.params = parsed.data;
            }

            if (schemas.query) {
                const parsed = schemas.query.safeParse(req.query);
                if (!parsed.success) {
                    return next(buildValidationError(parsed.error));
                }
                req.validatedQuery = parsed.data;
            }

            if (schemas.body) {
                const parsed = schemas.body.safeParse(req.body);
                if (!parsed.success) {
                    return next(buildValidationError(parsed.error));
                }
                req.body = parsed.data;
            }

            return next();
        } catch (error) {
            return next(error);
        }
    };
}

function buildValidationError(zodError) {
    const details = zodError.issues.map((issue) => ({
        field: issue.path.join('.') || 'root',
        message: issue.message
    }));
    const firstMessage = details[0]?.message || 'Datos de entrada inválidos.';
    return new AppError(firstMessage, 400, 'VALIDATION_ERROR', details);
}
