import { useMemo, useState } from 'react';
import { buildUpcomingDates } from '../services/clases.service';
import { useAdminClases } from '../hooks/useAdminClases';
import AdminClasesView from './AdminClasesView';
import InscribirSocioClaseModal from './InscribirSocioClaseModal';
import InscritosClaseModal from './InscritosClaseModal';

const CATEGORY_OPTIONS = [
  { id: 'todas', label: 'Todas' },
  { id: 'funcional', label: 'Funcional' },
  { id: 'cardio', label: 'Cardio' },
  { id: 'fuerza', label: 'Fuerza' },
  { id: 'baile', label: 'Baile' },
  { id: 'movilidad', label: 'Movilidad' }
];

export default function RecepcionAgendaView({
  fecha,
  setFecha,
  clases,
  clasesFiltradas,
  loading,
  error,
  filtroCategoria,
  setFiltroCategoria,
  onRecargar,
  sociosList,
  inscribirClase,
  setInscribirClase,
  procesandoInscripcion,
  onInscribirSocio,
  inscritosModalOpen,
  setInscritosModalOpen,
  inscritosData,
  cargandoInscritos,
  procesandoCancelacionId,
  onOpenInscritosModal,
  onCancelarReserva,
  showToast
}) {
  const [agendaSubTab, setAgendaSubTab] = useState('horario'); // 'horario' | 'gestionar'
  const dates = useMemo(() => buildUpcomingDates(7), []);
  const selectedDateMeta = dates.find((d) => d.iso === fecha) || dates[0];

  // Reutiliza exactamente el mismo hook de gestión de clases en modo recepción
  const gestionClases = useAdminClases({
    mode: 'recepcion',
    triggerToast: showToast,
    onChanged: () => onRecargar(fecha)
  });

  const handleOpenNewFromHorario = () => {
    setAgendaSubTab('gestionar');
    gestionClases.openNewModal();
  };

  return (
    <div id="view-agenda" className="rec-view space-y-5 block animate-fade-in max-w-5xl mx-auto">
      {/* Sub-pestañas: Horario e Inscripciones | Gestionar Clases */}
      <div className="flex items-center justify-between flex-wrap gap-2 border-b border-gray-200 bg-white px-4 pt-2 rounded-xl shadow-sm">
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => setAgendaSubTab('horario')}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
              agendaSubTab === 'horario'
                ? 'border-panda-blue text-panda-blue'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <i className="ph ph-calendar-check text-lg"></i>
            <span>Horario e Inscripciones</span>
          </button>

          <button
            type="button"
            onClick={() => setAgendaSubTab('gestionar')}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
              agendaSubTab === 'gestionar'
                ? 'border-panda-blue text-panda-blue'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <i className="ph ph-sliders-horizontal text-lg"></i>
            <span>Gestionar Clases ({gestionClases.clases.length})</span>
          </button>
        </div>

        {agendaSubTab === 'horario' && (
          <button
            type="button"
            onClick={handleOpenNewFromHorario}
            className="mb-2 bg-panda-blue hover:bg-panda-blueHover text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5"
          >
            <i className="ph ph-plus-bold text-sm"></i>
            <span>Nueva Clase</span>
          </button>
        )}
      </div>

      {agendaSubTab === 'gestionar' ? (
        <AdminClasesView
          clases={gestionClases.clases}
          clasesFiltradas={gestionClases.clasesFiltradas}
          entrenadores={gestionClases.entrenadores}
          loading={gestionClases.loading}
          error={gestionClases.error}
          filtroEstado={gestionClases.filtroEstado}
          setFiltroEstado={gestionClases.setFiltroEstado}
          filtroCategoria={gestionClases.filtroCategoria}
          setFiltroCategoria={gestionClases.setFiltroCategoria}
          busqueda={gestionClases.busqueda}
          setBusqueda={gestionClases.setBusqueda}
          modalOpen={gestionClases.modalOpen}
          setModalOpen={gestionClases.setModalOpen}
          editingClaseId={gestionClases.editingClaseId}
          form={gestionClases.form}
          setForm={gestionClases.setForm}
          guardando={gestionClases.guardando}
          togglingId={gestionClases.togglingId}
          onRecargar={gestionClases.cargar}
          onOpenNew={gestionClases.openNewModal}
          onOpenEdit={gestionClases.openEditModal}
          onSubmit={gestionClases.handleSubmit}
          onToggleActivo={gestionClases.handleToggleActivo}
        />
      ) : (
        <div className="space-y-6">
          {/* Encabezado */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                Agenda y Clases Grupales
              </h2>
              <p className="text-xs sm:text-sm text-gray-500">
                Consulta cupos en tiempo real, inscribe socios en mostrador o libera reservas. La asistencia la marca el entrenador asignado.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onRecargar(fecha)}
              disabled={loading}
              className="flex items-center gap-2 bg-white hover:bg-gray-50 px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 shadow-sm"
            >
              <i className={`ph ph-arrows-clockwise text-base text-panda-blue ${loading ? 'animate-spin' : ''}`}></i>
              <span className="capitalize">{selectedDateMeta?.fullLabel || fecha}</span>
            </button>
          </div>

          {/* Selector de fechas (Hoy + 6 días) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {dates.map((d) => {
              const active = d.iso === fecha;
              return (
                <button
                  key={d.iso}
                  type="button"
                  onClick={() => setFecha(d.iso)}
                  className={`flex-shrink-0 px-4 py-2.5 rounded-2xl border text-center min-w-[78px] transition-all ${
                    active
                      ? 'bg-panda-blue border-panda-blue text-white shadow-md shadow-panda-blue/20'
                      : 'bg-white border-gray-200 text-gray-700 hover:border-panda-blue'
                  }`}
                >
                  <span
                    className={`block text-[11px] font-semibold uppercase ${
                      active ? 'text-blue-100' : 'text-gray-400'
                    }`}
                  >
                    {d.label}
                  </span>
                  <span className="block text-lg font-black leading-tight mt-0.5">{d.dayNumber}</span>
                  <span
                    className={`block text-[10px] uppercase ${
                      active ? 'text-blue-100' : 'text-gray-400'
                    }`}
                  >
                    {d.monthShort}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Filtro por categoría */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {CATEGORY_OPTIONS.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setFiltroCategoria(cat.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                  filtroCategoria === cat.id
                    ? 'bg-gray-900 text-white'
                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-panda-red rounded-xl p-4 flex items-center justify-between gap-3">
              <span className="text-xs sm:text-sm font-medium">{error}</span>
              <button
                type="button"
                onClick={() => onRecargar(fecha)}
                className="px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-bold"
              >
                Reintentar
              </button>
            </div>
          )}

          {/* Lista de Clases */}
          {loading && clases.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-sm text-gray-500 flex items-center justify-center gap-2">
              <i className="ph ph-spinner animate-spin text-xl text-panda-blue"></i>
              <span>Cargando horario de clases...</span>
            </div>
          ) : clasesFiltradas.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center space-y-3">
              <i className="ph ph-calendar-x text-4xl text-gray-300"></i>
              <div>
                <p className="text-sm font-bold text-gray-800">No hay clases programadas</p>
                <p className="text-xs text-gray-500 mt-1">
                  Crea una clase grupal y asígnala a un entrenador para que aparezca aquí y en el Portal del Socio.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenNewFromHorario}
                className="inline-flex items-center gap-1.5 bg-panda-blue hover:bg-panda-blueHover text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm"
              >
                <i className="ph ph-plus-bold"></i>
                <span>Crear Primera Clase</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {clasesFiltradas.map((clase) => {
                const isEnCurso = clase.estadoHorario === 'en_curso';
                const isFinalizada = clase.estadoHorario === 'finalizada';
                const sinCupo = clase.cuposDisponibles <= 0;
                const pocosCupos = !sinCupo && clase.cuposDisponibles <= 3;

                return (
                  <div
                    key={clase.id}
                    className={`bg-white rounded-2xl p-4 sm:p-5 relative overflow-hidden transition-all ${
                      isEnCurso
                        ? 'border-2 border-panda-blue shadow-md shadow-panda-blue/10'
                        : isFinalizada
                          ? 'border border-gray-200 opacity-75 hover:opacity-100'
                          : 'border border-gray-200 shadow-sm hover:border-panda-blue/40'
                    }`}
                  >
                    {isEnCurso && (
                      <div className="absolute top-0 left-0 w-1.5 h-full bg-panda-blue"></div>
                    )}

                    <div className={`flex flex-wrap justify-between items-center gap-2 mb-2 ${isEnCurso ? 'pl-2' : ''}`}>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-md ${
                            isEnCurso
                              ? 'text-panda-blue bg-blue-50 border border-blue-100'
                              : 'text-gray-700 bg-gray-100'
                          }`}
                        >
                          {clase.horaInicio} - {clase.horaFin}
                        </span>

                        {isEnCurso ? (
                          <span className="px-2.5 py-0.5 bg-green-100 text-green-700 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                            En Curso
                          </span>
                        ) : isFinalizada ? (
                          <span className="px-2.5 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold">
                            Finalizada
                          </span>
                        ) : sinCupo ? (
                          <span className="px-2.5 py-0.5 bg-red-100 text-panda-red rounded-full text-xs font-bold">
                            Llena
                          </span>
                        ) : pocosCupos ? (
                          <span className="px-2.5 py-0.5 bg-amber-100 text-amber-800 rounded-full text-xs font-bold">
                            Últimos {clase.cuposDisponibles} cupos
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 bg-blue-50 text-panda-blue rounded-full text-xs font-semibold">
                            Próxima
                          </span>
                        )}
                      </div>

                      <span className="text-xs font-semibold text-gray-500">
                        <i className="ph ph-map-pin mr-1"></i>
                        {clase.sala}
                      </span>
                    </div>

                    <div className={isEnCurso ? 'pl-2' : ''}>
                      <h3 className="font-bold text-gray-900 text-base sm:text-lg">{clase.nombre}</h3>

                      <div className="text-xs sm:text-sm text-gray-500 mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                        <span>
                          <i className="ph ph-user mr-1 text-panda-blue"></i>
                          Entrenador: <strong>{clase.entrenadorNombre || clase.instructor}</strong>
                        </span>
                        <span>
                          <i className="ph ph-users mr-1 text-panda-blue"></i>
                          <strong>
                            {clase.inscritos}/{clase.cupoMaximo} Inscritos
                          </strong>{' '}
                          ({clase.ocupacionPorcentaje}% aforo)
                        </span>
                        {clase.asistentes > 0 && (
                          <span className="text-green-700 font-semibold">
                            <i className="ph ph-check-circle mr-1"></i>
                            {clase.asistentes} asistentes marcados
                          </span>
                        )}
                      </div>

                      {/* Barra de ocupación */}
                      <div className="w-full max-w-md h-1.5 bg-gray-100 rounded-full overflow-hidden mt-3">
                        <div
                          className={`h-full rounded-full transition-all ${
                            sinCupo
                              ? 'bg-panda-red'
                              : pocosCupos
                                ? 'bg-amber-500'
                                : 'bg-panda-blue'
                          }`}
                          style={{ width: `${clase.ocupacionPorcentaje}%` }}
                        ></div>
                      </div>

                      <div className="flex flex-wrap gap-2 mt-4">
                        {!isFinalizada && (
                          <button
                            type="button"
                            disabled={sinCupo}
                            onClick={() => setInscribirClase(clase)}
                            className="bg-panda-blue hover:bg-panda-blueHover disabled:opacity-45 disabled:cursor-not-allowed text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-sm flex items-center gap-1.5"
                          >
                            <i className="ph ph-user-plus text-base"></i>
                            <span>
                              {sinCupo
                                ? 'Sin Cupos'
                                : `Inscribir Socio (${clase.cuposDisponibles} libres)`}
                            </span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onOpenInscritosModal(clase)}
                          className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5"
                        >
                          <i className="ph ph-list-bullets text-base"></i>
                          <span>Ver Inscritos ({clase.inscritos})</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <InscribirSocioClaseModal
            clase={inscribirClase}
            fecha={fecha}
            sociosList={sociosList}
            procesando={procesandoInscripcion}
            onClose={() => setInscribirClase(null)}
            onConfirmar={onInscribirSocio}
          />

          <InscritosClaseModal
            isOpen={inscritosModalOpen}
            onClose={() => setInscritosModalOpen(false)}
            data={inscritosData}
            loading={cargandoInscritos}
            procesandoCancelacionId={procesandoCancelacionId}
            onCancelarReserva={onCancelarReserva}
          />
        </div>
      )}
    </div>
  );
}
