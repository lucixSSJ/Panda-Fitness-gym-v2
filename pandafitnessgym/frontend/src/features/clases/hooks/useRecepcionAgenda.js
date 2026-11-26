import { useCallback, useEffect, useMemo, useState } from 'react';
import { clasesService, getTodayIso } from '../services/clases.service';
import { getApiErrorMessage } from '../../../services/api';

export function useRecepcionAgenda({ showToast }) {
    const [fecha, setFecha] = useState(() => getTodayIso());
    const [clases, setClases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filtroCategoria, setFiltroCategoria] = useState('todas');

    // Modal inscribir socio
    const [inscribirClase, setInscribirClase] = useState(null);
    const [procesandoInscripcion, setProcesandoInscripcion] = useState(false);

    // Modal lista de inscritos
    const [inscritosModalOpen, setInscritosModalOpen] = useState(false);
    const [inscritosData, setInscritosData] = useState(null);
    const [cargandoInscritos, setCargandoInscritos] = useState(false);
    const [procesandoCancelacionId, setProcesandoCancelacionId] = useState(null);

    const cargarAgenda = useCallback(async (targetFecha = fecha) => {
        setLoading(true);
        setError(null);
        try {
            const data = await clasesService.getAgendaRecepcion(targetFecha);
            setClases(Array.isArray(data?.clases) ? data.clases : []);
        } catch (err) {
            setError(getApiErrorMessage(err, 'No se pudo cargar la agenda de clases grupales.'));
        } finally {
            setLoading(false);
        }
    }, [fecha]);

    useEffect(() => {
        cargarAgenda(fecha);
    }, [cargarAgenda, fecha]);

    const openInscritosModal = useCallback(
        async (clase) => {
            setInscritosModalOpen(true);
            setCargandoInscritos(true);
            setInscritosData({ clase, inscritos: [], resumen: null });
            try {
                const data = await clasesService.getInscritosRecepcion(clase.id, fecha);
                setInscritosData(data);
            } catch (err) {
                showToast?.(
                    'Error al Cargar Inscritos',
                    getApiErrorMessage(err, 'No se pudo obtener la lista de inscritos.')
                );
                setInscritosModalOpen(false);
            } finally {
                setCargandoInscritos(false);
            }
        },
        [fecha, showToast]
    );

    const inscribirSocio = useCallback(
        async (claseId, socioId) => {
            setProcesandoInscripcion(true);
            try {
                const res = await clasesService.inscribirSocioRecepcion(claseId, {
                    socio_id: socioId,
                    fecha_clase: fecha
                });
                showToast?.('Socio Inscrito', res?.mensaje || 'Cupo confirmado en la clase.');
                setInscribirClase(null);
                await cargarAgenda(fecha);
                return true;
            } catch (err) {
                showToast?.(
                    'No se Pudo Inscribir',
                    getApiErrorMessage(err, 'Verifica que el socio tenga membresía activa y haya cupos.')
                );
                return false;
            } finally {
                setProcesandoInscripcion(false);
            }
        },
        [fecha, cargarAgenda, showToast]
    );

    const cancelarReserva = useCallback(
        async (reservaId, socioNombre = '') => {
            setProcesandoCancelacionId(reservaId);
            try {
                await clasesService.cancelarReservaRecepcion(reservaId);
                showToast?.(
                    'Cupo Liberado',
                    socioNombre
                        ? `Se canceló la reserva de ${socioNombre}.`
                        : 'Reserva cancelada correctamente.'
                );
                if (inscritosData?.clase?.id) {
                    const updated = await clasesService.getInscritosRecepcion(
                        inscritosData.clase.id,
                        fecha
                    );
                    setInscritosData(updated);
                }
                await cargarAgenda(fecha);
            } catch (err) {
                showToast?.(
                    'No se Pudo Cancelar',
                    getApiErrorMessage(err, 'No fue posible liberar el cupo.')
                );
            } finally {
                setProcesandoCancelacionId(null);
            }
        },
        [inscritosData, fecha, cargarAgenda, showToast]
    );

    const clasesFiltradas = useMemo(() => {
        if (filtroCategoria === 'todas') return clases;
        return clases.filter((c) => c.categoria === filtroCategoria);
    }, [clases, filtroCategoria]);

    return {
        fecha,
        setFecha,
        clases,
        clasesFiltradas,
        loading,
        error,
        filtroCategoria,
        setFiltroCategoria,
        cargarAgenda,
        inscribirClase,
        setInscribirClase,
        procesandoInscripcion,
        inscribirSocio,
        inscritosModalOpen,
        setInscritosModalOpen,
        inscritosData,
        cargandoInscritos,
        procesandoCancelacionId,
        openInscritosModal,
        cancelarReserva
    };
}
