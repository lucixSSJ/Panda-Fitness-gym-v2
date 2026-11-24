import multer from 'multer';
import { AppError } from '../utils/AppError.js';

export const MAX_IMAGE_SIZE_BYTES = 3 * 1024 * 1024; // 3 MB
export const ALLOWED_IMAGE_MIME_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif'
]);

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: MAX_IMAGE_SIZE_BYTES,
        files: 1
    },
    fileFilter: (_req, file, cb) => {
        if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
            return cb(
                new AppError(
                    'Formato de imagen no permitido. Usa JPG, PNG, WEBP o AVIF.',
                    400,
                    'INVALID_IMAGE_TYPE'
                )
            );
        }
        return cb(null, true);
    }
});

/**
 * Middleware de subida opcional de imagen para productos (campo "imagen").
 * Si el request es JSON normal (ej. toggle de estado), deja pasar sin interferir.
 */
export function uploadProductImage(req, res, next) {
    const contentType = req.headers['content-type'] || '';
    if (!contentType.includes('multipart/form-data')) {
        return next();
    }

    upload.single('imagen')(req, res, (err) => {
        if (!err) return next();

        if (err instanceof AppError) {
            return next(err);
        }

        if (err instanceof multer.MulterError) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return next(
                    new AppError(
                        'La imagen excede el tamaño máximo permitido de 3 MB.',
                        400,
                        'IMAGE_TOO_LARGE'
                    )
                );
            }
            return next(new AppError('Error al procesar el archivo adjunto.', 400, 'UPLOAD_ERROR'));
        }

        return next(err);
    });
}
