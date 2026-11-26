import api from '../../../services/api';

export function getTodayIso() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

export function buildUpcomingDates(days = 7) {
    const list = [];
    const now = new Date();
    for (let i = 0; i < days; i += 1) {
        const d = new Date(now);
        d.setDate(now.getDate() + i);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const iso = `${y}-${m}-${day}`;
        const label =
            i === 0
                ? 'Hoy'
                : i === 1
                  ? 'Mañana'
                  : d.toLocaleDateString('es-PE', { weekday: 'short' }).replace('.', '');
        list.push({
            iso,
            label,
            dayNumber: d.getDate(),
            monthShort: d.toLocaleDateString('es-PE', { month: 'short' }).replace('.', ''),
            fullLabel: d.toLocaleDateString('es-PE', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            })
        });
    }
    return list;
}

export const clasesService = {
    // Admin
    async getAdminCatalogo() {
        const res = await api.get('/admin/clases');
        return res.data;
    },
    async createClaseAdmin(payload) {
        const res = await api.post('/admin/clases', payload);
        return res.data;
    },
    async updateClaseAdmin(id, payload) {
        const res = await api.put(`/admin/clases/${id}`, payload);
        return res.data;
    },
    async toggleClaseEstadoAdmin(id, activo) {
        const res = await api.patch(`/admin/clases/${id}/estado`, { activo });
        return res.data;
    },

    // Recepción
    async getRecepcionCatalogo() {
        const res = await api.get('/recepcion/clases/catalogo');
        return res.data;
    },
    async createClaseRecepcion(payload) {
        const res = await api.post('/recepcion/clases', payload);
        return res.data;
    },
    async updateClaseRecepcion(id, payload) {
        const res = await api.put(`/recepcion/clases/${id}`, payload);
        return res.data;
    },
    async toggleClaseEstadoRecepcion(id, activo) {
        const res = await api.patch(`/recepcion/clases/${id}/estado`, { activo });
        return res.data;
    },
    async getAgendaRecepcion(fecha) {
        const res = await api.get('/recepcion/clases', { params: { fecha } });
        return res.data;
    },
    async getInscritosRecepcion(claseId, fecha) {
        const res = await api.get(`/recepcion/clases/${claseId}/inscritos`, { params: { fecha } });
        return res.data;
    },
    async inscribirSocioRecepcion(claseId, payload) {
        const res = await api.post(`/recepcion/clases/${claseId}/inscribir`, payload);
        return res.data;
    },
    async cancelarReservaRecepcion(reservaId) {
        const res = await api.patch(`/recepcion/reservas/${reservaId}/cancelar`);
        return res.data;
    },

    // Entrenador
    async getAgendaEntrenador(fecha) {
        const res = await api.get('/entrenador/clases', { params: { fecha } });
        return res.data;
    },
    async getListaAsistenciaEntrenador(claseId, fecha) {
        const res = await api.get(`/entrenador/clases/${claseId}/lista`, { params: { fecha } });
        return res.data;
    },
    async guardarAsistenciaEntrenador(claseId, payload) {
        const res = await api.put(`/entrenador/clases/${claseId}/asistencia`, payload);
        return res.data;
    }
};
