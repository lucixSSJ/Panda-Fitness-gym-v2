export default function PersonalView({
  openNewPersonalModal,
  busquedaPersonal,
  setBusquedaPersonal,
  filtroRolPersonal,
  setFiltroRolPersonal,
  filtroEstadoPersonal,
  setFiltroEstadoPersonal,
  cargandoPersonal,
  personalFiltrado,
  ROLE_CONFIG,
  setDetailPersonal,
  openEditPersonalModal,
  currentUserId,
  togglingPersonalId,
  handleToggleActivoPersonal
}) {
  return (
    <div className="admin-view space-y-6 block animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-lg font-bold text-gray-900 sm:hidden">Personal y Permisos</h2>
          <p className="text-xs sm:text-sm text-gray-500">
            Usuarios del personal registrados en la base de datos (Administradores,
            Recepcionistas y Entrenadores).
          </p>
        </div>
        <button
          onClick={openNewPersonalModal}
          className="w-full sm:w-auto bg-panda-blue hover:bg-panda-blueHover text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center shadow-md shadow-panda-blue/20"
        >
          <i className="ph ph-user-plus font-bold mr-2"></i> Añadir Usuario
        </button>
      </div>

      {/* Barra de Filtro y Búsqueda de Personal en BD */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <i className="ph ph-magnifying-glass absolute left-3 top-2.5 text-gray-400 text-lg"></i>
          <input
            type="text"
            value={busquedaPersonal}
            onChange={(e) => setBusquedaPersonal(e.target.value)}
            placeholder="Buscar por nombre, apellido, DNI o correo..."
            className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg pl-10 p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Filtro por Estado (Activos por defecto) */}
          <div className="inline-flex items-center bg-gray-100 p-1 rounded-lg">
            {[
              { value: 'Activo', label: 'Activos' },
              { value: 'Inactivo', label: 'Inactivos' },
              { value: 'todos', label: 'Todos' }
            ].map((opt) => {
              const selected = filtroEstadoPersonal === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setFiltroEstadoPersonal(opt.value)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    selected
                      ? opt.value === 'Inactivo'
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

          {/* Selector de Rol */}
          <select
            value={filtroRolPersonal}
            onChange={(e) => setFiltroRolPersonal(e.target.value)}
            aria-label="Filtrar por rol"
            className="bg-gray-50 border border-gray-200 text-gray-700 text-xs font-semibold rounded-lg px-3.5 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all cursor-pointer"
          >
            <option value="todos">Todos los roles</option>
            <option value="Administrador">Administrador</option>
            <option value="Recepcionista">Recepcionista</option>
            <option value="Entrenador">Entrenador</option>
          </select>
        </div>
      </div>

      {cargandoPersonal ? (
        <div className="bg-white rounded-xl p-10 text-center border border-gray-100 shadow-sm">
          <p className="text-sm text-gray-500">
            Cargando personal desde la base de datos...
          </p>
        </div>
      ) : personalFiltrado.length === 0 ? (
        <div className="bg-white rounded-xl p-10 text-center border border-gray-100 shadow-sm">
          <i className="ph ph-users text-4xl text-gray-400 mb-2"></i>
          <p className="text-base font-bold text-gray-800">
            No se encontraron usuarios en la base de datos
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Intenta con otro filtro o añade un nuevo usuario con el botón &quot;Añadir
            Usuario&quot;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {personalFiltrado.map((staff) => {
            const cfg = ROLE_CONFIG[staff.rol] || ROLE_CONFIG.Recepcionista;
            const estadoBadgeClass =
              staff.estado === 'Activo'
                ? 'bg-green-100 text-green-700'
                : 'bg-gray-200 text-gray-600';

            const isActivo = staff.estado === 'Activo';
            const isProtectedAdmin =
              Number(staff.id) === Number(currentUserId) ||
              Number(staff.rol_id) === 1 ||
              String(staff.rol || '').toLowerCase() === 'administrador';
            const isToggling = togglingPersonalId === staff.id;

            return (
              <div
                key={staff.id}
                className={`personal-card bg-white border border-gray-200 rounded-xl p-5 sm:p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${staff.estado === 'Inactivo' ? 'opacity-60' : ''
                  }`}
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center min-w-0">
                      <div
                        className={`w-11 h-11 rounded-full ${cfg.avatarBg} flex items-center justify-center font-bold text-lg flex-shrink-0`}
                      >
                        <i className={`ph ${cfg.icon}`}></i>
                      </div>
                      <div className="ml-3 min-w-0">
                        <h4 className="font-bold text-gray-900 truncate">
                          {staff.nombreCompleto}
                        </h4>
                        <span
                          className={`px-2 py-0.5 ${cfg.badgeClass} rounded text-[10px] font-bold uppercase tracking-wider`}
                        >
                          {staff.rol}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 ${estadoBadgeClass} rounded-full text-[10px] font-semibold`}
                    >
                      {staff.estado}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm text-gray-500 space-y-1.5 mb-5 bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <p>
                      <strong className="text-gray-700">DNI:</strong>{' '}
                      <span className="font-mono">{staff.dni}</span>
                    </p>
                    <p className="truncate">
                      <strong className="text-gray-700">Email:</strong>{' '}
                      <span>{staff.email}</span>
                    </p>
                    <p>
                      <strong className="text-gray-700">Teléfono:</strong>{' '}
                      <span>{staff.telefono}</span>
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 pt-2 border-t border-gray-100">
                  <button
                    onClick={() => setDetailPersonal(staff)}
                    className="flex-1 bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 py-2 rounded-lg text-xs font-semibold flex items-center justify-center transition-colors"
                    title="Ver detalles completos"
                  >
                    <i className="ph ph-eye mr-1.5 text-base"></i> Ver Más
                  </button>
                  <button
                    type="button"
                    disabled={!isActivo}
                    onClick={() => openEditPersonalModal(staff)}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center transition-colors border ${
                      isActivo
                        ? 'bg-blue-50 hover:bg-blue-100 text-panda-blue border-blue-100'
                        : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                    }`}
                    title={isActivo ? 'Editar información' : 'Activa la cuenta para poder editarla'}
                  >
                    <i className="ph ph-pencil-simple mr-1.5 text-base"></i> Editar
                  </button>
                  {isProtectedAdmin ? (
                    <button
                      type="button"
                      disabled
                      className="px-2.5 py-2 rounded-lg text-xs font-semibold bg-gray-100 text-gray-400 border border-gray-200 flex items-center justify-center cursor-not-allowed"
                      title="La cuenta de Administrador no se puede desactivar"
                      aria-label="Cuenta de Administrador protegida"
                    >
                      <i className="ph ph-shield-check text-base"></i>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isToggling}
                      onClick={() => handleToggleActivoPersonal(staff, currentUserId)}
                      className={`px-2.5 py-2 rounded-lg text-xs font-semibold border flex items-center justify-center transition-colors disabled:opacity-50 ${
                        isActivo
                          ? 'bg-red-50 hover:bg-red-100 text-panda-red border-red-100'
                          : 'bg-green-50 hover:bg-green-100 text-green-700 border-green-200'
                      }`}
                      title={isActivo ? 'Desactivar cuenta' : 'Activar cuenta'}
                      aria-label={isActivo ? 'Desactivar cuenta' : 'Activar cuenta'}
                    >
                      <i
                        className={`ph text-base ${
                          isToggling
                            ? 'ph-spinner animate-spin'
                            : isActivo
                              ? 'ph-power'
                              : 'ph-check-circle'
                        }`}
                      ></i>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

