import { productoRepository } from '../repositories/producto.repository.js';
import { cloudinaryService } from './CloudinaryService.js';
import { AppError } from '../utils/AppError.js';

export function createProductoService({
    repository = productoRepository,
    mediaService = cloudinaryService
} = {}) {
    return {
        async list() {
            const productos = await repository.findAllWithCategory();
            return { productos };
        },

        async create(data, file = null) {
            let uploaded = null;
            if (file?.buffer) {
                uploaded = await mediaService.uploadProductImage(file.buffer);
            }

            try {
                const id = await repository.create({
                    categoria_id: data.categoria_id,
                    nombre: data.nombre,
                    imagen_url: uploaded?.url || null,
                    imagen_public_id: uploaded?.publicId || null,
                    precio_venta: data.precio_venta,
                    stock_actual: data.stock_actual,
                    activo: data.activo
                });

                const producto = await repository.findById(id);

                return {
                    mensaje: 'Producto creado exitosamente',
                    id,
                    producto
                };
            } catch (error) {
                // Evita dejar imágenes huérfanas en Cloudinary si falla el INSERT en MySQL
                if (uploaded?.publicId) {
                    await mediaService.deleteImage(uploaded.publicId);
                }
                throw error;
            }
        },

        async update(id, data, file = null) {
            const existing = await repository.findById(id);
            if (!existing) {
                throw new AppError('Producto no encontrado.', 404, 'PRODUCT_NOT_FOUND');
            }

            let nextImageUrl = existing.imagen_url || null;
            let nextPublicId = existing.imagen_public_id || null;
            let uploaded = null;
            let publicIdToDeleteAfterUpdate = null;

            if (file?.buffer) {
                uploaded = await mediaService.uploadProductImage(file.buffer);
                nextImageUrl = uploaded.url;
                nextPublicId = uploaded.publicId;
                if (existing.imagen_public_id) {
                    publicIdToDeleteAfterUpdate = existing.imagen_public_id;
                }
            } else if (data.eliminar_imagen) {
                nextImageUrl = null;
                nextPublicId = null;
                if (existing.imagen_public_id) {
                    publicIdToDeleteAfterUpdate = existing.imagen_public_id;
                }
            }

            const payload = {
                categoria_id: data.categoria_id !== undefined ? data.categoria_id : existing.categoria_id,
                nombre: data.nombre !== undefined ? data.nombre : existing.nombre,
                imagen_url: nextImageUrl,
                imagen_public_id: nextPublicId,
                precio_venta:
                    data.precio_venta !== undefined ? data.precio_venta : Number(existing.precio_venta),
                stock_actual:
                    data.stock_actual !== undefined ? data.stock_actual : existing.stock_actual,
                activo: data.activo !== undefined ? data.activo : existing.activo
            };

            try {
                await repository.update(id, payload);
            } catch (error) {
                if (uploaded?.publicId) {
                    await mediaService.deleteImage(uploaded.publicId);
                }
                throw error;
            }

            if (publicIdToDeleteAfterUpdate) {
                // Limpieza en segundo plano para no retrasar la respuesta al usuario
                Promise.resolve(mediaService.deleteImage(publicIdToDeleteAfterUpdate)).catch((err) => {
                    console.error('Error al limpiar imagen anterior en Cloudinary:', err?.message || err);
                });
            }

            const producto = await repository.findById(id);

            return {
                mensaje: 'Producto actualizado exitosamente',
                producto
            };
        },

        async remove(id) {
            const existing = await repository.findById(id);
            if (!existing) {
                throw new AppError('Producto no encontrado.', 404, 'PRODUCT_NOT_FOUND');
            }

            const salesCount = await repository.countSalesDetails(id);
            if (salesCount > 0) {
                await repository.deactivate(id);
                return {
                    mensaje:
                        'El producto tiene ventas registradas, por lo que fue desactivado del catálogo.'
                };
            }

            await repository.remove(id);
            if (existing.imagen_public_id) {
                Promise.resolve(mediaService.deleteImage(existing.imagen_public_id)).catch((err) => {
                    console.error('Error al limpiar imagen de producto eliminado:', err?.message || err);
                });
            }

            return { mensaje: 'Producto eliminado exitosamente' };
        }
    };
}

export const productoService = createProductoService();
