import api from '../../../services/api';

export const ventasService = {
    async getHistorialRecepcion({ rango = 'hoy', metodoPago = 'todos' } = {}) {
        const res = await api.get('/recepcion/ventas', {
            params: { rango, metodoPago }
        });
        return res.data;
    },

    async getHistorialAdmin({ desde, hasta, metodoPago = 'todos', vendedorId = 'todos' } = {}) {
        const params = { metodoPago };
        if (desde) params.desde = desde;
        if (hasta) params.hasta = hasta;
        if (vendedorId && vendedorId !== 'todos') params.vendedorId = vendedorId;

        const res = await api.get('/admin/ventas', { params });
        return res.data;
    }
};
