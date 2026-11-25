function getInitials(nameStr) {
  if (!nameStr) return 'SO';
  return nameStr
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();
}

export default function SociosCrmView({
  sociosList,
  filteredCrmSocios,
  cargandoSocios,
  errorSocios,
  crmSearchQuery,
  setCrmSearchQuery,
  crmStatusFilter,
  setCrmStatusFilter,
  onRecargarSocios,
  openNuevoSocioModal,
  openCobroSocioPOS,
  showToast
}) {
  const totalActivos = sociosList.filter((s) => s.estado === 'Activo').length;
  const totalVencidos = sociosList.filter((s) => s.estado === 'Vencido').length;

  return (
    <div id="view-crm" className="rec-view space-y-6 block animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-lg font-bold text-gray-900 sm:hidden">Socios Registrados</h2>
          <p className="text-xs sm:text-sm text-gray-500">
            Gestión de membresías, estado de pagos y datos de contacto registrados en la base de datos.
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={onRecargarSocios}
            disabled={cargandoSocios}
            className="p-2.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition-colors shadow-sm disabled:opacity-50"
            title="Recargar socios desde la base de datos"
          >
            <i
              className={`ph ph-arrows-clockwise text-base ${
                cargandoSocios ? 'animate-spin text-panda-blue' : ''
              }`}
            ></i>
          </button>
          <button
            type="button"
            onClick={openNuevoSocioModal}
            className="flex-1 sm:flex-initial bg-panda-blue hover:bg-panda-blueHover text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center shadow-md shadow-panda-blue/20"
          >
            <i className="ph ph-user-plus font-bold mr-2"></i> Nuevo Socio
          </button>
        </div>
      </div>

      {/* Buscador y Filtros */}
      <div className="bg-white p-3 sm:p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="relative flex-1">
          <i className="ph ph-magnifying-glass absolute left-3.5 top-3 text-gray-400 text-lg"></i>
          <input
            type="text"
            value={crmSearchQuery}
            onChange={(e) => setCrmSearchQuery(e.target.value)}
            placeholder="Buscar por DNI, nombres, correo, teléfono o plan..."
            className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg pl-10 pr-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'todos', label: `Todos (${sociosList.length})` },
            { id: 'Activo', label: `Activos (${totalActivos})` },
            { id: 'Vencido', label: `Vencidos (${totalVencidos})` }
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setCrmStatusFilter(f.id)}
              className={`crm-status-filter px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                crmStatusFilter === f.id
                  ? 'bg-panda-blue text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla de Socios */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                <th className="p-4 font-semibold">Socio / DNI</th>
                <th className="p-4 font-semibold">Plan Actual</th>
                <th className="p-4 font-semibold">Fecha Vencimiento</th>
                <th className="p-4 font-semibold">Estado</th>
                <th className="p-4 font-semibold text-right">Acciones de Mostrador</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-gray-100">
              {cargandoSocios && sociosList.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-10 text-center text-gray-500">
                    <div className="flex items-center justify-center gap-2">
                      <i className="ph ph-spinner animate-spin text-xl text-panda-blue"></i>
                      <span>Cargando socios desde la base de datos...</span>
                    </div>
                  </td>
                </tr>
              ) : errorSocios && sociosList.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-10 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <i className="ph ph-warning-circle text-3xl text-panda-red"></i>
                      <p className="text-sm font-bold text-gray-800">
                        No se pudo cargar la lista de socios
                      </p>
                      <p className="text-xs text-gray-500">{errorSocios}</p>
                      <button
                        type="button"
                        onClick={onRecargarSocios}
                        className="mt-2 px-4 py-2 rounded-lg bg-panda-blue hover:bg-panda-blueHover text-white text-xs font-semibold transition-colors"
                      >
                        Reintentar
                      </button>
                    </div>
                  </td>
                </tr>
              ) : filteredCrmSocios.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-10 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <i className="ph ph-users text-4xl text-gray-300"></i>
                      <p className="text-sm font-bold text-gray-800">
                        {sociosList.length === 0
                          ? 'Aún no hay socios registrados en la base de datos'
                          : 'No se encontraron socios con esos filtros'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {sociosList.length === 0
                          ? 'Registra tu primer socio usando el botón "Nuevo Socio".'
                          : 'Intenta cambiar el estado o limpiar el buscador.'}
                      </p>
                      {sociosList.length === 0 ? (
                        <button
                          type="button"
                          onClick={openNuevoSocioModal}
                          className="mt-2 px-4 py-2 rounded-lg bg-panda-blue hover:bg-panda-blueHover text-white text-xs font-semibold transition-colors"
                        >
                          + Registrar primer socio
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setCrmSearchQuery('');
                            setCrmStatusFilter('todos');
                          }}
                          className="mt-2 text-xs font-semibold text-panda-blue hover:underline"
                        >
                          Limpiar filtros
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredCrmSocios.map((socio) => {
                  const isVencido = socio.estado === 'Vencido';
                  const planName = socio.plan || 'Sin plan';
                  const isPro = planName.toLowerCase().includes('pro');
                  const precioPlan = Number(socio.precioPlan || (isPro ? 149.0 : 99.0));

                  return (
                    <tr
                      key={socio.id || socio.dni}
                      className={`hover:bg-gray-50 transition-colors crm-row ${
                        isVencido ? 'bg-red-50/40' : ''
                      }`}
                    >
                      <td className="p-4">
                        <div className="flex items-center">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border flex-shrink-0 ${
                              isVencido
                                ? 'bg-red-50 text-panda-red border-red-200'
                                : 'bg-blue-50 text-panda-blue border-blue-100'
                            }`}
                          >
                            {getInitials(socio.nombre)}
                          </div>
                          <div className="ml-3 min-w-0">
                            <p className="font-bold text-gray-900 truncate">{socio.nombre}</p>
                            <p className="text-xs text-gray-500">
                              DNI: <span className="font-mono">{socio.dni}</span> • {socio.telefono}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 font-medium text-gray-900">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            planName === 'Sin plan'
                              ? 'bg-gray-100 text-gray-600'
                              : isPro
                                ? 'bg-blue-100 text-panda-blue'
                                : 'bg-purple-100 text-purple-700'
                          }`}
                        >
                          {planName}
                        </span>
                      </td>
                      <td
                        className={`p-4 ${
                          isVencido ? 'text-panda-red font-bold' : 'text-gray-600'
                        }`}
                      >
                        {socio.vencimiento}
                      </td>
                      <td className="p-4">
                        {isVencido ? (
                          <span className="px-2.5 py-1 bg-red-100 text-panda-red rounded-full text-xs font-bold">
                            Vencido
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                            Activo
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right space-x-1">
                        {isVencido ? (
                          <button
                            type="button"
                            onClick={() =>
                              openCobroSocioPOS(
                                socio.nombre,
                                `${planName === 'Sin plan' ? 'Plan Pro Panda' : planName} (1 Mes)`,
                                precioPlan || 149.0
                              )
                            }
                            className="bg-panda-blue hover:bg-panda-blueHover text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm"
                            title="Renovar ahora en POS"
                          >
                            Renovar Plan
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                openCobroSocioPOS(socio.nombre, `${planName} (1 Mes)`, precioPlan)
                              }
                              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                              title="Cobro en POS"
                            >
                              Cobrar POS
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                showToast(
                                  'Socio Congelado',
                                  `Se aplicó congelamiento temporal a ${socio.nombre}.`
                                )
                              }
                              className="p-1.5 text-gray-400 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-colors"
                              title="Congelar días"
                            >
                              <i className="ph ph-snowflake text-lg"></i>
                            </button>
                          </>
                        )}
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
