import api from '../../../services/api';
import { compressProductImage } from '../utils/compressImage';

function buildProductFormData(payload, imagenFile = null, eliminarImagen = false) {
    const formData = new FormData();
    formData.append('categoria_id', String(payload.categoria_id));
    formData.append('nombre', payload.nombre);
    formData.append('precio_venta', String(payload.precio_venta));
    formData.append('stock_actual', String(payload.stock_actual));
    formData.append('activo', payload.activo ? '1' : '0');

    if (imagenFile) {
        formData.append('imagen', imagenFile);
    } else if (eliminarImagen) {
        formData.append('eliminar_imagen', 'true');
    }

    return formData;
}

export const inventarioService = {
    async getProductos() {
        const res = await api.get('/admin/inventario');
        return res.data?.productos || [];
    },

    async createProducto(payload, imagenFile = null) {
        const optimizedFile = imagenFile ? await compressProductImage(imagenFile) : null;
        const body = optimizedFile ? buildProductFormData(payload, optimizedFile) : payload;
        const res = await api.post('/admin/productos', body);
        return res.data;
    },

    async updateProducto(id, payload, { imagenFile = null, eliminarImagen = false } = {}) {
        const optimizedFile = imagenFile ? await compressProductImage(imagenFile) : null;
        const body =
            optimizedFile || eliminarImagen
                ? buildProductFormData(payload, optimizedFile, eliminarImagen)
                : payload;
        const res = await api.put(`/admin/productos/${id}`, body);
        return res.data;
    },

    async toggleProductoActivo(id, activo) {
        const res = await api.put(`/admin/productos/${id}`, { activo });
        return res.data;
    },

    async deleteProducto(id) {
        const res = await api.delete(`/admin/productos/${id}`);
        return res.data;
    },

    async getCategorias() {
        const res = await api.get('/admin/categorias');
        return res.data?.categorias || [];
    },

    async createCategoria(nombre) {
        const res = await api.post('/admin/categorias', { nombre });
        return res.data;
    },

    async updateCategoria(id, nombre) {
        const res = await api.put(`/admin/categorias/${id}`, { nombre });
        return res.data;
    },

    async deleteCategoria(id) {
        const res = await api.delete(`/admin/categorias/${id}`);
        return res.data;
    }
};
