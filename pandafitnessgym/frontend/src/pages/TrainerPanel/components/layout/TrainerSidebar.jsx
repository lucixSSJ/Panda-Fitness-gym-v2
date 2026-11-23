export default function TrainerSidebar({
  activeView,
  onSwitchView,
  isDark,
  coachDisplayName,
  onLogoutClick
}) {
  const navItems = [
    { id: 'buscar', label: 'Alumnos en Sala', icon: 'ph-users', dot: false },
    { id: 'rutinas', label: 'Rutinas & Ejercicios', icon: 'ph-barbell', dot: false },
    { id: 'agenda', label: 'Agenda & Clases', icon: 'ph-calendar-check', dot: true },
    { id: 'turno', label: 'Mi Turno', icon: 'ph-clock', dot: false }
  ];

  return (
    <aside className="hidden md:flex w-64 bg-white border-r border-gray-200 flex-col h-full flex-shrink-0 z-20 shadow-sm">
      {/* Logo Area */}
      <div className="h-16 sm:h-20 flex items-center justify-between px-6 border-b border-gray-100 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <img
            src={
              isDark
                ? '/imagenes/logo/PhotoLogoPandaFitnessParaFondoOscuro.png'
                : '/imagenes/logo/photoLogoPandaFitnessParaFondoClaro.png'
            }
            alt="Panda Fitness"
            className="h-10 sm:h-12 w-auto object-contain transition-all duration-200"
          />
          <span className="text-panda-textMain font-black text-xl tracking-tighter uppercase">
            Entrenador
          </span>
        </div>
      </div>

      {/* Links de Navegación Sidebar */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1 no-scrollbar">
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSwitchView(item.id)}
              className={`nav-btn-desktop w-full flex items-center px-3 py-2.5 rounded-lg transition-colors group ${
                isActive
                  ? 'bg-blue-50 text-panda-blue font-semibold'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-panda-textMain font-medium'
              }`}
            >
              <i
                className={`ph ${item.icon} text-xl mr-3 transition-colors ${
                  isActive ? 'text-panda-blue' : 'text-gray-400 group-hover:text-panda-blue'
                }`}
              ></i>
              <span className="flex-1 text-left">{item.label}</span>
              {item.dot && <span className="w-2 h-2 rounded-full bg-panda-red"></span>}
            </button>
          );
        })}
      </nav>

      {/* Perfil del Entrenador + Cerrar Sesión */}
      <div className="p-4 border-t border-gray-100 flex-shrink-0 bg-white space-y-3">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-full bg-orange-50 text-orange-700 flex items-center justify-center font-bold text-lg flex-shrink-0 border border-orange-200">
            <i className="ph ph-barbell"></i>
          </div>
          <div className="ml-3 truncate">
            <p className="text-sm font-bold text-gray-900 truncate">{coachDisplayName}</p>
            <p className="text-xs text-gray-500 truncate">Head Coach • Turno Activo</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogoutClick}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-panda-red bg-red-50 hover:bg-red-100 border border-red-100 transition-colors"
        >
          <i className="ph ph-sign-out text-base"></i>
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </aside>
  );
}
