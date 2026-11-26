import { useCallback, useEffect, useMemo, useState } from 'react';
import { clasesService } from '../services/clases.service';
import { getApiErrorMessage } from '../../../services/api';

const WEEKDAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

function getTodayWeekdayName() {
    return WEEKDAY_NAMES[new Date().getDay()] || 'Lunes';
}

function buildDefaultForm(defaultEntrenadorId = '') {
    return {
        nombre: '',
        entrenador_id: defaultEntrenadorId,
        dia_semana: getTodayWeekdayName(),
        hora_inicio: '18:00',
        hora_fin: '19:30',
        sala: 'Sala Funcional',
        cupo_maximo: 20,
        nivel: 'Todos los niveles',
        categoria: 'funcional',
        activo: true
    };
}

export function useAdminClases({ mode = 'admin', triggerToast, onChanged } = {}) {
    const isRecepcion = mode === 'recepcion';
    const [clases, setClases] = useState([]);
    const [entrenadores, setEntrenadores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [filtroEstado, setFiltroEstado] = useState('activas'); // 'activas' | 'inactivas' | 'todas'
    const [filtroCategoria, setFiltroCategoria] = useState('todas');
    const [busqueda, setBusqueda] = useState('');

    const [modalOpen, setModalOpen] = useState(false);
    const [editingClaseId, setEditingClaseId] = useState(null);
    const [form, setForm] = useState(() => buildDefaultForm());
    const [guardando, setGuardando] = useState(false);
    const [togglingId, setTogglingId] = useState(null);

    const cargar = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = isRecepcion
                ? await clasesService.getRecepcionCatalogo()
                : await clasesService.getAdminCatalogo();
            setClases(Array.isArray(data?.clases) ? data.clases : []);
            setEntrenadores(Array.isArray(data?.entrenadores) ? data.entrenadores : []);
        } catch (err) {
            setError(getApiErrorMessage(err, 'No se pudo cargar el catálogo de clases grupales.'));
        } finally {
            setLoading(false);
        }
    }, [isRecepcion]);

    useEffect(() => {
        cargar();
    }, [cargar]);

    const openNewModal = () => {
        setEditingClaseId(null);
        setForm(buildDefaultForm(entrenadores[0] ? String(entrenadores[0].id) : ''));
        setModalOpen(true);
    };

    const openEditModal = (clase) => {
        setEditingClaseId(clase.id);
        setForm({
            nombre: clase.nombre || '',
            entrenador_id: clase.entrenadorId ? String(clase.entrenadorId) : '',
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
        if (!form.entrenador_id) {
            triggerToast?.(
                'Entrenador Requerido',
                'Debes asignar un entrenador activo registrado en la base de datos.',
                'error'
            );
            return;
        }

        setGuardando(true);
        try {
            const payload = {
                nombre: form.nombre,
                entrenador_id: Number(form.entrenador_id),
                dia_semana: form.dia_semana,
                hora_inicio: form.hora_inicio,
                hora_fin: form.hora_fin,
                sala: form.sala,
                cupo_maximo: Number(form.cupo_maximo),
                nivel: form.nivel,
                categoria: form.categoria,
                activo: Boolean(form.activo)
            };

            let res;
            if (isRecepcion) {
                res = editingClaseId
                    ? await clasesService.updateClaseRecepcion(editingClaseId, payload)
                    : await clasesService.createClaseRecepcion(payload);
            } else {
                res = editingClaseId
                    ? await clasesService.updateClaseAdmin(editingClaseId, payload)
                    : await clasesService.createClaseAdmin(payload);
            }

            triggerToast?.(
                editingClaseId ? 'Clase Actualizada' : 'Clase Creada',
                res?.mensaje || 'Los cambios se guardaron correctamente.'
            );
            setModalOpen(false);
            await cargar();
            onChanged?.();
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
            const res = isRecepcion
                ? await clasesService.toggleClaseEstadoRecepcion(clase.id, nextActivo)
                : await clasesService.toggleClaseEstadoAdmin(clase.id, nextActivo);
            setClases((prev) =>
                prev.map((c) => (c.id === clase.id ? { ...c, activo: nextActivo } : c))
            );
            triggerToast?.(
                nextActivo ? 'Clase Activada' : 'Clase Desactivada',
                res?.mensaje || `Estado de "${clase.nombre}" actualizado.`
            );
            onChanged?.();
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
                String(c.entrenadorNombre || c.instructor || '').toLowerCase().includes(q) ||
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
