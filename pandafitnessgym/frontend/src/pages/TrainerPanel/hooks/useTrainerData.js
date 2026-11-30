import { useCallback, useEffect, useMemo, useState } from 'react';
import api, { getApiErrorMessage } from '../../../services/api';
import { INITIAL_PASE_LISTA } from '../constants/trainerConstants';

export function useTrainerData({ triggerToast }) {
  const [resumen, setResumen] = useState({
    enSala: 0,
    maxCapacidad: 50,
    porcentajeAforo: 0,
    totalSocios: 0,
    rutinasAsignadas: 0,
    asistenciasHoy: 0
  });
  const [alumnos, setAlumnos] = useState([]);
  const [cargandoAlumnos, setCargandoAlumnos] = useState(true);

  const [ejercicios, setEjercicios] = useState([]);
  const [cargandoEjercicios, setCargandoEjercicios] = useState(true);

  const [novedades, setNovedades] = useState([]);
  const [notaSala, setNotaSala] = useState('');
  const [guardandoNotaSala, setGuardandoNotaSala] = useState(false);

  // Filtros Alumnos
  const [searchAlumno, setSearchAlumno] = useState('');
  const [filtroAlumno, setFiltroAlumno] = useState('todos');

  // Filtros Ejercicios & Rutina en Construcción
  const [searchEjercicio, setSearchEjercicio] = useState('');
  const [filtroGrupo, setFiltroGrupo] = useState('todos');
  const [routineDraft, setRoutineDraft] = useState([]);

  // Ficha de Alumno seleccionado
  const [selectedAlumno, setSelectedAlumno] = useState(null);
  const [fichaData, setFichaData] = useState({
    rutinas: [],
    antropometria: null,
    historialAntropometria: [],
    nota: ''
  });
  const [cargandoFicha, setCargandoFicha] = useState(false);

  // Pase de lista (Agenda)
  const [paseLista, setPaseLista] = useState(INITIAL_PASE_LISTA);

  const cargarTodo = useCallback(async () => {
    setCargandoAlumnos(true);
    setCargandoEjercicios(true);
    try {
      const [resResumen, resAlumnos, resEjercicios, resNovedades] = await Promise.all([
        api.get('/entrenador/resumen'),
        api.get('/entrenador/alumnos'),
        api.get('/entrenador/ejercicios'),
        api.get('/entrenador/novedades')
      ]);

      if (resResumen.data?.resumen) setResumen(resResumen.data.resumen);
      if (Array.isArray(resAlumnos.data?.alumnos)) {
        setAlumnos(resAlumnos.data.alumnos);
      }
      if (Array.isArray(resEjercicios.data?.ejercicios)) {
        setEjercicios(resEjercicios.data.ejercicios);
      }
      if (Array.isArray(resNovedades.data?.novedades)) {
        setNovedades(resNovedades.data.novedades);
      }
    } catch (error) {
      const msg = getApiErrorMessage(error, 'No se pudieron cargar los datos del entrenador.');
      triggerToast('Error de conexión', msg, 'error');
    } finally {
      setCargandoAlumnos(false);
      setCargandoEjercicios(false);
    }
  }, [triggerToast]);

  useEffect(() => {
    cargarTodo();
  }, [cargarTodo]);

  const abrirFichaAlumno = useCallback(
    async (alumno) => {
      setSelectedAlumno(alumno);
      setCargandoFicha(true);
      try {
        const res = await api.get(`/entrenador/alumnos/${alumno.id}/ficha`);
        if (res.data?.ficha) {
          setFichaData(res.data.ficha);
        }
      } catch (error) {
        triggerToast(
          'Error al cargar ficha',
          getApiErrorMessage(error, 'No se pudo obtener la ficha del alumno.'),
          'error'
        );
      } finally {
        setCargandoFicha(false);
      }
    },
    [triggerToast]
  );

  const guardarAntropometria = useCallback(
    async (socioId, payload) => {
      const res = await api.post(`/entrenador/alumnos/${socioId}/antropometria`, payload);
      if (res.data?.ok) {
        triggerToast('Medidas Actualizadas', res.data.mensaje);
        const fichaRes = await api.get(`/entrenador/alumnos/${socioId}/ficha`);
        if (fichaRes.data?.ficha) setFichaData(fichaRes.data.ficha);
      }
      return res.data;
    },
    [triggerToast]
  );

  const guardarNotaAlumno = useCallback(
    async (socioId, nota) => {
      const res = await api.post(`/entrenador/alumnos/${socioId}/notas`, { nota });
      if (res.data?.ok) {
        triggerToast('Nota Guardada', res.data.mensaje);
        setFichaData((prev) => ({ ...prev, nota }));
      }
      return res.data;
    },
    [triggerToast]
  );

  const crearEjercicio = useCallback(
    async (payload) => {
      const res = await api.post('/entrenador/ejercicios', payload);
      if (res.data?.ok && res.data?.ejercicio) {
        setEjercicios((prev) => [res.data.ejercicio, ...prev]);
        triggerToast('¡Ejercicio Registrado!', res.data.mensaje);
      }
      return res.data;
    },
    [triggerToast]
  );

  const asignarRutina = useCallback(
    async (payload) => {
      const res = await api.post('/entrenador/rutinas', {
        ...payload,
        ejercicios: routineDraft
      });
      if (res.data?.ok) {
        triggerToast('¡Rutina Asignada!', res.data.mensaje);
        setRoutineDraft([]);
        await cargarTodo();
        if (selectedAlumno && Number(selectedAlumno.id) === Number(payload.socio_id)) {
          const fichaRes = await api.get(`/entrenador/alumnos/${selectedAlumno.id}/ficha`);
          if (fichaRes.data?.ficha) setFichaData(fichaRes.data.ficha);
        }
      }
      return res.data;
    },
    [routineDraft, triggerToast, cargarTodo, selectedAlumno]
  );

  const guardarNovedadSala = useCallback(async () => {
    if (!notaSala.trim()) {
      triggerToast('Campo vacío', 'Escribe una novedad antes de guardar.', 'error');
      return;
    }
    setGuardandoNotaSala(true);
    try {
      const res = await api.post('/entrenador/novedades', { nota: notaSala.trim() });
      if (res.data?.ok) {
        setNotaSala('');
        triggerToast('Novedad Guardada', res.data.mensaje);
        const novRes = await api.get('/entrenador/novedades');
        if (Array.isArray(novRes.data?.novedades)) setNovedades(novRes.data.novedades);
      }
    } catch (error) {
      triggerToast(
        'Error al guardar',
        getApiErrorMessage(error, 'No se pudo registrar la novedad.'),
        'error'
      );
    } finally {
      setGuardandoNotaSala(false);
    }
  }, [notaSala, triggerToast]);

  const addExerciseToDraft = useCallback(
    (nombre) => {
      setRoutineDraft((prev) => (prev.includes(nombre) ? prev : [...prev, nombre]));
      triggerToast('Ejercicio Añadido', `"${nombre}" fue agregado a la rutina en progreso.`);
    },
    [triggerToast]
  );

  const toggleExerciseInDraft = useCallback(
    (nombre) => {
      const exists = routineDraft.includes(nombre);
      setRoutineDraft((prev) =>
        prev.includes(nombre) ? prev.filter((item) => item !== nombre) : [...prev, nombre]
      );
      if (exists) {
        triggerToast('Ejercicio Quitado', `"${nombre}" fue removido de la rutina en progreso.`);
      } else {
        triggerToast('Ejercicio Añadido', `"${nombre}" fue agregado a la rutina en progreso.`);
      }
    },
    [routineDraft, triggerToast]
  );

  const clearRoutineDraft = useCallback(() => {
    setRoutineDraft([]);
    triggerToast('Rutina Limpiada', 'Se vació la lista de ejercicios seleccionados.');
  }, [triggerToast]);

  const alumnosFiltrados = useMemo(() => {
    const q = searchAlumno.trim().toLowerCase();
    return alumnos.filter((a) => {
      const matchQuery =
        !q ||
        a.nombre.toLowerCase().includes(q) ||
        String(a.dni || '').toLowerCase().includes(q) ||
        String(a.plan || '').toLowerCase().includes(q);

      if (!matchQuery) return false;
      if (filtroAlumno === 'en_sala') return a.estado === 'en_sala';
      if (filtroAlumno === 'mis_asesorados') return a.asesorado;
      if (filtroAlumno === 'plan_pro') return String(a.plan || '').toLowerCase().includes('pro');
      return true;
    });
  }, [alumnos, searchAlumno, filtroAlumno]);

  const ejerciciosFiltrados = useMemo(() => {
    const q = searchEjercicio.trim().toLowerCase();
    return ejercicios.filter((e) => {
      const matchGrupo = filtroGrupo === 'todos' || e.grupo_muscular === filtroGrupo;
      const matchQuery =
        !q ||
        e.nombre.toLowerCase().includes(q) ||
        e.grupo_muscular.toLowerCase().includes(q) ||
        e.equipamiento.toLowerCase().includes(q);
      return matchGrupo && matchQuery;
    });
  }, [ejercicios, searchEjercicio, filtroGrupo]);

  const countsAlumnos = useMemo(() => {
    return {
      todos: alumnos.length,
      enSala: alumnos.filter((a) => a.estado === 'en_sala').length,
      asesorados: alumnos.filter((a) => a.asesorado).length,
      planPro: alumnos.filter((a) => String(a.plan || '').toLowerCase().includes('pro')).length
    };
  }, [alumnos]);

  return {
    resumen,
    alumnos,
    alumnosFiltrados,
    countsAlumnos,
    cargandoAlumnos,
    searchAlumno,
    setSearchAlumno,
    filtroAlumno,
    setFiltroAlumno,
    ejercicios,
    ejerciciosFiltrados,
    cargandoEjercicios,
    searchEjercicio,
    setSearchEjercicio,
    filtroGrupo,
    setFiltroGrupo,
    routineDraft,
    addExerciseToDraft,
    toggleExerciseInDraft,
    clearRoutineDraft,
    selectedAlumno,
    setSelectedAlumno,
    fichaData,
    cargandoFicha,
    abrirFichaAlumno,
    guardarAntropometria,
    guardarNotaAlumno,
    crearEjercicio,
    asignarRutina,
    novedades,
    notaSala,
    setNotaSala,
    guardandoNotaSala,
    guardarNovedadSala,
    paseLista,
    setPaseLista,
    cargarTodo
  };
}
