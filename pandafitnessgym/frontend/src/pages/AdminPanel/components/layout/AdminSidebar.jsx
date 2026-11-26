export default function AdminSidebar({
  sidebarOpen,
  setSidebarOpen,
  activeView,
  handleSwitchView,
  isDark,
  adminInitials,
  adminDisplayName,
  handleLogoutClick
}) {
  return (
    <>
      {/* Backdrop para cerrar Sidebar en pantallas pequeñas */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-30 transition-opacity duration-300 lg:hidden"
        ></div>
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 flex flex-col h-full flex-shrink-0 shadow-xl lg:shadow-sm transform ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 lg:static transition-transform duration-300 ease-in-out`}
      >
        {/* Logo Area */}
        <div className="h-16 sm:h-20 flex items-center justify-between px-6 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            {!isDark ? (
              <img
                src="/imagenes/logo/photoLogoPandaFitnessParaFondoClaro.png"
                alt="Panda Fitness"
                className="h-10 sm:h-12 w-auto object-contain transition-all duration-200"
              />
            ) : (
              <img
                src="/imagenes/logo/PhotoLogoPandaFitnessParaFondoOscuro.png"
                alt="Panda Fitness"
                className="h-10 sm:h-12 w-auto object-contain transition-all duration-200"
              />
            )}
            <span className="text-panda-textMain font-black text-xl tracking-tighter uppercase">
              Admin
            </span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 focus:outline-none transition-colors"
            aria-label="Cerrar menú lateral"
          >
            <i className="ph ph-x text-xl"></i>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1 no-scrollbar">
          <button
            onClick={() => handleSwitchView('dashboard')}
            className={`nav-btn w-full flex items-center px-3 py-2.5 rounded-lg transition-colors group ${
              activeView === 'dashboard'
                ? 'bg-blue-50 text-panda-blue font-semibold'
                : 'text-gray-600 hover:bg-gray-50 hover:text-panda-textMain font-medium'
            }`}
          >
            <i
              className={`ph ph-squares-four text-xl mr-3 ${
                activeView === 'dashboard'
                  ? 'text-panda-blue'
                  : 'text-gray-400 group-hover:text-panda-blue'
              }`}
            ></i>
            <span>Dashboard</span>
          </button>

          <div className="pt-4 pb-2">
            <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Gestión Core
            </p>
          </div>

          <button
            onClick={() => handleSwitchView('planes')}
            className={`nav-btn w-full flex items-center px-3 py-2.5 rounded-lg transition-colors group ${
              activeView === 'planes'
                ? 'bg-blue-50 text-panda-blue font-semibold'
                : 'text-gray-600 hover:bg-gray-50 hover:text-panda-textMain font-medium'
            }`}
          >
            <i
              className={`ph ph-ticket text-xl mr-3 ${
                activeView === 'planes'
                  ? 'text-panda-blue'
                  : 'text-gray-400 group-hover:text-panda-blue'
              }`}
            ></i>
            <span>Planes &amp; Membresías</span>
          </button>

          <button
            onClick={() => handleSwitchView('clases')}
            className={`nav-btn w-full flex items-center px-3 py-2.5 rounded-lg transition-colors group ${
              activeView === 'clases'
                ? 'bg-blue-50 text-panda-blue font-semibold'
                : 'text-gray-600 hover:bg-gray-50 hover:text-panda-textMain font-medium'
            }`}
          >
            <i
              className={`ph ph-calendar-check text-xl mr-3 ${
                activeView === 'clases'
                  ? 'text-panda-blue'
                  : 'text-gray-400 group-hover:text-panda-blue'
              }`}
            ></i>
            <span>Clases Grupales</span>
          </button>

          <button
            onClick={() => handleSwitchView('personal')}
            className={`nav-btn w-full flex items-center px-3 py-2.5 rounded-lg transition-colors group ${
              activeView === 'personal'
                ? 'bg-blue-50 text-panda-blue font-semibold'
                : 'text-gray-600 hover:bg-gray-50 hover:text-panda-textMain font-medium'
            }`}
          >
            <i
              className={`ph ph-users text-xl mr-3 ${
                activeView === 'personal'
                  ? 'text-panda-blue'
                  : 'text-gray-400 group-hover:text-panda-blue'
              }`}
            ></i>
            <span>Personal y Permisos</span>
          </button>

          <button
            onClick={() => handleSwitchView('inventario')}
            className={`nav-btn w-full flex items-center px-3 py-2.5 rounded-lg transition-colors group ${
              activeView === 'inventario'
                ? 'bg-blue-50 text-panda-blue font-semibold'
                : 'text-gray-600 hover:bg-gray-50 hover:text-panda-textMain font-medium'
            }`}
          >
            <i
              className={`ph ph-package text-xl mr-3 ${
                activeView === 'inventario'
                  ? 'text-panda-blue'
                  : 'text-gray-400 group-hover:text-panda-blue'
              }`}
            ></i>
            <span>Control de Inventario</span>
          </button>

          <div className="pt-4 pb-2">
            <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Finanzas &amp; Sistema
            </p>
          </div>

          <button
            onClick={() => handleSwitchView('caja')}
            className={`nav-btn w-full flex items-center px-3 py-2.5 rounded-lg transition-colors group ${
              activeView === 'caja'
                ? 'bg-blue-50 text-panda-blue font-semibold'
                : 'text-gray-600 hover:bg-gray-50 hover:text-panda-textMain font-medium'
            }`}
          >
            <i
              className={`ph ph-wallet text-xl mr-3 ${
                activeView === 'caja'
                  ? 'text-panda-blue'
                  : 'text-gray-400 group-hover:text-panda-blue'
              }`}
            ></i>
            <span>Cierre de Caja</span>
          </button>

          <button
            onClick={() => handleSwitchView('ajustes')}
            className={`nav-btn w-full flex items-center px-3 py-2.5 rounded-lg transition-colors group ${
              activeView === 'ajustes'
                ? 'bg-blue-50 text-panda-blue font-semibold'
                : 'text-gray-600 hover:bg-gray-50 hover:text-panda-textMain font-medium'
            }`}
          >
            <i
              className={`ph ph-gear text-xl mr-3 ${
                activeView === 'ajustes'
                  ? 'text-panda-blue'
                  : 'text-gray-400 group-hover:text-panda-blue'
              }`}
            ></i>
            <span>Ajustes Técnicos</span>
          </button>
        </nav>

        {/* User Profile (Bottom) */}
        <div className="p-4 border-t border-gray-100 flex-shrink-0 bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center min-w-0">
              <div className="w-9 h-9 rounded-full bg-panda-blue text-white flex items-center justify-center font-bold text-sm shadow-sm flex-shrink-0">
                {adminInitials}
              </div>
              <div className="ml-3 truncate">
                <p className="text-sm font-medium text-gray-900 truncate">{adminDisplayName}</p>
                <p className="text-xs text-gray-500 truncate">Master Access</p>
              </div>
            </div>
            <button
              onClick={handleLogoutClick}
              title="Cerrar Sesión"
              className="p-2 text-gray-400 hover:text-panda-red hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
            >
              <i className="ph ph-sign-out text-lg"></i>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

