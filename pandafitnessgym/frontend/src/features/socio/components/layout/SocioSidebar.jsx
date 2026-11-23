export default function SocioSidebar({
    activeView,
    perfilTab,
    onSwitchView,
    onOpenQr,
    onLogout,
    isDark,
    socioName
}) {
    const isNavActive = (view, tab = null) => {
        if (view !== 'perfil') return activeView === view;
        return activeView === 'perfil' && perfilTab === tab;
    };

    const navItemClass = (active) =>
        active
            ? 'w-full flex items-center px-3 py-2.5 rounded-xl bg-red-50 text-panda-red font-bold transition-all'
            : 'w-full flex items-center px-3 py-2.5 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium transition-all';

    return (
        <aside className="hidden md:flex w-64 bg-white border-r border-gray-200 flex-col h-full flex-shrink-0 z-20 shadow-sm">
            {/* Logo */}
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
                    <span className="text-gray-900 font-black text-xl tracking-tighter uppercase">
                        Socio
                    </span>
                </div>
            </div>

            {/* Navegación */}
            <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1.5 no-scrollbar">
                <button
                    type="button"
                    onClick={() => onSwitchView('inicio')}
                    className={navItemClass(isNavActive('inicio'))}
                >
                    <i className="ph-fill ph-house text-xl mr-3"></i>
                    <span>Mi Inicio</span>
                </button>

                <button
                    type="button"
                    onClick={() => onSwitchView('rutina')}
                    className={navItemClass(isNavActive('rutina'))}
                >
                    <i className="ph ph-barbell text-xl mr-3"></i>
                    <span>Mi Rutina</span>
                </button>

                <button
                    type="button"
                    onClick={() => onSwitchView('reservas')}
                    className={navItemClass(isNavActive('reservas'))}
                >
                    <i className="ph ph-calendar-check text-xl mr-3"></i>
                    <span>Clases &amp; Reservas</span>
                </button>

                <button
                    type="button"
                    onClick={() => onSwitchView('perfil', 'progreso')}
                    className={navItemClass(isNavActive('perfil', 'progreso'))}
                >
                    <i className="ph ph-chart-line-up text-xl mr-3"></i>
                    <span>Mi Progreso</span>
                </button>

                <button
                    type="button"
                    onClick={() => onSwitchView('perfil', 'finanzas')}
                    className={navItemClass(isNavActive('perfil', 'finanzas'))}
                >
                    <i className="ph ph-credit-card text-xl mr-3"></i>
                    <span>Finanzas &amp; Pagos</span>
                </button>
            </nav>

            {/* Tarjeta QR rápida */}
            <div className="p-4 mx-3 mb-3 bg-gradient-to-br from-red-50 to-orange-50 border border-red-100 rounded-2xl flex flex-col items-center text-center">
                <button
                    type="button"
                    onClick={onOpenQr}
                    className="w-12 h-12 bg-white rounded-xl shadow-sm border border-red-200 flex items-center justify-center text-panda-red hover:scale-105 active:scale-95 transition-transform mb-2"
                    aria-label="Abrir pase digital QR"
                >
                    <i className="ph ph-qr-code text-2xl"></i>
                </button>
                <p className="text-xs font-bold text-gray-900">Pase Digital QR</p>
                <p className="text-[11px] text-gray-500 mt-0.5">Escanea en torniquete</p>
            </div>

            {/* Footer usuario + Logout */}
            <div className="p-4 border-t border-gray-100 flex items-center justify-between gap-2">
                <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-900 truncate">{socioName}</p>
                    <p className="text-[11px] text-gray-500">Portal de Socio</p>
                </div>
                <button
                    type="button"
                    onClick={onLogout}
                    className="p-2 rounded-lg text-gray-500 hover:text-panda-red hover:bg-red-50 transition-colors"
                    title="Cerrar sesión"
                >
                    <i className="ph ph-sign-out text-lg"></i>
                </button>
            </div>
        </aside>
    );
}
