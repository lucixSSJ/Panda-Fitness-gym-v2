import { useCallback, useEffect, useMemo, useState } from 'react';
import { clasesService } from '../services/clases.service';
import { getApiErrorMessage } from '../../../services/api';

const EMPTY_FORM = {
    nombre: '',
    entrenador_id: '',
    instructor: '',
    dia_semana: 'Lunes a Viernes',
    hora_inicio: '18:00',
    hora_fin: '19:00',
    sala: 'Sala Funcional',
    cupo_maximo: 20,
    nivel: 'Todos los niveles',
    categoria: 'funcional',
    activo: true
};

export function useAdminClases({ triggerToast }) {
    const [clases, setClases] = useState([]);
    const [entrenadores, setEntrenadores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [filtroEstado, setFiltroEstado] = useState('activas'); // 'activas' | 'inactivas' | 'todas'
    const [filtroCategoria, setFiltroCategoria] = useState('todas');
    const [busqueda, setBusqueda] = useState('');

    const [modalOpen, setModalOpen] = useState(false);
    const [editingClaseId, setEditingClaseId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [guardando, setGuardando] = useState(false);
    const [togglingId, setTogglingId] = useState(null);

    const cargar = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await clasesService.getAdminCatalogo();
            setClases(Array.isArray(data?.clases) ? data.clases : []);
            setEntrenadores(Array.isArray(data?.entrenadores) ? data.entrenadores : []);
        } catch (err) {
            setError(getApiErrorMessage(err, 'No se pudo cargar el catálogo de clases grupales.'));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        cargar();
    }, [cargar]);

    const openNewModal = () => {
        setEditingClaseId(null);
        setForm({
            ...EMPTY_FORM,
            entrenador_id: entrenadores[0] ? String(entrenadores[0].id) : ''
        });
        setModalOpen(true);
    };

    const openEditModal = (clase) => {
        setEditingClaseId(clase.id);
        setForm({
            nombre: clase.nombre || '',
            entrenador_id: clase.entrenadorId ? String(clase.entrenadorId) : '',
            instructor: clase.instructor || '',
            dia_semana: clase.diaSemana || 'Lunes a Viernes',
            hora_inicio: clase.horaInicio || '18:00',
            hora_fin: clase.horaFin || '19:00',
            sala: clase.sala || 'Sala Funcional',
            cupo_maximo: clase.cupoMaximo || 20,
            nivel: clase.nivel || 'Todos los niveles',
            categoria: clase.categoria || 'funcional',
            activo: Boolean(clase.activo)
        });
        setModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setGuardando(true);
        try {
            const payload = {
                ...form,
                entrenador_id: form.entrenador_id ? Number(form.entrenador_id) : null,
                cupo_maximo: Number(form.cupo_maximo)
            };

            const res = editingClaseId
                ? await clasesService.updateClaseAdmin(editingClaseId, payload)
                : await clasesService.createClaseAdmin(payload);

            triggerToast?.(
                editingClaseId ? 'Clase Actualizada' : 'Clase Creada',
                res?.mensaje || 'Los cambios se guardaron correctamente.'
            );
            setModalOpen(false);
            await cargar();
        } catch (err) {
            triggerToast?.(
                'Error al Guardar Clase',
                getApiErrorMessage(err, 'Revisa los datos ingresados e intenta nuevamente.'),
                'error'
            );
        } finally {
            setGuardando(false);
        }
    };

    const handleToggleActivo = async (clase) => {
        const nextActivo = !clase.activo;
        setTogglingId(clase.id);
        try {
            const res = await clasesService.toggleClaseEstadoAdmin(clase.id, nextActivo);
            setClases((prev) =>
                prev.map((c) => (c.id === clase.id ? { ...c, activo: nextActivo } : c))
            );
            triggerToast?.(
                nextActivo ? 'Clase Activada' : 'Clase Desactivada',
                res?.mensaje || `Estado de "${clase.nombre}" actualizado.`
            );
        } catch (err) {
            triggerToast?.(
                'Error',
                getApiErrorMessage(err, 'No se pudo cambiar el estado de la clase.'),
                'error'
            );
        } finally {
            setTogglingId(null);
        }
    };

    const clasesFiltradas = useMemo(() => {
        const q = busqueda.trim().toLowerCase();
        return clases.filter((c) => {
            if (filtroEstado === 'activas' && !c.activo) return false;
            if (filtroEstado === 'inactivas' && c.activo) return false;
            if (filtroCategoria !== 'todas' && c.categoria !== filtroCategoria) return false;
            if (!q) return true;
            return (
                String(c.nombre || '').toLowerCase().includes(q) ||
                String(c.instructor || '').toLowerCase().includes(q) ||
                String(c.sala || '').toLowerCase().includes(q) ||
                String(c.diaSemana || '').toLowerCase().includes(q)
            );
        });
    }, [clases, filtroEstado, filtroCategoria, busqueda]);

    return {
        clases,
        clasesFiltradas,
        entrenadores,
        loading,
        error,
        filtroEstado,
        setFiltroEstado,
        filtroCategoria,
        setFiltroCategoria,
        busqueda,
        setBusqueda,
        modalOpen,
        setModalOpen,
        editingClaseId,
        form,
        setForm,
        guardando,
        togglingId,
        cargar,
        openNewModal,
        openEditModal,
        handleSubmit,
        handleToggleActivo
    };
}
