export default function PlanesView({
  planes,
  planesFiltrados,
  filtroEstadoPlan,
  setFiltroEstadoPlan,
  busquedaPlan,
  setBusquedaPlan,
  cargandoPlanes,
  cargarPlanesDesdeBD,
  openNewPlanModal,
  handleToggleActivoPlan,
  togglingPlanId,
  openEditPlanModal
}) {
  return (
    <div className="admin-view space-y-6 block animate-fade-in">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-lg font-bold text-gray-900 sm:hidden">
            Planes &amp; Membresías
          </h2>
          <p className="text-xs sm:text-sm text-gray-500">
            Catálogo de membresías y configuración de acceso al gimnasio registrado en la base de datos.
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={cargarPlanesDesdeBD}
            disabled={cargandoPlanes}
            className="p-2.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition-colors shadow-sm"
            title="Recargar planes desde la base de datos"
          >
            <i
              className={`ph ph-arrows-clockwise text-base ${
                cargandoPlanes ? 'animate-spin text-panda-blue' : ''
              }`}
            ></i>
          </button>
          <button
            type="button"
            onClick={openNewPlanModal}
            className="flex-1 sm:flex-initial bg-panda-blue hover:bg-panda-blueHover text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center shadow-md shadow-panda-blue/20"
          >
            <i className="ph ph-plus font-bold mr-2"></i> Nuevo Plan
          </button>
        </div>
      </div>

      {/* Barra de Búsqueda y Filtro por Estado (Activos por defecto) */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <i className="ph ph-magnifying-glass absolute left-3 top-2.5 text-gray-400 text-lg"></i>
          <input
            type="text"
            value={busquedaPlan}
            onChange={(e) => setBusquedaPlan(e.target.value)}
            placeholder="Buscar plan por nombre o descripción..."
            className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg pl-10 p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
          />
        </div>

        <div className="inline-flex items-center bg-gray-100 p-1 rounded-lg self-start sm:self-auto">
          {[
            { value: 'activos', label: 'Activos' },
            { value: 'inactivos', label: 'Inactivos' },
            { value: 'todos', label: 'Todos' }
          ].map((opt) => {
            const selected = filtroEstadoPlan === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFiltroEstadoPlan(opt.value)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  selected
                    ? opt.value === 'inactivos'
                      ? 'bg-gray-700 text-white shadow-sm'
                      : 'bg-panda-blue text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grilla de Tarjetas de Planes */}
      {cargandoPlanes && planes.length === 0 ? (
        <div className="bg-white rounded-xl p-10 text-center border border-gray-100 shadow-sm">
          <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
            <i className="ph ph-spinner animate-spin text-xl text-panda-blue"></i>
            <span>Cargando planes desde la base de datos...</span>
          </div>
        </div>
      ) : planesFiltrados.length === 0 ? (
        <div className="bg-white rounded-xl p-10 text-center border border-gray-100 shadow-sm">
          <i className="ph ph-ticket text-4xl text-gray-300 mb-2"></i>
          <p className="text-base font-bold text-gray-800">
            {planes.length === 0
              ? 'No hay planes registrados en la base de datos'
              : 'No se encontraron planes con los filtros aplicados'}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {planes.length === 0
              ? 'Crea el primer plan de membresía para habilitar ventas y registros.'
              : 'Prueba cambiando el filtro de estado o el término de búsqueda.'}
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            {planes.length > 0 && filtroEstadoPlan !== 'todos' && (
              <button
                type="button"
                onClick={() => {
                  setFiltroEstadoPlan('todos');
                  setBusquedaPlan('');
                }}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
              >
                Ver todos los planes
              </button>
            )}
            <button
              type="button"
              onClick={openNewPlanModal}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-panda-blue hover:bg-panda-blueHover text-white transition-colors"
            >
              + Crear nuevo plan
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {planesFiltrados.map((plan) => {
            const duracionDias = Number(plan.duracion_dias || 30);
            const duracionTexto = duracionDias === 1 ? '1 Día' : `${duracionDias} Días`;
            const isActivo = Boolean(plan.activo);
            const isToggling = togglingPlanId === plan.id;

            return (
              <div
                key={plan.id}
                className={`bg-white border border-gray-200 rounded-xl p-5 sm:p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${
                  !isActivo ? 'opacity-65' : ''
                }`}
              >
                <div>
                  {/* Cabecera: Ícono + Nombre + Estado */}
                  <div className="flex justify-between items-start gap-2 mb-4">
                    <div className="flex items-center min-w-0">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${
                          isActivo
                            ? 'bg-blue-50 text-panda-blue'
                            : 'bg-gray-100 text-gray-400'
                        }`}
                      >
                        <i className="ph-fill ph-ticket"></i>
                      </div>
                      <div className="ml-3 min-w-0">
                        <h4 className="font-bold text-gray-900 truncate" title={plan.nombre}>
                          {plan.nombre}
                        </h4>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-panda-blue rounded text-[10px] font-bold uppercase tracking-wider mt-0.5">
                          <i className="ph ph-calendar-blank text-xs"></i>
                          {duracionTexto}
                        </span>
                      </div>
                    </div>

                    {isActivo ? (
                      <span className="inline-flex items-center px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-[10px] font-bold flex-shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5"></span>
                        Activo
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-1 bg-gray-200 text-gray-600 rounded-full text-[10px] font-bold flex-shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-400 mr-1.5"></span>
                        Inactivo
                      </span>
                    )}
                  </div>

                  {/* Precio destacado */}
                  <div className="bg-gray-50 border border-gray-100 rounded-xl p-3.5 mb-4 flex items-baseline justify-between">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                        Tarifa del Plan
                      </p>
                      <p className="text-2xl font-black text-gray-900 mt-0.5">
                        S/ {Number(plan.precio || 0).toFixed(2)}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-gray-500">
                      / {duracionTexto.toLowerCase()}
                    </span>
                  </div>

                  {/* Descripción */}
                  <div className="mb-5 min-h-[44px]">
                    {plan.descripcion ? (
                      <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                        {plan.descripcion}
                      </p>
                    ) : (
                      <p className="text-xs text-gray-400 italic">
                        Sin descripción registrada para este plan.
                      </p>
                    )}
                  </div>
                </div>

                {/* Acciones */}
                <div className="flex gap-2 pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => openEditPlanModal(plan)}
                    className="flex-1 bg-blue-50 hover:bg-blue-100 text-panda-blue border border-blue-100 py-2 rounded-lg text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer"
                    title="Editar plan"
                  >
                    <i className="ph ph-pencil-simple mr-1.5 text-base"></i> Editar
                  </button>

                  <button
                    type="button"
                    disabled={isToggling}
                    onClick={() => handleToggleActivoPlan(plan)}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold border flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 ${
                      isActivo
                        ? 'bg-red-50 hover:bg-red-100 text-panda-red border-red-100'
                        : 'bg-green-50 hover:bg-green-100 text-green-700 border-green-200'
                    }`}
                    title={isActivo ? 'Desactivar plan' : 'Activar plan'}
                  >
                    <i
                      className={`ph mr-1.5 text-base ${
                        isToggling
                          ? 'ph-spinner animate-spin'
                          : isActivo
                            ? 'ph-power'
                            : 'ph-check-circle'
                      }`}
                    ></i>
                    <span>{isActivo ? 'Desactivar' : 'Activar'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
