import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { recepcionService } from '../services/recepcion.service';
import { getApiErrorMessage } from '../../../services/api';

const DIRECT_SCAN_REGEX = /^(PANDA-SOCIO-\d{8}|PF-\d+|\d{8})$/i;

export function useControlAcceso({ sociosList = [], showToast }) {
  const [resumen, setResumen] = useState({
    ingresosHoy: 0,
    aforoActual: 0,
    maxCapacidad: 50,
    sociosVencidos: 0,
    ventaMostradorTurno: 0
  });
  const [enSala, setEnSala] = useState([]);
  const [movimientosHoy, setMovimientosHoy] = useState([]);
  const [loadingResumen, setLoadingResumen] = useState(true);
  const [errorResumen, setErrorResumen] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchStatus, setSearchStatus] = useState('empty'); // 'empty' | 'found' | 'multiple' | 'notfound'
  const [searchMatches, setSearchMatches] = useState([]);
  const [selectedSocioId, setSelectedSocioId] = useState(null);

  const [procesandoAcceso, setProcesandoAcceso] = useState(false);
  const [procesandoSalidaId, setProcesandoSalidaId] = useState(null);

  const [monitorState, setMonitorState] = useState({
    mode: 'waiting', // 'waiting' | 'active'
    status: null, // 'permitido' | 'denegado' | 'ya_en_sala'
    socio: null,
    asistenciaActiva: null,
    diasRestantes: 0,
    alertaPorVencer: false,
    motivo: null,
    timestamp: null
  });
  const monitorTimerRef = useRef(null);

  const cargarResumen = useCallback(async () => {
    setLoadingResumen(true);
    setErrorResumen(null);
    try {
      const data = await recepcionService.getResumen();
      if (data?.resumen) {
        setResumen({
          ingresosHoy: Number(data.resumen.ingresosHoy || 0),
          aforoActual: Number(data.resumen.aforoActual || 0),
          maxCapacidad: Number(data.resumen.maxCapacidad || 50),
          sociosVencidos: Number(
            data.resumen.sociosVencidos ?? data.resumen.rechazosVencidos ?? 0
          ),
          ventaMostradorTurno: Number(data.resumen.ventaMostradorTurno || 0)
        });
      }
      setEnSala(Array.isArray(data?.enSala) ? data.enSala : []);
      setMovimientosHoy(Array.isArray(data?.movimientosHoy) ? data.movimientosHoy : []);
    } catch (err) {
      setErrorResumen(
        getApiErrorMessage(err, 'No se pudo cargar el monitor de accesos desde el servidor.')
      );
    } finally {
      setLoadingResumen(false);
    }
  }, []);

  useEffect(() => {
    cargarResumen();
    return () => {
      if (monitorTimerRef.current) clearTimeout(monitorTimerRef.current);
    };
  }, [cargarResumen]);

  const selectedSocio = useMemo(() => {
    if (!selectedSocioId) return null;
    return sociosList.find((s) => s.id === selectedSocioId) || null;
  }, [sociosList, selectedSocioId]);

  // Mapa rápido usuarioId -> asistencia abierta en sala
  const enSalaByUsuarioId = useMemo(() => {
    const map = new Map();
    for (const item of enSala) {
      map.set(item.usuarioId, item);
    }
    return map;
  }, [enSala]);

  const resetMonitor = useCallback(() => {
    if (monitorTimerRef.current) clearTimeout(monitorTimerRef.current);
    setMonitorState({
      mode: 'waiting',
      status: null,
      socio: null,
      asistenciaActiva: null,
      diasRestantes: 0,
      alertaPorVencer: false,
      motivo: null,
      timestamp: null
    });
  }, []);

  const resetSearch = useCallback(() => {
    setSelectedSocioId(null);
    setSearchMatches([]);
    setSearchStatus('empty');
  }, []);

  const clearSearchInput = useCallback(() => {
    setSearchQuery('');
    resetSearch();
  }, [resetSearch]);

  const selectMatchSocio = useCallback((socio) => {
    if (!socio) return;
    setSelectedSocioId(socio.id);
    setSearchMatches([]);
    setSearchStatus('found');
  }, []);

  const handleRegistrarIngreso = useCallback(
    async (payload) => {
      if (monitorTimerRef.current) clearTimeout(monitorTimerRef.current);
      setProcesandoAcceso(true);
      try {
        const data = await recepcionService.registrarIngreso(payload);

        setMonitorState({
          mode: 'active',
          status: data.estadoAcceso,
          socio: data.socio || null,
          asistenciaActiva: data.asistenciaActiva || null,
          diasRestantes: Number(data.diasRestantes || 0),
          alertaPorVencer: Boolean(data.alertaPorVencer),
          motivo: data.motivo || data.mensaje || null,
          timestamp: new Date().toISOString()
        });

        if (data.socio?.id) {
          setSelectedSocioId(data.socio.id);
          setSearchMatches([]);
          setSearchStatus('found');
        }

        if (data.estadoAcceso === 'permitido') {
          showToast?.(
            'Acceso Permitido',
            `Ingreso registrado para ${data.socio?.nombre || 'el socio'}.`
          );
          await cargarResumen();
          monitorTimerRef.current = setTimeout(() => {
            resetMonitor();
          }, 8000);
        } else if (data.estadoAcceso === 'ya_en_sala') {
          showToast?.(
            'Socio Ya en Sala',
            `${data.socio?.nombre || 'El socio'} ya registró ingreso hoy. Puedes marcar su salida.`
          );
        } else {
          showToast?.(
            'Acceso Denegado',
            data.motivo || 'Membresía vencida o inactiva. Derivar a renovación.'
          );
        }

        return data;
      } catch (err) {
        const status = err.response?.status;
        if (status === 404) {
          setSelectedSocioId(null);
          setSearchMatches([]);
          setSearchStatus('notfound');
          showToast?.(
            'Socio No Encontrado',
            getApiErrorMessage(err, 'No se halló ningún socio con el código ingresado.')
          );
        } else {
          showToast?.(
            'Error en Control de Acceso',
            getApiErrorMessage(err, 'No se pudo validar el acceso en el servidor.')
          );
        }
        return null;
      } finally {
        setProcesandoAcceso(false);
      }
    },
    [cargarResumen, resetMonitor, showToast]
  );

  const handleRegistrarSalida = useCallback(
    async (asistenciaId, socioNombre = '') => {
      if (!asistenciaId) return;
      setProcesandoSalidaId(asistenciaId);
      try {
        await recepcionService.registrarSalida(asistenciaId);
        showToast?.(
          'Salida Registrada',
          socioNombre
            ? `Se marcó la salida de ${socioNombre}. Aforo actualizado.`
            : 'Salida registrada y aforo actualizado.'
        );
        await cargarResumen();
        setMonitorState((prev) =>
          prev.mode === 'active' && prev.asistenciaActiva?.id === asistenciaId
            ? {
                mode: 'waiting',
                status: null,
                socio: null,
                asistenciaActiva: null,
                diasRestantes: 0,
                alertaPorVencer: false,
                motivo: null,
                timestamp: null
              }
            : prev
        );
      } catch (err) {
        showToast?.(
          'Error al Marcar Salida',
          getApiErrorMessage(err, 'No se pudo registrar la salida del socio.')
        );
      } finally {
        setProcesandoSalidaId(null);
      }
    },
    [cargarResumen, showToast]
  );

  const handleSearchSubmit = useCallback(async () => {
    const raw = searchQuery.trim();
    if (!raw) {
      showToast?.('Consulta de Acceso', 'Ingresa un DNI, código de socio o nombre para consultar.');
      return;
    }

    // Si es un escaneo directo (DNI de 8 dígitos, PANDA-SOCIO-DNI o PF-XXXX), valida directo en backend
    if (DIRECT_SCAN_REGEX.test(raw)) {
      await handleRegistrarIngreso({ identificador: raw });
      setSearchQuery('');
      return;
    }

    const q = raw.toLowerCase();
    const matches = sociosList.filter(
      (s) =>
        String(s.dni || '').toLowerCase().includes(q) ||
        String(s.codigoSocio || '').toLowerCase().includes(q) ||
        String(s.nombre || '').toLowerCase().includes(q)
    );

    if (matches.length === 0) {
      setSelectedSocioId(null);
      setSearchMatches([]);
      setSearchStatus('notfound');
      showToast?.('No Encontrado', `No se hallaron registros para "${raw}".`);
      return;
    }

    if (matches.length === 1) {
      setSelectedSocioId(matches[0].id);
      setSearchMatches([]);
      setSearchStatus('found');
      return;
    }

    setSelectedSocioId(null);
    setSearchMatches(matches.slice(0, 8));
    setSearchStatus('multiple');
  }, [searchQuery, sociosList, handleRegistrarIngreso, showToast]);

  const capacidadPorcentaje = Math.min(
    100,
    Math.round((resumen.aforoActual / (resumen.maxCapacidad || 50)) * 100)
  );

  return {
    resumen,
    capacidadPorcentaje,
    enSala,
    enSalaByUsuarioId,
    movimientosHoy,
    loadingResumen,
    errorResumen,
    cargarResumen,
    searchQuery,
    setSearchQuery,
    searchStatus,
    searchMatches,
    selectedSocio,
    monitorState,
    procesandoAcceso,
    procesandoSalidaId,
    handleSearchSubmit,
    selectMatchSocio,
    handleRegistrarIngreso,
    handleRegistrarSalida,
    resetSearch,
    clearSearchInput,
    resetMonitor
  };
}
