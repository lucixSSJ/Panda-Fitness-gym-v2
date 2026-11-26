import ClaseFormModal from './ClaseFormModal';

const CATEGORY_LABELS = {
  funcional: 'Funcional',
  cardio: 'Cardio',
  fuerza: 'Fuerza',
  baile: 'Baile',
  movilidad: 'Movilidad'
};

export default function AdminClasesView({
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
  onRecargar,
  onOpenNew,
  onOpenEdit,
  onSubmit,
  onToggleActivo
}) {
  const activasCount = clases.filter((c) => c.activo).length;
  const inactivasCount = clases.length - activasCount;

  return (
    <div className="admin-view space-y-6 block animate-fade-in">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-gray-900">
            Gestión de Clases Grupales
          </h2>
          <p className="text-xs sm:text-sm text-gray-500">
            Administra horarios, salas, cupos y asigna el entrenador responsable del pase de lista.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={onRecargar}
            disabled={loading}
            className="px-3 py-2.5 rounded-xl bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 text-xs font-semibold flex items-center gap-1.5"
          >
            <i className={`ph ph-arrows-clockwise text-base ${loading ? 'animate-spin' : ''}`}></i>
            <span>Actualizar</span>
          </button>
          <button
            type="button"
            onClick={onOpenNew}
            className="flex-1 sm:flex-none bg-panda-blue hover:bg-panda-blueHover text-white px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md shadow-panda-blue/20 flex items-center justify-center gap-1.5"
          >
            <i className="ph ph-plus-bold text-base"></i>
            <span>Nueva Clase</span>
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'activas', label: `Activas (${activasCount})` },
            { id: 'inactivas', label: `Inactivas (${inactivasCount})` },
            { id: 'todas', label: `Todas (${clases.length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFiltroEstado(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                filtroEstado === tab.id
                  ? 'bg-panda-blue text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}

          <select
            value={filtroCategoria}
            onChange={(e) => setFiltroCategoria(e.target.value)}
            className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-gray-700 outline-none focus:border-panda-blue"
          >
            <option value="todas">Todas las categorías</option>
            {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="relative md:w-64">
          <i className="ph ph-magnifying-glass absolute left-3 top-2.5 text-gray-400 text-sm"></i>
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar clase, entrenador o sala..."
            className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-8 pr-3 py-2 text-xs focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none"
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-panda-red rounded-xl p-4 flex items-center justify-between gap-3">
          <span className="text-xs sm:text-sm font-medium">{error}</span>
          <button
            type="button"
            onClick={onRecargar}
            className="px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-bold"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* Grilla de Clases */}
      {loading && clases.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center text-sm text-gray-500 flex items-center justify-center gap-2">
          <i className="ph ph-spinner animate-spin text-xl text-panda-blue"></i>
          <span>Cargando clases grupales...</span>
        </div>
      ) : clasesFiltradas.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center space-y-2">
          <i className="ph ph-calendar-blank text-4xl text-gray-300"></i>
          <p className="text-sm font-bold text-gray-800">No hay clases para mostrar</p>
          <p className="text-xs text-gray-500">
            Cambia los filtros o crea una nueva clase grupal para que aparezca en Recepción y el Portal del Socio.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {clasesFiltradas.map((clase) => (
            <div
              key={clase.id}
              className={`bg-white rounded-2xl border p-5 shadow-sm flex flex-col justify-between gap-4 transition-all ${
                clase.activo
                  ? 'border-gray-200 hover:border-panda-blue/50 hover:shadow-md'
                  : 'border-gray-200 opacity-70 bg-gray-50/70'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-panda-blue text-xs font-bold">
                    {clase.horaInicio} - {clase.horaFin}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-bold uppercase">
                      {CATEGORY_LABELS[clase.categoria] || clase.categoria}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        clase.activo
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {clase.activo ? 'Activa' : 'Inactiva'}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-gray-900 text-base leading-snug">
                    {clase.nombre}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">{clase.diaSemana}</p>
                </div>

                <div className="space-y-1.5 pt-1 text-xs text-gray-600">
                  <div className="flex items-center gap-2">
                    <i className="ph ph-user-circle text-panda-blue text-base"></i>
                    <span className="font-semibold text-gray-800 truncate">
                      {clase.entrenadorNombre
                        ? `${clase.entrenadorNombre} (Vinculado)`
                        : `${clase.instructor} (Sin cuenta)`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <i className="ph ph-map-pin text-gray-400 text-base"></i>
                    <span>
                      {clase.sala} • {clase.nivel}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <i className="ph ph-users text-gray-400 text-base"></i>
                    <span>
                      Cupo máximo: <strong>{clase.cupoMaximo}</strong> socios
                    </span>
                  </div>
                </div>

                {!clase.entrenadorId && (
                  <div className="text-[11px] bg-amber-50 border border-amber-200 text-amber-800 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                    <i className="ph ph-warning text-sm flex-shrink-0"></i>
                    <span>Asigna un entrenador para habilitar el pase de lista.</span>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onOpenEdit(clase)}
                  className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <i className="ph ph-pencil-simple text-sm"></i>
                  <span>Editar</span>
                </button>

                <button
                  type="button"
                  disabled={togglingId === clase.id}
                  onClick={() => onToggleActivo(clase)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors disabled:opacity-50 ${
                    clase.activo
                      ? 'bg-red-50 hover:bg-red-100 text-panda-red'
                      : 'bg-green-100 hover:bg-green-200 text-green-700'
                  }`}
                >
                  {togglingId === clase.id
                    ? '...'
                    : clase.activo
                      ? 'Desactivar'
                      : 'Activar'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ClaseFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingClaseId={editingClaseId}
        form={form}
        setForm={setForm}
        entrenadores={entrenadores}
        guardando={guardando}
        onSubmit={onSubmit}
      />
    </div>
  );
}
