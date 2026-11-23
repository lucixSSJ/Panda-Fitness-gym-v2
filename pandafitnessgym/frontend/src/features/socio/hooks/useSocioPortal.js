import { useCallback, useEffect, useMemo, useState } from 'react';
import { getApiErrorMessage } from '../../../services/api';
import { socioService } from '../services/socio.service';

function getTodayIso() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

export function buildUpcomingDates(days = 5) {
    const list = [];
    const today = new Date();
    const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

    for (let i = 0; i < days; i++) {
        const dt = new Date(today);
        dt.setDate(today.getDate() + i);
        const y = dt.getFullYear();
        const m = String(dt.getMonth() + 1).padStart(2, '0');
        const d = String(dt.getDate()).padStart(2, '0');
        list.push({
            iso: `${y}-${m}-${d}`,
            label: i === 0 ? 'Hoy' : dayNames[dt.getDay()],
            dayNumber: dt.getDate()
        });
    }
    return list;
}

export function useSocioPortal({ triggerToast }) {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [resumen, setResumen] = useState(null);
    const [rutinaData, setRutinaData] = useState({ rutina: null, notaEntrenador: '' });
    const [progreso, setProgreso] = useState(null);
    const [finanzas, setFinanzas] = useState(null);

    const [fechaClases, setFechaClases] = useState(() => getTodayIso());
    const [clases, setClases] = useState([]);
    const [cargandoClases, setCargandoClases] = useState(false);
    const [procesandoClaseId, setProcesandoClaseId] = useState(null);

    // Checklist local de series completadas en la sesión de hoy
    const [completedSets, setCompletedSets] = useState({});

    const cargarClases = useCallback(
        async (fecha = fechaClases) => {
            setCargandoClases(true);
            try {
                const data = await socioService.getClases(fecha);
                setClases(Array.isArray(data?.clases) ? data.clases : []);
            } catch (err) {
                triggerToast?.(
                    'Error en Clases',
                    getApiErrorMessage(err, 'No se pudo cargar el horario de clases.'),
                    'error'
                );
            } finally {
                setCargandoClases(false);
            }
        },
        [fechaClases, triggerToast]
    );

    const cargarTodo = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const [resResumen, resRutina, resClases, resProgreso, resFinanzas] = await Promise.all([
                socioService.getResumen(),
                socioService.getRutina(),
                socioService.getClases(fechaClases),
                socioService.getProgreso(),
                socioService.getFinanzas()
            ]);

            setResumen(resResumen);
            setRutinaData({
                rutina: resRutina?.rutina || null,
                notaEntrenador: resRutina?.notaEntrenador || ''
            });
            setClases(Array.isArray(resClases?.clases) ? resClases.clases : []);
            setProgreso(resProgreso);
            setFinanzas(resFinanzas);
        } catch (err) {
            const msg = getApiErrorMessage(err, 'No se pudo cargar tu información de socio.');
            setError(msg);
            triggerToast?.('Error de conexión', msg, 'error');
        } finally {
            setLoading(false);
        }
    }, [fechaClases, triggerToast]);

    useEffect(() => {
        cargarTodo();
    }, [cargarTodo]);

    const cambiarFechaClases = useCallback(
        async (nuevaFecha) => {
            setFechaClases(nuevaFecha);
            await cargarClases(nuevaFecha);
        },
        [cargarClases]
    );

    const reservarClase = useCallback(
        async (claseId) => {
            setProcesandoClaseId(claseId);
            try {
                const data = await socioService.reservarClase({
                    clase_id: claseId,
                    fecha_clase: fechaClases
                });
                triggerToast?.('¡Reserva Confirmada!', data?.mensaje || 'Cupo reservado con éxito.');
                const [clasesActualizadas, resumenActualizado] = await Promise.all([
                    socioService.getClases(fechaClases),
                    socioService.getResumen()
                ]);
                setClases(Array.isArray(clasesActualizadas?.clases) ? clasesActualizadas.clases : []);
                setResumen(resumenActualizado);
            } catch (err) {
                triggerToast?.(
                    'No se pudo reservar',
                    getApiErrorMessage(err, 'Ocurrió un error al reservar la clase.'),
                    'error'
                );
            } finally {
                setProcesandoClaseId(null);
            }
        },
        [fechaClases, triggerToast]
    );

    const cancelarReserva = useCallback(
        async (claseId, reservaId) => {
            setProcesandoClaseId(claseId);
            try {
                const data = await socioService.cancelarReserva(reservaId);
                triggerToast?.('Reserva Cancelada', data?.mensaje || 'Tu reserva fue cancelada.');
                const [clasesActualizadas, resumenActualizado] = await Promise.all([
                    socioService.getClases(fechaClases),
                    socioService.getResumen()
                ]);
                setClases(Array.isArray(clasesActualizadas?.clases) ? clasesActualizadas.clases : []);
                setResumen(resumenActualizado);
            } catch (err) {
                triggerToast?.(
                    'Error al cancelar',
                    getApiErrorMessage(err, 'No se pudo cancelar tu reserva.'),
                    'error'
                );
            } finally {
                setProcesandoClaseId(null);
            }
        },
        [fechaClases, triggerToast]
    );

    const toggleSetCompleted = useCallback((exerciseId, setIndex) => {
        const key = `${exerciseId}:${setIndex}`;
        setCompletedSets((prev) => ({
            ...prev,
            [key]: !prev[key]
        }));
    }, []);

    const routineProgress = useMemo(() => {
        const ejercicios = rutinaData.rutina?.ejercicios || [];
        const totalSets = ejercicios.reduce((acc, ej) => acc + Number(ej.series || 4), 0);
        if (totalSets === 0) return { completed: 0, total: 0, percent: 0 };

        const completed = Object.values(completedSets).filter(Boolean).length;
        return {
            completed,
            total: totalSets,
            percent: Math.min(100, Math.round((completed / totalSets) * 100))
        };
    }, [rutinaData.rutina, completedSets]);

    return {
        loading,
        error,
        resumen,
        rutinaData,
        progreso,
        finanzas,
        fechaClases,
        clases,
        cargandoClases,
        procesandoClaseId,
        completedSets,
        routineProgress,
        cargarTodo,
        cambiarFechaClases,
        reservarClase,
        cancelarReserva,
        toggleSetCompleted
    };
}
