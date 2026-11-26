import { useState } from 'react';

function getInitials(nameStr) {
  if (!nameStr) return 'PF';
  return nameStr
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();
}

function formatHour(isoStr) {
  if (!isoStr) return '-';
  return new Date(isoStr).toLocaleTimeString('es-PE', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

function formatElapsed(isoStr) {
  if (!isoStr) return '';
  const diffMin = Math.max(0, Math.floor((Date.now() - new Date(isoStr).getTime()) / 60000));
  if (diffMin < 1) return 'Hace un momento';
  if (diffMin < 60) return `Hace ${diffMin} min`;
  const hrs = Math.floor(diffMin / 60);
  const mins = diffMin % 60;
  return `Hace ${hrs}h ${mins}m`;
}

function SocioAvatar({ src, name, tone = 'blue', size = 'md' }) {
  const sizeCls =
    size === 'lg'
      ? 'w-28 h-28 sm:w-32 sm:h-32 text-3xl'
      : size === 'sm'
        ? 'w-10 h-10 text-xs'
        : 'w-12 h-12 sm:w-14 sm:h-14 text-base';

  const toneCls = {
    green: 'bg-green-100 text-green-700 border-green-400',
    red: 'bg-red-100 text-panda-red border-red-400',
    amber: 'bg-amber-100 text-amber-800 border-amber-400',
    blue: 'bg-blue-50 text-panda-blue border-blue-200'
  }[tone] || 'bg-blue-50 text-panda-blue border-blue-200';

  if (src) {
    return (
      <img
        src={src}
        alt={name || 'Socio'}
        className={`${sizeCls} rounded-full object-cover border-2 flex-shrink-0 shadow-sm ${toneCls}`}
      />
    );
  }

  return (
    <div
      className={`${sizeCls} rounded-full border-2 flex items-center justify-center font-black flex-shrink-0 shadow-sm ${toneCls}`}
      aria-label={name || 'Socio'}
    >
      {getInitials(name)}
    </div>
  );
}

export default function ControlAccesoView({
  resumen,
  capacidadPorcentaje,
  enSala,
  enSalaByUsuarioId,
  movimientosHoy,
  loadingResumen,
  errorResumen,
  onRecargarResumen,
  searchQuery,
  setSearchQuery,
  searchStatus,
  searchMatches,
  selectedSocio,
  monitorState,
  procesandoAcceso,
  procesandoSalidaId,
  onSearchSubmit,
  onSelectMatchSocio,
  onRegistrarIngreso,
  onRegistrarSalida,
  onResetSearch,
  onClearSearchInput,
  onResetMonitor,
  onRenovarSocio,
  onRegistrarNuevoSocioConPreFill
}) {
  const [leftTab, setLeftTab] = useState('movimientos'); // 'movimientos' | 'en_sala'

  const selectedAsistenciaActiva = selectedSocio
    ? enSalaByUsuarioId.get(selectedSocio.id) || null
    : null;

  return (
    <div id="view-accesos" className="rec-view space-y-6 block animate-fade-in">
      {/* Error con reintento */}
      {errorResumen && (
        <div className="bg-red-50 border border-red-200 text-panda-red rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm font-medium">
            <i className="ph ph-warning-circle text-xl flex-shrink-0"></i>
            <span>{errorResumen}</span>
          </div>
          <button
            type="button"
            onClick={onRecargarResumen}
            className="px-3.5 py-1.5 rounded-lg bg-white border border-red-200 text-panda-red text-xs font-bold hover:bg-red-100 transition-colors self-start sm:self-auto"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* KPIs Reales de Recepción (100% BD) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs sm:text-sm font-medium text-gray-500">Ingresos Hoy</p>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                {loadingResumen ? '...' : resumen.ingresosHoy}
              </h3>
            </div>
            <div className="p-2 bg-green-50 rounded-lg text-green-600">
              <i className="ph ph-user-check text-xl sm:text-2xl"></i>
            </div>
          </div>
          <p className="text-xs text-green-600 mt-2 font-medium flex items-center">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5 animate-pulse"></span>
            Asistencias registradas hoy
          </p>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs sm:text-sm font-medium text-gray-500">Aforo Actual en Sala</p>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                {loadingResumen ? '...' : `${resumen.aforoActual} / ${resumen.maxCapacidad}`}
              </h3>
            </div>
            <div className="p-2 bg-blue-50 rounded-lg text-panda-blue">
              <i className="ph ph-users text-xl sm:text-2xl"></i>
            </div>
          </div>
          <div className="mt-2">
            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  capacidadPorcentaje >= 90
                    ? 'bg-panda-red'
                    : capacidadPorcentaje >= 70
                      ? 'bg-amber-500'
                      : 'bg-panda-blue'
                }`}
                style={{ width: `${capacidadPorcentaje}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 mt-1 font-medium">
              Capacidad al {capacidadPorcentaje}%
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs sm:text-sm font-medium text-gray-500">Membresías Vencidas</p>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                {loadingResumen ? '...' : resumen.sociosVencidos}
              </h3>
            </div>
            <div className="p-2 bg-red-50 rounded-lg text-panda-red">
              <i className="ph ph-warning-circle text-xl sm:text-2xl"></i>
            </div>
          </div>
          <p className="text-xs text-panda-red mt-2 font-medium">
            Socios pendientes de renovación
          </p>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs sm:text-sm font-medium text-gray-500">Caja del Día</p>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                {loadingResumen ? '...' : `S/ ${Number(resumen.ventaMostradorTurno || 0).toFixed(2)}`}
              </h3>
            </div>
            <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
              <i className="ph ph-cash-register text-xl sm:text-2xl"></i>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2 font-medium">
            Membresías + ventas de tienda hoy
          </p>
        </div>
      </div>

      {/* MÓDULO DE ESCANEO / CONSULTA RÁPIDA (DNI, CÓDIGO QR USB, CÓDIGO SOCIO O NOMBRE) */}
      <div className="bg-white dark:bg-[#18181B] rounded-2xl border border-gray-200 dark:border-[#27272A] shadow-sm p-4 sm:p-5 transition-all">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          {/* Columna Izquierda: Input y Botón Consultar */}
          <div className="md:col-span-5 lg:col-span-4 flex flex-col justify-between space-y-3">
            <div>
              <label
                htmlFor="input-dni-search"
                className="block font-bold text-gray-900 dark:text-white text-sm sm:text-base mb-1"
              >
                Escanear DNI, código o nombre
              </label>
              <p className="text-[11px] text-gray-500 mb-2">
                Acepta lector USB (`PANDA-SOCIO-DNI`, `PF-0001`), DNI de 8 dígitos o búsqueda por nombre.
              </p>
              <div className="relative">
                <input
                  type="text"
                  id="input-dni-search"
                  placeholder="DNI, PANDA-SOCIO-... o nombre"
                  autoComplete="off"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') onSearchSubmit();
                  }}
                  className="w-full bg-white dark:bg-[#141416] border border-gray-300 dark:border-[#333338] text-gray-900 dark:text-white text-sm rounded-xl pl-3.5 pr-8 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all shadow-sm"
                />
                {searchQuery.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={onClearSearchInput}
                    className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-0.5"
                    aria-label="Limpiar búsqueda"
                  >
                    <i className="ph ph-x-circle text-lg"></i>
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={procesandoAcceso}
              onClick={onSearchSubmit}
              className="w-full bg-[#3F444E] hover:bg-[#2F333B] disabled:opacity-60 dark:bg-[#2D3139] dark:hover:bg-[#383D47] text-white py-2.5 sm:py-3 rounded-xl font-bold text-sm shadow-md active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              {procesandoAcceso ? (
                <>
                  <i className="ph ph-spinner animate-spin text-base"></i>
                  <span>Validando acceso...</span>
                </>
              ) : (
                <>
                  <i className="ph ph-magnifying-glass font-bold text-base"></i>
                  <span>Consultar / Validar</span>
                </>
              )}
            </button>
          </div>

          {/* Columna Derecha: Panel de resultado */}
          <div
            id="panel-reserva-display"
            className={`md:col-span-7 lg:col-span-8 bg-gray-50/70 dark:bg-[#151518] rounded-xl border border-gray-200/80 dark:border-[#27272A] border-l-4 ${
              searchStatus === 'notfound' ||
              (searchStatus === 'found' && selectedSocio?.estado !== 'Activo')
                ? 'border-l-panda-red'
                : selectedAsistenciaActiva
                  ? 'border-l-amber-500'
                  : 'border-l-[#008060]'
            } p-4 sm:p-5 flex flex-col justify-center min-h-[148px] transition-all relative`}
          >
            {/* Estado 1: Vacío */}
            {searchStatus === 'empty' && (
              <div className="block space-y-1.5">
                <h4 className="font-bold text-gray-900 dark:text-white text-sm sm:text-base">
                  Listo para consultar o escanear.
                </h4>
                <div className="h-px bg-gray-200 dark:bg-[#27272A] w-full my-2"></div>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                  Si ingresas un <strong>DNI de 8 dígitos</strong> o escaneas un código{' '}
                  <code className="text-xs bg-gray-200/70 px-1.5 py-0.5 rounded">PANDA-SOCIO-...</code>,
                  el ingreso se valida automáticamente. Si escribes un nombre, te mostramos las coincidencias.
                </p>
              </div>
            )}

            {/* Estado 2: Múltiples coincidencias (ej. escribir "fran") */}
            {searchStatus === 'multiple' && (
              <div className="animate-fade-in space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-bold text-gray-900 text-xs sm:text-sm">
                    Se encontraron {searchMatches.length} socios. Selecciona uno:
                  </h4>
                  <button
                    type="button"
                    onClick={onResetSearch}
                    className="text-xs font-semibold text-gray-500 hover:text-gray-800"
                  >
                    Cancelar
                  </button>
                </div>
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {searchMatches.map((socio) => {
                    const estaEnSala = enSalaByUsuarioId.has(socio.id);
                    const activo = socio.estado === 'Activo';
                    return (
                      <button
                        key={socio.id}
                        type="button"
                        onClick={() => onSelectMatchSocio(socio)}
                        className="w-full text-left flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white border border-gray-200 hover:border-panda-blue hover:bg-blue-50/30 transition-all"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <SocioAvatar
                            src={socio.foto}
                            name={socio.nombre}
                            tone={estaEnSala ? 'amber' : activo ? 'green' : 'red'}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                              {socio.nombre}
                            </p>
                            <p className="text-[11px] text-gray-500 truncate">
                              DNI: {socio.dni} • {socio.plan}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase flex-shrink-0 ${
                            estaEnSala
                              ? 'bg-amber-100 text-amber-800'
                              : activo
                                ? 'bg-green-100 text-green-700'
                                : 'bg-red-100 text-panda-red'
                          }`}
                        >
                          {estaEnSala ? 'En Sala' : activo ? 'Activo' : 'Vencido'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Estado 3: Socio Encontrado */}
            {searchStatus === 'found' && selectedSocio && (
              <div className="animate-fade-in w-full">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <SocioAvatar
                      src={selectedSocio.foto}
                      name={selectedSocio.nombre}
                      tone={
                        selectedAsistenciaActiva
                          ? 'amber'
                          : selectedSocio.estado === 'Activo'
                            ? 'green'
                            : 'red'
                      }
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-bold text-gray-900 dark:text-white text-sm sm:text-base truncate">
                          {selectedSocio.nombre}
                        </h4>
                        {selectedAsistenciaActiva ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">
                            Ya en Sala ({formatHour(selectedAsistenciaActiva.horaEntrada)})
                          </span>
                        ) : selectedSocio.estado === 'Activo' ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-green-100 text-green-700 border border-green-200">
                            Membresía Activa
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-red-100 text-panda-red border border-red-200">
                            Membresía Vencida
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                        DNI: {selectedSocio.dni} • {selectedSocio.codigoSocio || `PF-${selectedSocio.id}`} •{' '}
                        {selectedSocio.plan} • Vence: {selectedSocio.vencimiento}
                      </p>
                      <div
                        className={`mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                          selectedAsistenciaActiva
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : selectedSocio.estado === 'Activo'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-red-50 text-panda-red border border-red-200'
                        }`}
                      >
                        <i className="ph ph-calendar-check text-sm"></i>
                        <span>
                          {selectedAsistenciaActiva
                            ? `Ingresó a las ${formatHour(selectedAsistenciaActiva.horaEntrada)} • ${formatElapsed(selectedAsistenciaActiva.horaEntrada)}`
                            : selectedSocio.estado === 'Activo'
                              ? selectedSocio.reserva
                              : 'Acceso Restringido • Membresía no regularizada'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Acciones inteligentes para el socio */}
                  <div className="flex flex-wrap items-center gap-2 flex-shrink-0 w-full sm:w-auto pt-2 sm:pt-0">
                    {selectedAsistenciaActiva ? (
                      <button
                        type="button"
                        disabled={procesandoSalidaId === selectedAsistenciaActiva.asistenciaId}
                        onClick={() =>
                          onRegistrarSalida(
                            selectedAsistenciaActiva.asistenciaId,
                            selectedSocio.nombre
                          )
                        }
                        className="flex-1 sm:flex-none bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md active:scale-95 transition-all flex items-center justify-center gap-2"
                      >
                        <i className="ph ph-sign-out font-bold text-base"></i>
                        <span>
                          {procesandoSalidaId === selectedAsistenciaActiva.asistenciaId
                            ? 'Marcando...'
                            : 'Registrar Salida'}
                        </span>
                      </button>
                    ) : selectedSocio.estado === 'Activo' ? (
                      <button
                        type="button"
                        disabled={procesandoAcceso}
                        onClick={() => onRegistrarIngreso({ usuario_id: selectedSocio.id })}
                        className="flex-1 sm:flex-none bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md shadow-green-600/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                      >
                        <i className="ph ph-door-open font-bold text-base"></i>
                        <span>{procesandoAcceso ? 'Registrando...' : 'Permitir Acceso'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onRenovarSocio(selectedSocio)}
                        className="flex-1 sm:flex-none bg-panda-blue hover:bg-panda-blueHover text-white px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5"
                      >
                        <i className="ph ph-credit-card text-base"></i>
                        <span>Renovar Membresía</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={onResetSearch}
                      className="p-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-[#27272A] dark:hover:bg-[#333338] text-gray-600 dark:text-gray-300 transition-colors"
                      title="Limpiar consulta"
                    >
                      <i className="ph ph-arrow-counter-clockwise text-base"></i>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Estado 4: No Encontrado */}
            {searchStatus === 'notfound' && (
              <div className="animate-fade-in space-y-2.5">
                <div className="flex items-center gap-2 text-panda-red">
                  <i className="ph ph-warning-circle text-xl flex-shrink-0"></i>
                  <h4 className="font-bold text-sm sm:text-base">
                    No se encontró ningún socio registrado
                  </h4>
                </div>
                <div className="h-px bg-gray-200 dark:bg-[#27272A] w-full"></div>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                  El DNI, código o nombre ingresado no coincide con ningún socio registrado.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onRegistrarNuevoSocioConPreFill}
                    className="bg-panda-blue hover:bg-panda-blueHover text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-sm flex items-center gap-1.5"
                  >
                    <i className="ph ph-user-plus text-sm"></i>
                    <span>Registrar como Nuevo Socio</span>
                  </button>
                  <button
                    type="button"
                    onClick={onResetSearch}
                    className="bg-gray-100 hover:bg-gray-200 dark:bg-[#27272A] dark:hover:bg-[#333338] text-gray-700 dark:text-gray-300 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                  >
                    Limpiar
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Contenedor Dividido: Movimientos / En Sala + Visor Principal de Acceso */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Columna Izquierda: Movimientos Hoy | En Sala Ahora */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
          <div className="p-3.5 border-b border-gray-100 bg-gray-50 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-gray-200">
              <button
                type="button"
                onClick={() => setLeftTab('movimientos')}
                className={`px-2.5 py-1.5 rounded-md text-xs font-bold transition-colors ${
                  leftTab === 'movimientos'
                    ? 'bg-panda-blue text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Hoy ({movimientosHoy.length})
              </button>
              <button
                type="button"
                onClick={() => setLeftTab('en_sala')}
                className={`px-2.5 py-1.5 rounded-md text-xs font-bold transition-colors flex items-center gap-1.5 ${
                  leftTab === 'en_sala'
                    ? 'bg-panda-blue text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <span>En Sala</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                    leftTab === 'en_sala'
                      ? 'bg-white/20 text-white'
                      : 'bg-green-100 text-green-700'
                  }`}
                >
                  {enSala.length}
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={onRecargarResumen}
              disabled={loadingResumen}
              className="p-1.5 rounded-lg text-gray-400 hover:text-panda-blue hover:bg-white transition-colors"
              title="Actualizar registros de acceso"
            >
              <i
                className={`ph ph-arrows-clockwise text-base ${
                  loadingResumen ? 'animate-spin text-panda-blue' : ''
                }`}
              ></i>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2.5 no-scrollbar max-h-[460px] min-h-[260px]">
            {loadingResumen && movimientosHoy.length === 0 && enSala.length === 0 ? (
              <div className="py-12 text-center text-xs text-gray-500 flex flex-col items-center gap-2">
                <i className="ph ph-spinner animate-spin text-2xl text-panda-blue"></i>
                <span>Cargando accesos del día...</span>
              </div>
            ) : leftTab === 'movimientos' ? (
              movimientosHoy.length === 0 ? (
                <div className="py-12 text-center text-gray-400 space-y-1.5">
                  <i className="ph ph-door-open text-3xl text-gray-300"></i>
                  <p className="text-xs font-bold text-gray-600">Sin movimientos hoy</p>
                  <p className="text-[11px] text-gray-400">
                    Los ingresos y salidas registrados aparecerán aquí en tiempo real.
                  </p>
                </div>
              ) : (
                movimientosHoy.map((mov) => {
                  const salio = Boolean(mov.horaSalida);
                  return (
                    <div
                      key={mov.id}
                      className="flex items-center p-3 rounded-xl border bg-gray-50 border-gray-100 hover:border-gray-200 transition-colors animate-fade-in"
                    >
                      <SocioAvatar
                        src={null}
                        name={mov.nombre}
                        tone={salio ? 'blue' : 'green'}
                        size="sm"
                      />
                      <div className="ml-3 flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-900 truncate">{mov.nombre}</p>
                        <p className="text-[11px] text-gray-500 truncate">
                          <span className="font-semibold text-gray-700">{mov.plan}</span> •{' '}
                          {salio
                            ? `Salió ${formatHour(mov.horaSalida)}`
                            : `Entró ${formatHour(mov.horaEntrada)}`}
                        </p>
                      </div>
                      {salio ? (
                        <span className="px-2 py-0.5 rounded-md bg-gray-200 text-gray-700 text-[10px] font-bold flex-shrink-0">
                          Salió
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-green-100 text-green-700 text-[10px] font-bold flex-shrink-0">
                          En Sala
                        </span>
                      )}
                    </div>
                  );
                })
              )
            ) : enSala.length === 0 ? (
              <div className="py-12 text-center text-gray-400 space-y-1.5">
                <i className="ph ph-users text-3xl text-gray-300"></i>
                <p className="text-xs font-bold text-gray-600">Sala actualmente vacía</p>
                <p className="text-[11px] text-gray-400">
                  Cuando registres el ingreso de un socio, aparecerá aquí hasta marcar su salida.
                </p>
              </div>
            ) : (
              enSala.map((item) => (
                <div
                  key={item.asistenciaId}
                  className="flex items-center justify-between gap-2 p-3 rounded-xl border bg-emerald-50/40 border-emerald-100 hover:border-emerald-200 transition-colors animate-fade-in"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <SocioAvatar src={null} name={item.nombre} tone="green" size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-900 truncate">{item.nombre}</p>
                      <p className="text-[11px] text-gray-500 truncate">
                        Entró {formatHour(item.horaEntrada)} • {formatElapsed(item.horaEntrada)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={procesandoSalidaId === item.asistenciaId}
                    onClick={() => onRegistrarSalida(item.asistenciaId, item.nombre)}
                    className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-amber-50 border border-gray-200 hover:border-amber-300 text-gray-700 hover:text-amber-800 text-xs font-bold transition-colors flex items-center gap-1 flex-shrink-0 disabled:opacity-50"
                    title="Marcar salida de sala"
                  >
                    <i className="ph ph-sign-out text-sm"></i>
                    <span>{procesandoSalidaId === item.asistenciaId ? '...' : 'Salida'}</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Columna Derecha (2/3): Visor Principal de Acceso (100% Real) */}
        <div className="lg:col-span-2 flex flex-col">
          <div
            id="live-monitor-card"
            className={`flex-1 bg-white rounded-2xl border-2 shadow-sm flex flex-col items-center justify-center p-6 sm:p-10 text-center transition-all duration-300 min-h-[420px] ${
              monitorState.mode === 'active'
                ? monitorState.status === 'permitido'
                  ? 'border-green-400 bg-green-50/20'
                  : monitorState.status === 'ya_en_sala'
                    ? 'border-amber-400 bg-amber-50/20'
                    : 'border-red-400 bg-red-50/20'
                : 'border-gray-200'
            }`}
          >
            {monitorState.mode === 'waiting' ? (
              <div className="block space-y-4 max-w-md">
                <div className="w-20 h-20 rounded-2xl bg-blue-50 text-panda-blue flex items-center justify-center mx-auto text-4xl shadow-sm border border-blue-100">
                  <i className="ph ph-identification-card"></i>
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                    Esperando Validación de Socio...
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1.5">
                    Escanea el código del socio con un lector USB o consulta su DNI/nombre en la barra
                    superior para validar su membresía y registrar su ingreso en tiempo real.
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap gap-2 justify-center text-[11px] text-gray-500">
                  <span className="px-3 py-1 rounded-full bg-gray-100 border border-gray-200 font-medium">
                    <i className="ph ph-barcode mr-1"></i> DNI 8 dígitos
                  </span>
                  <span className="px-3 py-1 rounded-full bg-gray-100 border border-gray-200 font-medium">
                    <i className="ph ph-qr-code mr-1"></i> PANDA-SOCIO-DNI
                  </span>
                  <span className="px-3 py-1 rounded-full bg-gray-100 border border-gray-200 font-medium">
                    <i className="ph ph-hash mr-1"></i> Código PF-XXXX
                  </span>
                </div>
              </div>
            ) : (
              <div className="w-full max-w-lg space-y-4 animate-fade-in">
                <div className="relative w-28 h-28 sm:w-32 sm:h-32 mx-auto">
                  <SocioAvatar
                    src={monitorState.socio?.foto}
                    name={monitorState.socio?.nombre}
                    tone={
                      monitorState.status === 'permitido'
                        ? 'green'
                        : monitorState.status === 'ya_en_sala'
                          ? 'amber'
                          : 'red'
                    }
                    size="lg"
                  />
                  <div
                    className={`absolute bottom-0 right-0 w-10 h-10 rounded-full border-2 border-white flex items-center justify-center text-white text-xl shadow-sm ${
                      monitorState.status === 'permitido'
                        ? 'bg-green-500'
                        : monitorState.status === 'ya_en_sala'
                          ? 'bg-amber-500'
                          : 'bg-panda-red'
                    }`}
                  >
                    <i
                      className={`ph-bold ${
                        monitorState.status === 'permitido'
                          ? 'ph-check'
                          : monitorState.status === 'ya_en_sala'
                            ? 'ph-clock'
                            : 'ph-x'
                      }`}
                    ></i>
                  </div>
                </div>

                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
                    {monitorState.socio?.nombre || 'Socio'}
                  </h2>
                  <p className="text-sm font-semibold text-gray-600 mt-0.5">
                    {monitorState.socio?.plan || 'Sin plan'} • DNI: {monitorState.socio?.dni || '-'} •
                    Vence: {monitorState.socio?.vencimiento || '-'}
                  </p>
                </div>

                {monitorState.alertaPorVencer && monitorState.status === 'permitido' && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold">
                    <i className="ph ph-warning text-sm"></i>
                    <span>
                      Aviso: su membresía vence{' '}
                      {monitorState.diasRestantes === 0
                        ? 'hoy'
                        : `en ${monitorState.diasRestantes} día(s)`}
                      .
                    </span>
                  </div>
                )}

                <div
                  className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm sm:text-base uppercase tracking-wider shadow-sm ${
                    monitorState.status === 'permitido'
                      ? 'bg-green-100 text-green-700 border border-green-200'
                      : monitorState.status === 'ya_en_sala'
                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                        : 'bg-red-100 text-panda-red border border-red-200'
                  }`}
                >
                  {monitorState.status === 'permitido'
                    ? 'ACCESO PERMITIDO — BIENVENIDO'
                    : monitorState.status === 'ya_en_sala'
                      ? `SOCIO YA EN SALA DESDE LAS ${formatHour(monitorState.asistenciaActiva?.horaEntrada)}`
                      : `ACCESO DENEGADO — ${monitorState.motivo || 'MEMBRESÍA VENCIDA'}`}
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
                  {monitorState.status === 'denegado' && monitorState.socio && (
                    <button
                      type="button"
                      onClick={() => onRenovarSocio(monitorState.socio)}
                      className="bg-panda-blue hover:bg-panda-blueHover text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5"
                    >
                      <i className="ph ph-credit-card text-lg"></i>
                      <span>Renovar Membresía Ahora</span>
                    </button>
                  )}

                  {monitorState.status === 'ya_en_sala' && monitorState.asistenciaActiva?.id && (
                    <button
                      type="button"
                      disabled={procesandoSalidaId === monitorState.asistenciaActiva.id}
                      onClick={() =>
                        onRegistrarSalida(
                          monitorState.asistenciaActiva.id,
                          monitorState.socio?.nombre
                        )
                      }
                      className="bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5"
                    >
                      <i className="ph ph-sign-out text-lg"></i>
                      <span>
                        {procesandoSalidaId === monitorState.asistenciaActiva.id
                          ? 'Registrando salida...'
                          : 'Registrar Salida Ahora'}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onResetMonitor}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2.5 rounded-xl font-medium text-xs transition-colors"
                  >
                    Listo / Volver a Espera
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
