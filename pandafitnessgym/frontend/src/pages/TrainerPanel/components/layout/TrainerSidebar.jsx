export default function TrainerSidebar({
  activeView,
  onSwitchView,
  coachDisplayName,
  onLogoutClick
}) {
  const navItems = [
    { id: 'buscar', label: 'Alumnos en Sala', icon: 'ph-users', dot: false },
    { id: 'rutinas', label: 'Rutinas & Ejercicios', icon: 'ph-barbell', dot: false },
    { id: 'agenda', label: 'Agenda & Clases', icon: 'ph-calendar-blank', dot: true },
    { id: 'turno', label: 'Mi Turno', icon: 'ph-clock', dot: false }
  ];

  const hour = new Date().getHours();
  const shiftLabel =
    hour >= 5 && hour < 12
      ? 'Turno Mañana'
      : hour >= 12 && hour < 19
        ? 'Turno Tarde'
        : 'Turno Noche';

  return (
    <aside className="trainer-v2-sidebar hidden md:flex w-64 bg-[#0e1117] border-r border-[#232b3a] flex-col h-full flex-shrink-0 z-20">
      {/* Brand Header */}
      <div className="h-[68px] lg:h-[72px] flex items-center px-5 border-b border-[#232b3a] flex-shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-[46px] h-[32px] rounded-[6px] overflow-hidden flex items-center justify-center flex-shrink-0">
            <img
              src="/imagenes/logo/PhotoLogoPandaFitnessParaFondoOscuro.png"
              alt="Panda Fitness"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex flex-col gap-0.5 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-[13px] text-white tracking-[0.6px] uppercase">
                ENTRENADOR
              </span>
              <span className="bg-[rgba(193,39,45,0.25)] px-1.5 py-[1px] rounded-[4px] font-bold text-[8.5px] text-[#fca5a5] tracking-[0.6px] uppercase">
                PRO
              </span>
            </div>
            <span className="text-[11px] text-[#94a3b8] flex items-center gap-1.5 truncate">
              <span className="w-[6px] h-[6px] rounded-full bg-[#22c55e] flex-shrink-0"></span>
              {shiftLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Links de Navegación Sidebar */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1 no-scrollbar">
        <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.8px] text-[#64748b]">
          Panel Técnico
        </p>
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSwitchView(item.id)}
              className={`trainer-v2-sidebar-btn w-full flex items-center px-3 py-2.5 rounded-[10px] text-[13px] transition-colors group ${
                isActive
                  ? 'trainer-v2-sidebar-btn-active bg-[#c1272d] text-white font-semibold shadow-sm'
                  : 'text-[#94a3b8] hover:bg-[#161b24] hover:text-white font-medium'
              }`}
            >
              <i
                className={`ph ${item.icon} text-[18px] mr-3 transition-colors ${
                  isActive ? 'text-white' : 'text-[#64748b] group-hover:text-white'
                }`}
              ></i>
              <span className="flex-1 text-left truncate">{item.label}</span>
              {item.dot && (
                <span
                  className={`w-2 h-2 rounded-full ${isActive ? 'bg-white' : 'bg-[#c1272d]'}`}
                ></span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Perfil del Entrenador + Cerrar Sesión */}
      <div className="p-4 border-t border-[#232b3a] flex-shrink-0 bg-[#0e1117] space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-[rgba(193,39,45,0.18)] text-[#fca5a5] flex items-center justify-center font-bold text-base flex-shrink-0 border border-[rgba(193,39,45,0.35)]">
            <i className="ph ph-barbell"></i>
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-bold text-white truncate">{coachDisplayName}</p>
            <p className="text-[11px] text-[#94a3b8] truncate">Coach • {shiftLabel}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogoutClick}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-[9px] text-xs font-semibold text-[#fca5a5] bg-[#161b24] hover:bg-[rgba(193,39,45,0.2)] border border-[#232b3a] hover:border-[rgba(193,39,45,0.45)] transition-colors"
        >
          <i className="ph ph-sign-out text-sm"></i>
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </aside>
  );
}
