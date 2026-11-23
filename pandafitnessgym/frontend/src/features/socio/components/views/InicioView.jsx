function formatDate(dateStr) {
    if (!dateStr) return 'Sin fecha';
    return new Date(dateStr).toLocaleDateString('es-PE', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
}

export default function InicioView({ resumen, onSwitchView, onOpenQr }) {
    const perfil = resumen?.perfil;
    const membresia = resumen?.membresia;
    const rutinaActiva = resumen?.rutinaActiva;
    const proximaClase = resumen?.proximaClase;
    const asistencias = resumen?.asistencias;

    const isActiva = Boolean(membresia?.activa);
    const todayLabel = new Date().toLocaleDateString('es-PE', {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
    });

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Hero Membresía */}
            <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-panda-blue rounded-3xl p-5 sm:p-6 text-white shadow-lg relative overflow-hidden">
                <div className="absolute -right-6 -top-6 text-white/5 pointer-events-none">
                    <i className="ph-fill ph-check-circle text-9xl"></i>
                </div>
                <div className="relative z-10">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2">
                            <span
                                className={`w-2.5 h-2.5 rounded-full ${
                                    isActiva ? 'bg-green-400 animate-pulse' : 'bg-red-400'
                                }`}
                            ></span>
                            <span
                                className={`text-xs font-bold uppercase tracking-wider ${
                                    isActiva ? 'text-green-400' : 'text-red-300'
                                }`}
                            >
                                Membresía {membresia?.estado || 'Inactiva'}
                            </span>
                        </div>
                        <span className="text-xs font-semibold text-gray-300">
                            Socio #{perfil?.codigoSocio || 'PF-0000'}
                        </span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-bold text-white mb-1">
                        {membresia?.planNombre || 'Sin plan activo'}
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-300 mb-5">
                        {membresia?.fechaFin
                            ? isActiva
                                ? `Vence en ${membresia.diasRestantes} días (${formatDate(membresia.fechaFin)})`
                                : `Venció el ${formatDate(membresia.fechaFin)} • Acércate a recepción para renovar`
                            : membresia?.planDescripcion}
                    </p>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={() => onSwitchView('perfil', 'finanzas')}
                            className="text-xs sm:text-sm font-bold bg-white text-gray-900 hover:bg-gray-100 px-4 py-2.5 rounded-xl shadow-md transition-all active:scale-95 flex items-center gap-1.5"
                        >
                            <i className="ph ph-credit-card text-base text-panda-blue"></i>
                            <span>Finanzas y Pagos</span>
                        </button>
                        <button
                            type="button"
                            onClick={onOpenQr}
                            className="text-xs sm:text-sm font-bold bg-white/10 hover:bg-white/20 text-white border border-white/20 px-4 py-2.5 rounded-xl transition-colors flex items-center gap-1.5"
                        >
                            <i className="ph ph-qr-code text-base"></i>
                            <span>Abrir Pase QR</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Resumen del día */}
            <div>
                <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-3 flex flex-wrap items-center gap-2">
                    <span>Tu Día de Entrenamiento</span>
                    <span className="text-xs text-gray-500 font-normal capitalize">• {todayLabel}</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Tarjeta Rutina */}
                    <button
                        type="button"
                        onClick={() => onSwitchView('rutina')}
                        className="text-left bg-white border border-gray-200 p-5 rounded-2xl shadow-sm hover:border-panda-red hover:shadow-md transition-all group"
                    >
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-11 h-11 rounded-2xl bg-red-50 text-panda-red flex items-center justify-center group-hover:scale-105 transition-transform">
                                <i className="ph-fill ph-barbell text-2xl"></i>
                            </div>
                            <span className="text-[11px] font-bold text-panda-red bg-red-50 px-2 py-0.5 rounded-md">
                                {rutinaActiva ? rutinaActiva.frecuenciaSemanal : 'Pendiente'}
                            </span>
                        </div>
                        <h4 className="font-bold text-gray-900 text-base group-hover:text-panda-red transition-colors">
                            {rutinaActiva ? rutinaActiva.nombre : 'Sin rutina asignada'}
                        </h4>
                        <p className="text-xs text-gray-500 mt-1">
                            {rutinaActiva
                                ? `${rutinaActiva.totalEjercicios} ejercicios • ${rutinaActiva.entrenador}`
                                : 'Solicita una rutina personalizada a tu entrenador en sala.'}
                        </p>
                        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-panda-red">
                            <span>{rutinaActiva ? 'Ir a mi rutina' : 'Ver detalle'}</span>
                            <i className="ph ph-arrow-right group-hover:translate-x-1 transition-transform"></i>
                        </div>
                    </button>

                    {/* Tarjeta Próxima Clase */}
                    <button
                        type="button"
                        onClick={() => onSwitchView('reservas')}
                        className="text-left bg-white border border-gray-200 p-5 rounded-2xl shadow-sm hover:border-panda-blue hover:shadow-md transition-all group"
                    >
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-11 h-11 rounded-2xl bg-blue-50 text-panda-blue flex items-center justify-center group-hover:scale-105 transition-transform">
                                <i className="ph-fill ph-users text-2xl"></i>
                            </div>
                            <span className="text-[11px] font-bold text-panda-blue bg-blue-50 px-2 py-0.5 rounded-md">
                                {proximaClase ? proximaClase.horaInicio : 'Explorar'}
                            </span>
                        </div>
                        <h4 className="font-bold text-gray-900 text-base group-hover:text-panda-blue transition-colors">
                            {proximaClase ? proximaClase.nombre : 'Sin clase reservada'}
                        </h4>
                        <p className="text-xs text-gray-500 mt-1">
                            {proximaClase
                                ? `${proximaClase.instructor} • ${proximaClase.sala}`
                                : 'Reserva tu lugar en Spinning, CrossFit, Zumba o HIIT.'}
                        </p>
                        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-panda-blue">
                            <span>{proximaClase ? 'Gestionar reserva' : 'Reservar una clase'}</span>
                            <i className="ph ph-arrow-right group-hover:translate-x-1 transition-transform"></i>
                        </div>
                    </button>

                    {/* Tarjeta Asistencias */}
                    <button
                        type="button"
                        onClick={() => onSwitchView('perfil', 'progreso')}
                        className="text-left bg-white border border-gray-200 p-5 rounded-2xl shadow-sm hover:border-emerald-500 hover:shadow-md transition-all group"
                    >
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                                <i className="ph-fill ph-fire text-2xl"></i>
                            </div>
                            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                                Este mes
                            </span>
                        </div>
                        <h4 className="font-bold text-gray-900 text-base">
                            {asistencias?.visitasMes ?? 0} asistencias este mes
                        </h4>
                        <p className="text-xs text-gray-500 mt-1">
                            Total acumulado: {asistencias?.visitasTotal ?? 0} visitas registradas.
                        </p>
                        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-emerald-600">
                            <span>Ver mi progreso</span>
                            <i className="ph ph-arrow-right group-hover:translate-x-1 transition-transform"></i>
                        </div>
                    </button>
                </div>
            </div>
        </div>
    );
}
