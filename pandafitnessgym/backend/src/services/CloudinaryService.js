import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

let configured = false;

function ensureConfigured() {
    if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
        throw new AppError(
            'Cloudinary no está configurado en el servidor. Define CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY y CLOUDINARY_API_SECRET en backend/.env.',
            503,
            'CLOUDINARY_UNCONFIGURED'
        );
    }

    if (!configured) {
        cloudinary.config({
            cloud_name: env.CLOUDINARY_CLOUD_NAME,
            api_key: env.CLOUDINARY_API_KEY,
            api_secret: env.CLOUDINARY_API_SECRET,
            secure: true
        });
        configured = true;
    }
}

export const cloudinaryService = {
    isConfigured() {
        return Boolean(
            env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
        );
    },

    async uploadProductImage(buffer, options = {}) {
        ensureConfigured();

        if (!buffer || !Buffer.isBuffer(buffer)) {
            throw new AppError('Archivo de imagen inválido.', 400, 'INVALID_IMAGE_BUFFER');
        }

        const folder = options.folder || 'pandafitness/productos';

        return new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    folder,
                    resource_type: 'image'
                },
                (error, result) => {
                    if (error || !result) {
                        return reject(
                            new AppError(
                                'No se pudo subir la imagen a Cloudinary. Intenta nuevamente.',
                                502,
                                'CLOUDINARY_UPLOAD_FAILED'
                            )
                        );
                    }

                    // Aplica optimización (f_auto, q_auto, límite 900px) en entrega CDN sin frenar la subida
                    const optimizedUrl = cloudinary.url(result.public_id, {
                        secure: true,
                        version: result.version,
                        transformation: [
                            { width: 900, height: 900, crop: 'limit' },
                            { quality: 'auto', fetch_format: 'auto' }
                        ]
                    });

                    return resolve({
                        url: optimizedUrl || result.secure_url,
                        publicId: result.public_id
                    });
                }
            );

            uploadStream.end(buffer);
        });
    },

    async deleteImage(publicId) {
        if (!publicId || !this.isConfigured()) return false;

        try {
            ensureConfigured();
            await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
            return true;
        } catch (error) {
            console.error(`⚠️ No se pudo eliminar la imagen "${publicId}" en Cloudinary:`, error.message);
            return false;
        }
    }
};

export default cloudinaryService;
