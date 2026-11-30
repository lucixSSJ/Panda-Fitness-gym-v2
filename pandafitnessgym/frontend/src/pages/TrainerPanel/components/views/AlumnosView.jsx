import { useMemo } from 'react';

const AVATAR_PALETTES = [
  'bg-[#eff6ff] text-[#1d4ed8]',
  'bg-[#f3e8ff] text-[#7c3aed]',
  'bg-[#fef3c7] text-[#b45309]',
  'bg-[#dcfce7] text-[#15803d]'
];

function getPlanBadgeClasses(plan = '') {
  const normalized = String(plan).toLowerCase();
  if (normalized.includes('pro')) {
    return 'bg-[#eff6ff] text-[#1d4ed8]';
  }
  return 'bg-[#f3e8ff] text-[#7c3aed]';
}

export default function AlumnosView({
  resumen,
  clasesHoy = [],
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
  const proximaClase = useMemo(() => {
    if (!Array.isArray(clasesHoy) || clasesHoy.length === 0) return null;
    return (
      clasesHoy.find((c) => c.estadoHorario === 'en_curso') ||
      clasesHoy.find((c) => c.estadoHorario === 'programada') ||
      clasesHoy[0]
    );
  }, [clasesHoy]);

  const filters = [
    { key: 'todos', label: `Todos (${countsAlumnos.todos})`, hasDot: false, desktopOnly: false },
    { key: 'en_sala', label: `En Sala (${countsAlumnos.enSala})`, hasDot: true, desktopOnly: false },
    {
      key: 'mis_asesorados',
      label: `Asesorados (${countsAlumnos.asesorados})`,
      hasDot: false,
      desktopOnly: false
    },
    {
      key: 'plan_pro',
      label: `Plan Pro (${countsAlumnos.planPro})`,
      hasDot: false,
      desktopOnly: true
    }
  ];

  return (
    <div
      id="view-buscar"
      className="trainer-view trainer-v2-alumnos block animate-fade-in max-w-6xl mx-auto space-y-[14px] md:space-y-5 pb-4"
    >
      {/* KPIs Rápidos — 2x2 en móvil, 4 columnas en escritorio */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-[10px] md:gap-4">
        {/* KPI 1: En Sala Ahora */}
        <div className="trainer-v2-card bg-white border border-[#e5e9f0] rounded-[13px] px-[13px] py-[12px] shadow-[0px_2px_8px_0px_rgba(15,23,41,0.05)] flex flex-col gap-[6px]">
          <div className="flex items-center justify-between gap-2 w-full">
            <p className="trainer-v2-muted text-[11px] font-medium text-[#64748b] leading-normal truncate">
              En Sala Ahora
            </p>
            <div className="w-[26px] h-[26px] rounded-[8px] bg-[#dcfce7] text-[#15803d] flex items-center justify-center flex-shrink-0">
              <i className="ph ph-user-check text-[14px]"></i>
            </div>
          </div>
          <p className="trainer-v2-title text-[21px] font-bold text-[#0f172a] tracking-[-0.4px] leading-tight">
            {resumen.enSala}
          </p>
          <p className="text-[10.5px] font-semibold text-[#15803d] leading-normal flex items-center gap-[5px] truncate">
            <span className="w-[6px] h-[6px] rounded-full bg-[#15803d] flex-shrink-0"></span>
            <span>Aforo al {resumen.porcentajeAforo}%</span>
          </p>
        </div>

        {/* KPI 2: Mis Asesorados */}
        <div className="trainer-v2-card bg-white border border-[#e5e9f0] rounded-[13px] px-[13px] py-[12px] shadow-[0px_2px_8px_0px_rgba(15,23,41,0.05)] flex flex-col gap-[6px]">
          <div className="flex items-center justify-between gap-2 w-full">
            <p className="trainer-v2-muted text-[11px] font-medium text-[#64748b] leading-normal truncate">
              Mis Asesorados
            </p>
            <div className="w-[26px] h-[26px] rounded-[8px] bg-[#eff6ff] text-[#1d4ed8] flex items-center justify-center flex-shrink-0">
              <i className="ph ph-users text-[14px]"></i>
            </div>
          </div>
          <p className="trainer-v2-title text-[21px] font-bold text-[#0f172a] tracking-[-0.4px] leading-tight">
            {countsAlumnos.asesorados}
          </p>
          <p className="trainer-v2-muted text-[10.5px] font-semibold text-[#64748b] leading-normal truncate">
            Asignados a tu turno
          </p>
        </div>

        {/* KPI 3: Rutinas a Revisar */}
        <div className="trainer-v2-card bg-white border border-[#e5e9f0] rounded-[13px] px-[13px] py-[12px] shadow-[0px_2px_8px_0px_rgba(15,23,41,0.05)] flex flex-col gap-[6px]">
          <div className="flex items-center justify-between gap-2 w-full">
            <p className="trainer-v2-muted text-[11px] font-medium text-[#64748b] leading-normal truncate">
              Rutinas a Revisar
            </p>
            <div className="w-[26px] h-[26px] rounded-[8px] bg-[#fef3c7] text-[#b45309] flex items-center justify-center flex-shrink-0">
              <i className="ph ph-barbell text-[14px]"></i>
            </div>
          </div>
          <p className="trainer-v2-title text-[21px] font-bold text-[#0f172a] tracking-[-0.4px] leading-tight">
            {resumen.rutinasAsignadas}
          </p>
          <p className="text-[10.5px] font-semibold text-[#b45309] leading-normal truncate">
            Requieren ajuste mensual
          </p>
        </div>

        {/* KPI 4: Clase Próxima (borde acento rojo suave) */}
        <div className="trainer-v2-card trainer-v2-card-alert bg-white border border-[#f5c2c4] rounded-[13px] px-[13px] py-[12px] shadow-[0px_2px_8px_0px_rgba(15,23,41,0.05)] flex flex-col gap-[6px]">
          <div className="flex items-center justify-between gap-2 w-full">
            <p className="trainer-v2-muted text-[11px] font-medium text-[#64748b] leading-normal truncate">
              Clase Próxima
            </p>
            <div className="w-[26px] h-[26px] rounded-[8px] bg-[#fef2f2] text-[#c1272d] flex items-center justify-center flex-shrink-0">
              <i className="ph ph-fire text-[14px]"></i>
            </div>
          </div>
          <p className="trainer-v2-title text-[21px] font-bold text-[#0f172a] tracking-[-0.4px] leading-tight">
            {proximaClase?.horaInicio || '--:--'}
          </p>
          <p className="text-[10.5px] font-semibold text-[#c1272d] leading-normal truncate">
            {proximaClase
              ? `${proximaClase.nombre} (${proximaClase.inscritos ?? 0})`
              : 'Sin clases hoy'}
          </p>
        </div>
      </div>

      {/* Buscador + Botón Escanear Pase QR */}
      <div className="trainer-v2-card bg-white border border-[#e5e9f0] rounded-[13px] p-[12px] shadow-[0px_2px_8px_0px_rgba(15,23,41,0.05)] flex flex-col md:flex-row md:items-center gap-[10px]">
        <div className="relative flex-1 w-full">
          <i className="ph ph-magnifying-glass absolute left-[12px] top-1/2 -translate-y-1/2 text-[#94a3b8] text-[14px] pointer-events-none"></i>
          <input
            type="text"
            value={searchAlumno}
            onChange={(e) => setSearchAlumno(e.target.value)}
            placeholder="Buscar alumno por nombre, DNI o plan..."
            className="trainer-v2-search-input w-full h-[38px] bg-[#f8fafc] border border-[#e5e9f0] rounded-[9px] pl-[34px] pr-8 text-[12px] text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none focus:border-[#c1272d] focus:ring-2 focus:ring-[#c1272d]/15 transition-all"
          />
          {searchAlumno && (
            <button
              type="button"
              onClick={() => setSearchAlumno('')}
              className="absolute right-[10px] top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#475569]"
              aria-label="Limpiar búsqueda"
            >
              <i className="ph ph-x-circle text-[15px]"></i>
            </button>
          )}
        </div>

        <div className="flex items-center gap-[8px] w-full md:w-auto flex-shrink-0">
          <button
            type="button"
            onClick={onReload}
            disabled={cargandoAlumnos}
            className="hidden md:inline-flex items-center justify-center w-[38px] h-[38px] rounded-[9px] border border-[#e5e9f0] bg-[#f8fafc] hover:bg-[#f1f5f9] text-[#64748b] transition-colors"
            title="Actualizar listado"
            aria-label="Actualizar listado"
          >
            <i
              className={`ph ph-arrows-clockwise text-[16px] ${
                cargandoAlumnos ? 'animate-spin text-[#c1272d]' : ''
              }`}
            ></i>
          </button>

          <button
            type="button"
            onClick={onOpenQRScanner}
            className="trainer-v2-qr-btn flex-1 md:flex-initial bg-[#0e1117] hover:bg-[#1a202c] text-white h-[40px] md:h-[38px] px-4 rounded-[9px] text-[12.5px] font-semibold transition-all flex items-center justify-center gap-[8px] active:scale-[0.98] cursor-pointer"
          >
            <i className="ph ph-qr-code text-[15px]"></i>
            <span>Escanear Pase QR</span>
          </button>
        </div>
      </div>

      {/* Filtros en píldoras */}
      <div className="flex items-center gap-[7px] overflow-x-auto no-scrollbar">
        {filters.map((f) => {
          const active = filtroAlumno === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setFiltroAlumno(f.key)}
              className={`${f.desktopOnly ? 'hidden md:inline-flex' : 'inline-flex'} items-center gap-[5px] px-[12px] py-[6px] rounded-full text-[11.5px] leading-normal whitespace-nowrap border transition-colors ${
                active
                  ? 'trainer-v2-pill-active bg-[#c1272d] border-[#c1272d] text-white font-semibold'
                  : 'trainer-v2-pill-inactive bg-white border-[#e5e9f0] text-[#475569] font-medium hover:border-[#cbd5e1]'
              }`}
            >
              {f.hasDot && (
                <span
                  className={`w-[6px] h-[6px] rounded-full ${
                    active ? 'bg-white' : 'bg-[#22c55e]'
                  }`}
                ></span>
              )}
              <span>{f.label}</span>
            </button>
          );
        })}
      </div>

      {/* Lista / Grilla de Alumnos */}
      {cargandoAlumnos && alumnosFiltrados.length === 0 ? (
        <div className="trainer-v2-card bg-white rounded-[14px] p-10 text-center border border-[#e5e9f0] shadow-[0px_2px_8px_0px_rgba(15,23,41,0.05)]">
          <i className="ph ph-spinner animate-spin text-3xl text-[#c1272d] mb-2"></i>
          <p className="trainer-v2-muted text-[12.5px] text-[#64748b]">
            Cargando alumnos desde la base de datos...
          </p>
        </div>
      ) : alumnosFiltrados.length === 0 ? (
        <div className="trainer-v2-card bg-white rounded-[14px] p-8 text-center border border-[#e5e9f0] shadow-[0px_2px_8px_0px_rgba(15,23,41,0.05)]">
          <i className="ph ph-user-circle-dashed text-4xl text-[#cbd5e1] mx-auto mb-2"></i>
          <p className="trainer-v2-title text-[13.5px] font-bold text-[#0f172a]">
            No se encontraron alumnos
          </p>
          <p className="trainer-v2-muted text-[11.5px] text-[#64748b] mt-1">
            Prueba buscando por otro nombre, DNI o limpia el filtro de búsqueda.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchAlumno('');
              setFiltroAlumno('todos');
            }}
            className="mt-4 px-4 py-2 bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#0f172a] rounded-[9px] text-[12px] font-semibold transition-colors"
          >
            Restablecer Filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-[14px] pb-4">
          {alumnosFiltrados.map((alumno, idx) => {
            const avatarPalette = AVATAR_PALETTES[idx % AVATAR_PALETTES.length];
            const planBadgeClasses = getPlanBadgeClasses(alumno.plan);
            const isEnSala = alumno.estado === 'en_sala';

            const firstDetailLine = alumno.objetivo
              ? `Objetivo: ${alumno.objetivo}`
              : alumno.telefono
                ? `Teléfono: ${alumno.telefono}`
                : 'Contacto: Sin teléfono registrado';

            const secondDetailLine = alumno.alerta
              ? `Alerta: ${alumno.alerta}`
              : `Rutina Activa: ${alumno.rutinaActiva}`;

            const footerMeta = alumno.horaEntrada
              ? `Entrada: ${alumno.horaEntrada}`
              : alumno.frecuencia
                ? `Frecuencia: ${alumno.frecuencia}`
                : `Última visita: ${alumno.estadoLabel}`;

            return (
              <div
                key={alumno.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectAlumno(alumno)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectAlumno(alumno);
                  }
                }}
                className="trainer-v2-card bg-white border border-[#e5e9f0] rounded-[14px] pt-[13px] pb-[12px] px-[14px] shadow-[0px_2px_8px_0px_rgba(15,23,41,0.05)] hover:shadow-md hover:border-[#c1272d]/35 transition-all cursor-pointer flex flex-col justify-between gap-[10px] group active:scale-[0.99]"
              >
                {/* Fila superior: Avatar + Nombre/Plan/DNI + Estado */}
                <div className="flex items-start justify-between gap-2 w-full">
                  <div className="flex items-center gap-[10px] min-w-0">
                    <div
                      className={`w-[38px] h-[38px] rounded-full flex items-center justify-center font-bold text-[12.5px] flex-shrink-0 ${avatarPalette}`}
                    >
                      {alumno.iniciales}
                    </div>

                    <div className="flex flex-col gap-[3px] min-w-0">
                      <h4 className="trainer-v2-title font-bold text-[13.5px] leading-tight text-[#0f172a] group-hover:text-[#c1272d] transition-colors truncate">
                        {alumno.nombre}
                      </h4>
                      <div className="flex items-center gap-[6px] flex-wrap">
                        <span
                          className={`px-[6px] py-[2px] rounded-[4px] font-bold text-[8.5px] leading-tight uppercase tracking-[0.2px] whitespace-nowrap ${planBadgeClasses}`}
                        >
                          {alumno.plan}
                        </span>
                        <span className="trainer-v2-muted text-[10px] font-normal leading-tight text-[#64748b] whitespace-nowrap">
                          DNI: {alumno.dni}
                        </span>
                      </div>
                    </div>
                  </div>

                  {isEnSala ? (
                    <span className="bg-[#dcfce7] text-[#15803d] px-[8px] py-[3px] rounded-full text-[10px] font-semibold leading-normal flex items-center gap-[5px] flex-shrink-0 whitespace-nowrap">
                      <span className="w-[6px] h-[6px] rounded-full bg-[#22c55e]"></span>
                      <span>En Sala</span>
                    </span>
                  ) : (
                    <span className="trainer-v2-status-muted bg-[#f1f5f9] text-[#64748b] px-[8px] py-[3px] rounded-full text-[10px] font-semibold leading-normal flex-shrink-0 whitespace-nowrap">
                      {alumno.estadoLabel}
                    </span>
                  )}
                </div>

                {/* Caja de detalles */}
                <div className="trainer-v2-detail-box bg-[#f8fafc] border border-[#f1f5f9] rounded-[9px] px-[11px] py-[9px] flex flex-col gap-[4px] text-[11px] leading-snug w-full">
                  <p className="trainer-v2-detail-muted font-medium text-[#475569] truncate">
                    {firstDetailLine}
                  </p>
                  <p className="trainer-v2-title font-semibold text-[#0f172a] truncate">
                    {secondDetailLine}
                  </p>
                </div>

                {/* Footer: Hora entrada / frecuencia + Ver Ficha */}
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="trainer-v2-muted flex items-center gap-[5px] text-[11px] font-normal text-[#64748b] min-w-0">
                    <i className="ph ph-clock text-[12px] text-[#64748b] flex-shrink-0"></i>
                    <span className="truncate">{footerMeta}</span>
                  </span>

                  <span className="flex items-center gap-[3px] text-[11.5px] font-bold text-[#c1272d] flex-shrink-0 whitespace-nowrap group-hover:translate-x-0.5 transition-transform">
                    <span>Ver Ficha</span>
                    <i className="ph ph-caret-right text-[13px] font-bold"></i>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
