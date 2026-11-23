const VIEW_TITLES = {
    inicio: 'Mi Inicio',
    rutina: 'Mi Rutina',
    reservas: 'Clases & Reservas',
    perfil: 'Mi Perfil'
};

export default function SocioHeader({
    activeView,
    socioFirstName,
    socioInitials,
    isDark,
    onToggleTheme,
    onOpenQr,
    onLogout
}) {
    return (
        <header className="h-16 bg-white border-b border-gray-200 px-4 sm:px-6 flex items-center justify-between flex-shrink-0 z-10">
            <div className="flex items-center gap-3 min-w-0">
                <img
                    src={
                        isDark
                            ? '/imagenes/logo/PhotoLogoPandaFitnessParaFondoOscuro.png'
                            : '/imagenes/logo/photoLogoPandaFitnessParaFondoClaro.png'
                    }
                    alt="Panda Fitness"
                    className="h-9 w-auto object-contain md:hidden"
                />
                <div className="min-w-0">
                    <h1 className="text-base sm:text-lg font-bold text-gray-900 truncate">
                        {VIEW_TITLES[activeView] || 'Portal de Socio'}
                    </h1>
                    <p className="text-xs text-gray-500 hidden sm:block">
                        Hola, {socioFirstName} • ¡A entrenar con todo hoy!
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
                <button
                    type="button"
                    onClick={onOpenQr}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-panda-red hover:bg-panda-redHover text-white text-xs font-bold shadow-sm transition-colors"
                >
                    <i className="ph ph-qr-code text-base"></i>
                    <span className="hidden sm:inline">Mi Pase QR</span>
                </button>

                <button
                    type="button"
                    onClick={onToggleTheme}
                    className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors"
                    title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                >
                    <i className={`ph ${isDark ? 'ph-sun' : 'ph-moon'} text-lg`}></i>
                </button>

                <button
                    type="button"
                    onClick={onLogout}
                    className="md:hidden w-9 h-9 rounded-xl bg-gray-100 hover:bg-red-50 text-gray-600 hover:text-panda-red flex items-center justify-center transition-colors"
                    title="Cerrar sesión"
                >
                    <i className="ph ph-sign-out text-lg"></i>
                </button>

                <div className="w-9 h-9 rounded-full bg-panda-blue text-white font-bold text-xs flex items-center justify-center shadow-sm">
                    {socioInitials}
                </div>
            </div>
        </header>
    );
}
