import { useCallback, useEffect, useRef, useState } from 'react';
import { clearSession } from '../utils/auth';
import { useAdminTheme } from './AdminPanel/hooks/useAdminTheme';
import AdminToast from './AdminPanel/components/layout/AdminToast';
import { useTrainerData } from './TrainerPanel/hooks/useTrainerData';
import { useTrainerAgenda } from '../features/clases/hooks/useTrainerAgenda';
import TrainerSidebar from './TrainerPanel/components/layout/TrainerSidebar';
import TrainerHeader from './TrainerPanel/components/layout/TrainerHeader';
import TrainerBottomNav from './TrainerPanel/components/layout/TrainerBottomNav';
import AlumnosView from './TrainerPanel/components/views/AlumnosView';
import RutinasView from './TrainerPanel/components/views/RutinasView';
import AgendaView from './TrainerPanel/components/views/AgendaView';
import TurnoView from './TrainerPanel/components/views/TurnoView';
import ClientProfileModal from './TrainerPanel/components/modals/ClientProfileModal';
import PaseListaModal from './TrainerPanel/components/modals/PaseListaModal';
import QrScannerModal from './TrainerPanel/components/modals/QrScannerModal';
import NewExerciseModal from './TrainerPanel/components/modals/NewExerciseModal';
import AssignRoutineModal from './TrainerPanel/components/modals/AssignRoutineModal';

export default function TrainerPanel({ user, onNavigate, onLogout }) {
  const [activeView, setActiveView] = useState('buscar');
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [newExerciseModalOpen, setNewExerciseModalOpen] = useState(false);
  const [assignRoutineOpen, setAssignRoutineOpen] = useState(false);
  const [assignRoutineSocioId, setAssignRoutineSocioId] = useState(null);

  // Toast flotante
  const [toast, setToast] = useState({ visible: false, title: '', message: '', type: 'success' });
  const toastTimeoutRef = useRef(null);

  const triggerToast = useCallback((title, message, type = 'success') => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast({ visible: true, title, message, type });
    toastTimeoutRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3500);
  }, []);

  // Tema Claro / Oscuro persistente
  const { isDark, toggleTheme } = useAdminTheme(triggerToast);

  // Datos y operaciones conectadas al backend /api/entrenador
  const {
    resumen,
    alumnos,
    alumnosFiltrados,
    countsAlumnos,
    cargandoAlumnos,
    searchAlumno,
    setSearchAlumno,
    filtroAlumno,
    setFiltroAlumno,
    ejerciciosFiltrados,
    cargandoEjercicios,
    searchEjercicio,
    setSearchEjercicio,
    filtroGrupo,
    setFiltroGrupo,
    routineDraft,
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
    cargarTodo
  } = useTrainerData({ triggerToast });

  // Agenda real de clases asignadas + pase de lista oficial del entrenador
  const trainerAgenda = useTrainerAgenda({ triggerToast });

  useEffect(() => {
    document.title = 'Trainer App | Panda Fitness Gym';
  }, []);

  // Cerrar modales con Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (assignRoutineOpen) setAssignRoutineOpen(false);
        else if (newExerciseModalOpen) setNewExerciseModalOpen(false);
        else if (qrModalOpen) setQrModalOpen(false);
        else if (trainerAgenda.modalOpen) trainerAgenda.cerrarPaseLista();
        else if (selectedAlumno) setSelectedAlumno(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [
    assignRoutineOpen,
    newExerciseModalOpen,
    qrModalOpen,
    trainerAgenda.modalOpen,
    trainerAgenda.cerrarPaseLista,
    selectedAlumno,
    setSelectedAlumno
  ]);

  const handleSwitchView = (viewId) => {
    setActiveView(viewId);
    setSelectedAlumno(null);
    trainerAgenda.cerrarPaseLista();
    setQrModalOpen(false);
    if (viewId === 'agenda') {
      trainerAgenda.cargarAgenda();
    }
  };

  const handleLogoutClick = () => {
    clearSession();
    if (onLogout) onLogout();
    onNavigate('/auth');
  };

  const handleOpenAssignRoutine = (socioId = null) => {
    setAssignRoutineSocioId(socioId);
    setAssignRoutineOpen(true);
  };

  const coachDisplayName = user
    ? `${user.nombre || 'Coach'} ${user.apellido || ''}`.trim()
    : 'Entrenador';
  const coachFirstName = user?.nombre || 'Coach';

  return (
    <div
      className={`admin-panel-root antialiased flex h-screen overflow-hidden bg-gray-100 font-sans ${
        isDark ? 'dark' : ''
      }`}
    >
      {/* Sidebar Desktop */}
      <TrainerSidebar
        activeView={activeView}
        onSwitchView={handleSwitchView}
        isDark={isDark}
        coachDisplayName={coachDisplayName}
        onLogoutClick={handleLogoutClick}
      />

      {/* Contenedor Principal */}
      <main className="flex-1 flex flex-col h-full min-w-0 overflow-hidden relative bg-[#f4f6fa] pb-[68px] md:pb-0">
        {/* Header Móvil + Desktop */}
        <TrainerHeader
          activeView={activeView}
          isDark={isDark}
          toggleTheme={toggleTheme}
          coachFirstName={coachFirstName}
          enSala={resumen.enSala}
          maxCapacidad={resumen.maxCapacidad}
          onOpenQRScanner={() => setQrModalOpen(true)}
          onOpenNewExercise={() => setNewExerciseModalOpen(true)}
          onNotifyClick={() =>
            triggerToast('Notificaciones al día', 'No tienes alertas pendientes de alumnos.')
          }
          onLogoutClick={handleLogoutClick}
        />

        {/* Área Central de Vistas */}
        <div className="flex-1 overflow-y-auto no-scrollbar relative w-full h-full px-4 pt-4 pb-6 sm:p-6 lg:p-8">
          {activeView === 'buscar' && (
            <AlumnosView
              resumen={resumen}
              clasesHoy={trainerAgenda.clases}
              alumnosFiltrados={alumnosFiltrados}
              countsAlumnos={countsAlumnos}
              cargandoAlumnos={cargandoAlumnos}
              searchAlumno={searchAlumno}
              setSearchAlumno={setSearchAlumno}
              filtroAlumno={filtroAlumno}
              setFiltroAlumno={setFiltroAlumno}
              onOpenQRScanner={() => setQrModalOpen(true)}
              onSelectAlumno={abrirFichaAlumno}
              onReload={cargarTodo}
            />
          )}

          {activeView === 'rutinas' && (
            <RutinasView
              ejerciciosFiltrados={ejerciciosFiltrados}
              cargandoEjercicios={cargandoEjercicios}
              searchEjercicio={searchEjercicio}
              setSearchEjercicio={setSearchEjercicio}
              filtroGrupo={filtroGrupo}
              setFiltroGrupo={setFiltroGrupo}
              routineDraft={routineDraft}
              onOpenNewExercise={() => setNewExerciseModalOpen(true)}
              onToggleExerciseInDraft={toggleExerciseInDraft}
            />
          )}

          {activeView === 'agenda' && (
            <AgendaView
              fecha={trainerAgenda.fecha}
              setFecha={trainerAgenda.setFecha}
              clases={trainerAgenda.clases}
              loading={trainerAgenda.loading}
              error={trainerAgenda.error}
              onRecargar={trainerAgenda.cargarAgenda}
              onOpenPaseLista={trainerAgenda.abrirPaseLista}
            />
          )}

          {activeView === 'turno' && (
            <TurnoView
              coachDisplayName={coachDisplayName}
              resumen={resumen}
              novedades={novedades}
              notaSala={notaSala}
              setNotaSala={setNotaSala}
              guardandoNotaSala={guardandoNotaSala}
              guardarNovedadSala={guardarNovedadSala}
              triggerToast={triggerToast}
            />
          )}
        </div>

        {/* Bottom Nav Móvil + Dock Rutina en Construcción */}
        <TrainerBottomNav
          activeView={activeView}
          onSwitchView={handleSwitchView}
          routineDraft={routineDraft}
          onClearRoutineDraft={clearRoutineDraft}
          onOpenAssignRoutine={() => handleOpenAssignRoutine(null)}
        />
      </main>

      {/* Modales */}
      <ClientProfileModal
        alumno={selectedAlumno}
        fichaData={fichaData}
        cargandoFicha={cargandoFicha}
        onClose={() => setSelectedAlumno(null)}
        onOpenAssignRoutine={handleOpenAssignRoutine}
        onSaveAntropometria={guardarAntropometria}
        onSaveNota={guardarNotaAlumno}
        triggerToast={triggerToast}
      />

      <PaseListaModal
        isOpen={trainerAgenda.modalOpen}
        onClose={trainerAgenda.cerrarPaseLista}
        clase={trainerAgenda.claseSeleccionada}
        fecha={trainerAgenda.fecha}
        alumnos={trainerAgenda.alumnosLista}
        loading={trainerAgenda.cargandoLista}
        saving={trainerAgenda.guardandoAsistencia}
        onTogglePresente={trainerAgenda.togglePresente}
        onMarcarTodos={trainerAgenda.marcarTodos}
        onGuardar={trainerAgenda.guardarAsistencia}
      />

      <QrScannerModal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        alumnos={alumnos}
        onSelectAlumno={abrirFichaAlumno}
        triggerToast={triggerToast}
      />

      <NewExerciseModal
        isOpen={newExerciseModalOpen}
        onClose={() => setNewExerciseModalOpen(false)}
        onCreateExercise={crearEjercicio}
        triggerToast={triggerToast}
      />

      <AssignRoutineModal
        isOpen={assignRoutineOpen}
        onClose={() => setAssignRoutineOpen(false)}
        alumnos={alumnos}
        defaultSocioId={assignRoutineSocioId}
        routineDraft={routineDraft}
        onAssignRoutine={asignarRutina}
        triggerToast={triggerToast}
      />

      {/* Toast Flotante */}
      <AdminToast toast={toast} />
    </div>
  );
}
