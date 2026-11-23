export default function AlumnosView({
  resumen,
  alumnosFiltrados,
  countsAlumnos,
  cargandoAlumnos,
  searchAlumno,
  setSearchAlumno,
  filtroAlumno,
  setFiltroAlumno,
  onOpenQRScanner,
  onSelectAlumno,
  onReload
}) {
  const filters = [
    { key: 'todos', label: `Todos (${countsAlumnos.todos})`, hasDot: false },
    { key: 'en_sala', label: `En Sala (${countsAlumnos.enSala})`, hasDot: true },
    { key: 'mis_asesorados', label: `Mis Asesorados (${countsAlumnos.asesorados})`, hasDot: false },
    { key: 'plan_pro', label: `Plan Pro Panda (${countsAlumnos.planPro})`, hasDot: false }
  ];

  const getAvatarColors = (idx) => {
    const palettes = [
      'bg-blue-50 text-panda-blue border-blue-100',
      'bg-purple-50 text-purple-700 border-purple-100',
      'bg-amber-50 text-amber-700 border-amber-100',
      'bg-green-50 text-green-700 border-green-100',
      'bg-gray-100 text-gray-700 border-gray-200'
    ];
    return palettes[idx % palettes.length];
  };

  return (
    <div id="view-buscar" className="trainer-view block animate-fade-in max-w-5xl mx-auto space-y-4 sm:space-y-6">
      {/* KPIs Rápidos */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-xl p-3.5 sm:p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-medium text-gray-500">En Sala Ahora</p>
              <h3 className="text-xl font-bold text-gray-900 mt-0.5">{resumen.enSala}</h3>
            </div>
            <div className="p-2 bg-green-50 rounded-lg text-green-600">
              <i className="ph ph-user-check text-xl"></i>
            </div>
          </div>
          <p className="text-[11px] text-green-600 mt-2 font-medium flex items-center">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5 animate-pulse"></span>
            Aforo al {resumen.porcentajeAforo}% ({resumen.enSala}/{resumen.maxCapacidad})
          </p>
        </div>

        <div className="bg-white rounded-xl p-3.5 sm:p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-medium text-gray-500">Socios Activos</p>
              <h3 className="text-xl font-bold text-gray-900 mt-0.5">{resumen.totalSocios}</h3>
            </div>
            <div className="p-2 bg-blue-50 rounded-lg text-panda-blue">
              <i className="ph ph-users text-xl"></i>
            </div>
          </div>
          <p className="text-[11px] text-gray-500 mt-2 font-medium">Registrados en base de datos</p>
        </div>

        <div className="bg-white rounded-xl p-3.5 sm:p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-medium text-gray-500">Rutinas Asignadas</p>
              <h3 className="text-xl font-bold text-gray-900 mt-0.5">{resumen.rutinasAsignadas}</h3>
            </div>
            <div className="p-2 bg-orange-50 rounded-lg text-orange-600">
              <i className="ph ph-barbell text-xl"></i>
            </div>
          </div>
          <p className="text-[11px] text-orange-600 mt-2 font-medium">Planes activos de tu turno</p>
        </div>

        <div className="bg-white rounded-xl p-3.5 sm:p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-medium text-gray-500">Clase Próxima</p>
              <h3 className="text-base sm:text-lg font-bold text-gray-900 mt-0.5">18:00</h3>
            </div>
            <div className="p-2 bg-red-50 rounded-lg text-panda-red">
              <i className="ph ph-fire text-xl"></i>
            </div>
          </div>
          <p className="text-[11px] text-panda-red mt-2 font-medium">CrossFit WOD (18 inscritos)</p>
        </div>
      </div>

      {/* Barra de Búsqueda y Scanner */}
      <div className="bg-white p-3 sm:p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <i className="ph ph-magnifying-glass absolute left-3.5 top-3 text-gray-400 text-lg"></i>
          <input
            type="text"
            value={searchAlumno}
            onChange={(e) => setSearchAlumno(e.target.value)}
            placeholder="Buscar alumno por nombre, DNI o plan..."
            className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl pl-10 pr-9 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
          />
          {searchAlumno && (
            <button
              type="button"
              onClick={() => setSearchAlumno('')}
              className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
              aria-label="Limpiar búsqueda"
            >
              <i className="ph ph-x-circle text-lg"></i>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={onReload}
            disabled={cargandoAlumnos}
            className="p-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition-colors shadow-sm"
            title="Actualizar listado"
          >
            <i
              className={`ph ph-arrows-clockwise text-lg ${
                cargandoAlumnos ? 'animate-spin text-panda-blue' : ''
              }`}
            ></i>
          </button>
          <button
            type="button"
            onClick={onOpenQRScanner}
            className="flex-1 sm:flex-initial bg-gray-900 hover:bg-black text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center shadow-sm active:scale-95"
          >
            <i className="ph ph-qr-code text-xl mr-2"></i>
            <span>Escanear Pase</span>
          </button>
        </div>
      </div>

      {/* Filtros rápidos */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {filters.map((f) => {
          const active = filtroAlumno === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setFiltroAlumno(f.key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                active
                  ? 'bg-panda-blue text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {f.hasDot && (
                <span className={`w-2 h-2 rounded-full ${active ? 'bg-green-300' : 'bg-green-500'}`}></span>
              )}
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Lista de Alumnos */}
      {cargandoAlumnos && alumnosFiltrados.length === 0 ? (
        <div className="bg-white rounded-xl p-10 text-center border border-gray-200">
          <i className="ph ph-spinner animate-spin text-3xl text-panda-blue mb-2"></i>
          <p className="text-sm text-gray-500">Cargando alumnos desde la base de datos...</p>
        </div>
      ) : alumnosFiltrados.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center border border-gray-200">
          <i className="ph ph-user-circle-dashed text-4xl text-gray-300 mx-auto mb-2"></i>
          <p className="text-sm font-semibold text-gray-700">No se encontraron alumnos</p>
          <p className="text-xs text-gray-400 mt-1">
            Prueba buscando por otro nombre, DNI o limpia el filtro de búsqueda.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchAlumno('');
              setFiltroAlumno('todos');
            }}
            className="mt-4 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold transition-colors"
          >
            Restablecer Filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 pb-6">
          {alumnosFiltrados.map((alumno, idx) => (
            <div
              key={alumno.id}
              onClick={() => onSelectAlumno(alumno)}
              className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 shadow-sm hover:shadow-md hover:border-panda-blue/50 transition-all cursor-pointer flex flex-col justify-between group active:scale-[0.99]"
            >
              <div>
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center min-w-0">
                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-base flex-shrink-0 border group-hover:scale-105 transition-transform ${getAvatarColors(
                        idx
                      )}`}
                    >
                      {alumno.iniciales}
                    </div>
                    <div className="ml-3 min-w-0">
                      <h4 className="font-bold text-gray-900 group-hover:text-panda-blue transition-colors truncate">
                        {alumno.nombre}
                      </h4>
                      <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <span className="px-2 py-0.5 bg-blue-100 text-panda-blue rounded text-[10px] font-bold uppercase tracking-wider">
                          {alumno.plan}
                        </span>
                        <span className="text-xs text-gray-400">• DNI: {alumno.dni}</span>
                      </div>
                    </div>
                  </div>
                  {alumno.estado === 'en_sala' ? (
                    <span className="px-2.5 py-0.5 bg-green-100 text-green-700 rounded-full text-[10px] font-semibold flex items-center gap-1 flex-shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                      En Sala
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 bg-gray-100 text-gray-600 rounded-full text-[10px] font-semibold flex-shrink-0">
                      {alumno.estadoLabel}
                    </span>
                  )}
                </div>

                <div className="text-xs text-gray-500 space-y-1 bg-gray-50 p-2.5 rounded-lg border border-gray-100 mb-3">
                  <p>
                    <strong className="text-gray-700">Rutina Activa:</strong> {alumno.rutinaActiva}
                  </p>
                  <p>
                    <strong className="text-gray-700">Teléfono:</strong>{' '}
                    {alumno.telefono || 'No registrado'}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
                <span className="text-gray-500 flex items-center gap-1">
                  <i className="ph ph-clock text-gray-400"></i>
                  {alumno.horaEntrada ? `Entrada: ${alumno.horaEntrada}` : 'Fuera de sala'}
                </span>
                <span className="text-panda-blue font-semibold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  Ver Ficha <i className="ph ph-caret-right"></i>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
