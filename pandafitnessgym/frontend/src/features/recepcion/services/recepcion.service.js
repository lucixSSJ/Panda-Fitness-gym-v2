import api from '../../../services/api';

export const recepcionService = {
    async getSocios() {
        const res = await api.get('/recepcion/socios');
        return Array.isArray(res.data?.socios) ? res.data.socios : [];
    },

    async getResumen() {
        const res = await api.get('/recepcion/resumen');
        return res.data;
    },

    async consultarDni(dni) {
        const res = await api.get(`/recepcion/dni/${dni}`);
        return res.data;
    },

    async createSocio(payload) {
        const res = await api.post('/recepcion/socios', payload);
        return res.data;
    },

    async getCatalogoPos() {
        const res = await api.get('/recepcion/catalogo');
        return res.data;
    },

    async cobrarPos(payload) {
        const res = await api.post('/recepcion/pos/cobrar', payload);
        return res.data;
    },

    async cobrarMembresia(payload) {
        const res = await api.post('/recepcion/membresias/cobrar', payload);
        return res.data;
    },

    async registrarIngreso(payload) {
        const res = await api.post('/recepcion/asistencias', payload);
        return res.data;
    },

    async registrarSalida(asistenciaId) {
        const res = await api.patch(`/recepcion/asistencias/${asistenciaId}/salida`);
        return res.data;
    }
};
