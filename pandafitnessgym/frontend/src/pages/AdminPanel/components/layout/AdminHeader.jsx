import { VIEW_TITLES } from '../../constants/adminConstants';

export default function AdminHeader({
  activeView,
  setSidebarOpen,
  isDark,
  toggleTheme,
  triggerToast,
  aforoEstilo,
  aforoActual,
  aforoMax,
  onOpenAforoModal
}) {
  return (
    <header className="h-16 sm:h-20 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-10 flex-shrink-0 shadow-sm">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden p-2 -ml-1 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-panda-blue/20 transition-colors"
          aria-label="Abrir menú de navegación"
        >
          <i className="ph ph-list text-2xl"></i>
        </button>
        <h1 className="text-lg sm:text-2xl font-bold text-gray-900 truncate">
          {VIEW_TITLES[activeView]}
        </h1>
      </div>

      <div className="flex items-center space-x-2 sm:space-x-4 flex-shrink-0">
        {/* Píldora de Aforo en Vivo (Visible en todas las vistas - Prototipo) */}
        <button
          id="header-aforo-btn"
          type="button"
          onClick={onOpenAforoModal}
          className={`flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-full border text-xs sm:text-sm font-semibold transition-all shadow-sm cursor-pointer ${aforoEstilo.pillClass}`}
          title="Haz clic para ver los socios actualmente en sala"
        >
          <span className="relative flex h-2.5 w-2.5 flex-shrink-0">
            <span
              id="header-aforo-ping"
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${aforoEstilo.pingClass}`}
            ></span>
            <span
              id="header-aforo-dot"
              className={`relative inline-flex rounded-full h-2.5 w-2.5 ${aforoEstilo.dotClass}`}
            ></span>
          </span>
          <span className="hidden md:inline font-medium opacity-80">Aforo:</span>
          <span id="header-aforo-text" className="font-bold">
            {aforoActual} / {aforoMax}
          </span>
        </button>

        {/* Botón Modo Oscuro / Claro */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors flex items-center justify-center focus:outline-none"
          title="Cambiar Tema (Claro / Oscuro)"
        >
          <i
            className={
              isDark
                ? 'ph-fill ph-moon text-xl sm:text-2xl text-blue-400'
                : 'ph ph-sun text-xl sm:text-2xl text-amber-500'
            }
          ></i>
        </button>

        {/* Botón de notificaciones */}
        <div className="relative">
          <button
            onClick={() =>
              triggerToast('Notificaciones al día', 'No tienes alertas críticas pendientes.')
            }
            className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors focus:outline-none"
            aria-label="Notificaciones"
          >
            <i className="ph ph-bell text-xl sm:text-2xl"></i>
            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-panda-red rounded-full border-2 border-white"></span>
          </button>
        </div>

        {/* Botón exportar responsivo */}
        <button
          onClick={() =>
            triggerToast('Reporte Generado', 'El reporte financiero se descargó correctamente.')
          }
          className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center shadow-sm"
        >
          <i className="ph ph-download-simple sm:mr-2 text-base"></i>
          <span className="hidden sm:inline">Exportar Reporte</span>
        </button>
      </div>
    </header>
  );
}

