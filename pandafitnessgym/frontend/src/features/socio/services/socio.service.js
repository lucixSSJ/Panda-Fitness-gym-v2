import api from '../../../services/api';

export const socioService = {
    async getResumen() {
        const res = await api.get('/socio/resumen');
        return res.data;
    },

    async getRutina() {
        const res = await api.get('/socio/rutina');
        return res.data;
    },

    async getClases(fecha) {
        const res = await api.get('/socio/clases', {
            params: fecha ? { fecha } : undefined
        });
        return res.data;
    },

    async reservarClase({ clase_id, fecha_clase }) {
        const res = await api.post('/socio/reservas', { clase_id, fecha_clase });
        return res.data;
    },

    async cancelarReserva(reservaId) {
        const res = await api.delete(`/socio/reservas/${reservaId}`);
        return res.data;
    },

    async getProgreso() {
        const res = await api.get('/socio/progreso');
        return res.data;
    },

    async getFinanzas() {
        const res = await api.get('/socio/finanzas');
        return res.data;
    }
};
