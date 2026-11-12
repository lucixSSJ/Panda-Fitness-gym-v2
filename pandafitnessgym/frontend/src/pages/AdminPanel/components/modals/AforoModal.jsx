export default function AforoModal({
  aforoModalOpen,
  setAforoModalOpen,
  aforoEstilo,
  aforoPorcentaje,
  aforoActual,
  aforoLibres,
  aforoMax,
  aforoSearch,
  setAforoSearch,
  sociosEnSalaFiltrados,
  triggerToast
}) {
  if (!aforoModalOpen) return null;

  return (
    <div
      id="modal-aforo"
      onClick={(e) => {
        if (e.target === e.currentTarget) setAforoModalOpen(false);
      }}
      className="fixed inset-0 z-50 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-aforo-title"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full overflow-hidden border border-gray-100 flex flex-col max-h-[90vh] transform transition-all">
        {/* Header del Modal */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/70 flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
              <i className="ph ph-users-three text-2xl"></i>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 id="modal-aforo-title" className="text-base sm:text-lg font-bold text-gray-900">
                  Control de Aforo — Socios en Sala
                </h3>
                <span
                  id="modal-aforo-estado-badge"
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${aforoEstilo.badgeClass}`}
                >
                  {aforoEstilo.label} ({aforoPorcentaje}%)
                </span>
              </div>
              <p className="text-xs text-gray-500">
                Boceto visual con datos de prueba (sin conexión a base de datos)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAforoModalOpen(false)}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Cerrar modal de aforo"
          >
            <i className="ph ph-x text-xl"></i>
          </button>
        </div>

        {/* Cuerpo del Modal */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Resumen de Aforo */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100">
              <p className="text-xs font-medium text-gray-500">En Sala Ahora</p>
              <p id="modal-aforo-en-sala" className="text-2xl font-bold text-gray-900 mt-0.5">
                {aforoActual}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100">
              <p className="text-xs font-medium text-gray-500">Cupos Libres</p>
              <p
                id="modal-aforo-libres"
                className={`text-2xl font-bold mt-0.5 ${aforoEstilo.libresClass}`}
              >
                {aforoLibres}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100">
              <p className="text-xs font-medium text-gray-500">Aforo Máximo</p>
              <p id="modal-aforo-capacidad" className="text-2xl font-bold text-gray-700 mt-0.5">
                {aforoMax}
              </p>
            </div>
          </div>

          {/* Barra informativa + Buscador */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-blue-50/70 border border-blue-100 rounded-xl">
            <span className="text-xs font-medium text-blue-800 flex items-center">
              <i className="ph ph-info mr-1.5 text-base"></i>
              Listado de ejemplo de socios con ingreso confirmado en sala
            </span>
            <div className="relative w-full sm:w-60">
              <i className="ph ph-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
              <input
                type="text"
                id="aforo-search-input"
                value={aforoSearch}
                onChange={(e) => setAforoSearch(e.target.value)}
                placeholder="Buscar por nombre o DNI..."
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>
          </div>

          {/* Tabla de Socios en Sala */}
          <div className="border border-gray-100 rounded-xl overflow-hidden max-h-72 overflow-y-auto">
            <table className="min-w-full divide-y divide-gray-100 text-sm">
              <thead className="bg-gray-50 sticky top-0 z-10">
                <tr>
                  <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Socio
                  </th>
                  <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    DNI
                  </th>
                  <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Hora Entrada
                  </th>
                  <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Tiempo
                  </th>
                  <th className="px-4 py-2.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Acción
                  </th>
                </tr>
              </thead>
              <tbody id="aforo-socios-tbody" className="bg-white divide-y divide-gray-100">
                {sociosEnSalaFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-xs text-gray-500">
                      No se encontraron socios de prueba que coincidan con la búsqueda.
                    </td>
                  </tr>
                ) : (
                  sociosEnSalaFiltrados.map((socio) => (
                    <tr key={socio.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="px-4 py-2.5 font-medium text-gray-900 whitespace-nowrap">
                        {socio.nombre}
                      </td>
                      <td className="px-4 py-2.5 text-gray-500 font-mono text-xs whitespace-nowrap">
                        {socio.dni}
                      </td>
                      <td className="px-4 py-2.5 text-gray-600 text-xs whitespace-nowrap">
                        {socio.horaEntrada}
                      </td>
                      <td className="px-4 py-2.5 text-xs whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 font-medium">
                          {socio.minutos} min
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            triggerToast(
                              'Vista de Prototipo',
                              'El registro de salida aún no está conectado a la base de datos.'
                            )
                          }
                          className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 border border-red-100 transition-colors"
                        >
                          <i className="ph ph-sign-out mr-1"></i> Registrar Salida
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer del Modal */}
        <div className="px-6 py-3.5 bg-gray-50 border-t border-gray-100 flex items-center justify-between flex-shrink-0">
          <span className="text-xs text-gray-500">
            Prototipo visual de aforo en sala (datos ficticios).
          </span>
          <button
            type="button"
            onClick={() => setAforoModalOpen(false)}
            className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white text-xs font-medium rounded-lg transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

