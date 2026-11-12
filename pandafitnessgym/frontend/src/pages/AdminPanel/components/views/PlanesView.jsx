export default function PlanesView({
  planes,
  cargandoPlanes,
  cargarPlanesDesdeBD,
  openNewPlanModal,
  handleToggleActivoPlan,
  togglingPlanId,
  openEditPlanModal
}) {
  return (
    <div className="admin-view space-y-6 block animate-fade-in">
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
            onClick={cargarPlanesDesdeBD}
            disabled={cargandoPlanes}
            className="p-2.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition-colors shadow-sm"
            title="Recargar planes desde la base de datos"
          >
            <i className={`ph ph-arrows-clockwise text-base ${cargandoPlanes ? 'animate-spin text-panda-blue' : ''}`}></i>
          </button>
          <button
            onClick={openNewPlanModal}
            className="flex-1 sm:flex-initial bg-panda-blue hover:bg-panda-blueHover text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center shadow-md shadow-panda-blue/20"
          >
            <i className="ph ph-plus font-bold mr-2"></i> Nuevo Plan
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                <th className="p-4 font-semibold">Nombre del plan</th>
                <th className="p-4 font-semibold">Duración</th>
                <th className="p-4 font-semibold">Precio</th>
                <th className="p-4 font-semibold">Descripción</th>
                <th className="p-4 font-semibold">Estado</th>
                <th className="p-4 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-gray-100">
              {cargandoPlanes && planes.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-500">
                    <div className="flex items-center justify-center gap-2">
                      <i className="ph ph-spinner animate-spin text-xl text-panda-blue"></i>
                      <span>Cargando planes desde la base de datos...</span>
                    </div>
                  </td>
                </tr>
              ) : planes.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <i className="ph ph-ticket text-3xl text-gray-300"></i>
                      <span>No hay planes registrados en la base de datos.</span>
                      <button
                        onClick={openNewPlanModal}
                        className="mt-1 text-xs font-semibold text-panda-blue hover:underline"
                      >
                        + Crear el primer plan
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                planes.map((plan) => {
                  const duracionTexto =
                    Number(plan.duracion_dias) === 1
                      ? '1 Día'
                      : `${plan.duracion_dias || 30} Días`;
                  const isActivo = Boolean(plan.activo);

                  return (
                    <tr
                      key={plan.id}
                      className={`hover:bg-gray-50 transition-colors ${!isActivo ? 'bg-gray-50/40 opacity-75' : ''
                        }`}
                    >
                      <td className="p-4 font-medium text-gray-900">{plan.nombre}</td>
                      <td className="p-4 text-gray-600">{duracionTexto}</td>
                      <td className="p-4 text-gray-900 font-semibold">
                        S/ {Number(plan.precio || 0).toFixed(2)}
                      </td>
                      <td className="p-4 text-gray-500 text-xs max-w-xs">
                        {plan.descripcion ? (
                          <span>{plan.descripcion}</span>
                        ) : (
                          <span className="text-gray-400 italic">Sin descripción</span>
                        )}
                      </td>
                      <td className="p-4">
                        {isActivo ? (
                          <span className="inline-flex items-center px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5"></span>
                            Activo
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-1 bg-gray-200 text-gray-600 rounded-full text-xs font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-gray-400 mr-1.5"></span>
                            Inactivo
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Opción Activo/Inactivo */}
                          <button
                            onClick={() => handleToggleActivoPlan(plan)}
                            disabled={togglingPlanId === plan.id}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors border ${isActivo
                                ? 'text-amber-700 bg-amber-50 hover:bg-amber-100 border-amber-200'
                                : 'text-green-700 bg-green-50 hover:bg-green-100 border-green-200'
                              }`}
                            title={isActivo ? 'Desactivar plan' : 'Activar plan'}
                          >
                            {togglingPlanId === plan.id ? (
                              <i className="ph ph-spinner animate-spin text-sm"></i>
                            ) : (
                              <i
                                className={`ph ${isActivo ? 'ph-power' : 'ph-check-circle'
                                  } text-sm`}
                              ></i>
                            )}
                            <span>{isActivo ? 'Desactivar' : 'Activar'}</span>
                          </button>

                          {/* Opción Editar */}
                          <button
                            onClick={() => openEditPlanModal(plan)}
                            className="px-2.5 py-1.5 text-panda-blue bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-semibold"
                            title="Editar plan"
                          >
                            <i className="ph ph-pencil-simple text-sm"></i>
                            <span>Editar</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

