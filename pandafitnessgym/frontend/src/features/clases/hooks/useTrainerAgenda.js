import { useCallback, useEffect, useState } from 'react';
import { clasesService, getTodayIso } from '../services/clases.service';
import { getApiErrorMessage } from '../../../services/api';

export function useTrainerAgenda({ triggerToast }) {
    const [fecha, setFecha] = useState(() => getTodayIso());
    const [clases, setClases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Estado del modal Pase de Lista
    const [modalOpen, setModalOpen] = useState(false);
    const [claseSeleccionada, setClaseSeleccionada] = useState(null);
    const [alumnosLista, setAlumnosLista] = useState([]);
    const [cargandoLista, setCargandoLista] = useState(false);
    const [guardandoAsistencia, setGuardandoAsistencia] = useState(false);

    const cargarAgenda = useCallback(async (targetFecha = fecha) => {
        setLoading(true);
        setError(null);
        try {
            const data = await clasesService.getAgendaEntrenador(targetFecha);
            setClases(Array.isArray(data?.clases) ? data.clases : []);
        } catch (err) {
            setError(getApiErrorMessage(err, 'No se pudo cargar tu agenda de clases asignadas.'));
        } finally {
            setLoading(false);
        }
    }, [fecha]);

    useEffect(() => {
        cargarAgenda(fecha);
    }, [cargarAgenda, fecha]);

    const abrirPaseLista = useCallback(
        async (clase) => {
            setClaseSeleccionada(clase);
            setModalOpen(true);
            setCargandoLista(true);
            setAlumnosLista([]);
            try {
                const data = await clasesService.getListaAsistenciaEntrenador(clase.id, fecha);
                setClaseSeleccionada(data.clase || clase);
                setAlumnosLista(Array.isArray(data?.alumnos) ? data.alumnos : []);
            } catch (err) {
                triggerToast?.(
                    'Error al Cargar Lista',
                    getApiErrorMessage(err, 'No se pudo cargar la lista de inscritos de esta clase.'),
                    'error'
                );
                setModalOpen(false);
            } finally {
                setCargandoLista(false);
            }
        },
        [fecha, triggerToast]
    );

    const cerrarPaseLista = useCallback(() => {
        setModalOpen(false);
        setClaseSeleccionada(null);
        setAlumnosLista([]);
    }, []);

    const togglePresente = useCallback((reservaId) => {
        setAlumnosLista((prev) =>
            prev.map((a) => (a.reservaId === reservaId ? { ...a, asistio: !a.asistio } : a))
        );
    }, []);

    const marcarTodos = useCallback((presente) => {
        setAlumnosLista((prev) => prev.map((a) => ({ ...a, asistio: presente })));
    }, []);

    const guardarAsistencia = useCallback(async () => {
        if (!claseSeleccionada || alumnosLista.length === 0) return;
        setGuardandoAsistencia(true);
        try {
            const res = await clasesService.guardarAsistenciaEntrenador(claseSeleccionada.id, {
                fecha_clase: fecha,
                asistencias: alumnosLista.map((a) => ({
                    reserva_id: a.reservaId,
                    asistio: Boolean(a.asistio)
                }))
            });
            triggerToast?.(
                '¡Asistencia Guardada!',
                res?.mensaje || 'El pase de lista fue registrado en el sistema.'
            );
            cerrarPaseLista();
            await cargarAgenda(fecha);
        } catch (err) {
            triggerToast?.(
                'Error al Guardar Asistencia',
                getApiErrorMessage(err, 'No se pudo guardar el pase de lista.'),
                'error'
            );
        } finally {
            setGuardandoAsistencia(false);
        }
    }, [claseSeleccionada, alumnosLista, fecha, triggerToast, cerrarPaseLista, cargarAgenda]);

    return {
        fecha,
        setFecha,
        clases,
        loading,
        error,
        cargarAgenda,
        modalOpen,
        claseSeleccionada,
        alumnosLista,
        cargandoLista,
        guardandoAsistencia,
        abrirPaseLista,
        cerrarPaseLista,
        togglePresente,
        marcarTodos,
        guardarAsistencia
    };
}
