function formatDate(dateStr) {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('es-PE', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
}

export default function PerfilView({
    perfilTab,
    onChangeTab,
    resumen,
    progreso,
    finanzas,
    isDark,
    onToggleTheme
}) {
    const perfil = resumen?.perfil;
    const membresia = finanzas?.membresia || resumen?.membresia;
    const recibos = finanzas?.recibos || [];
    const historial = progreso?.historialAntropometria || [];
    const ultima = progreso?.ultimaMedicion;
    const logros = progreso?.logros || [];

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Cabecera Perfil + Apariencia */}
            <div className="bg-white border border-gray-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-panda-blue text-white font-black text-xl flex items-center justify-center shadow-sm">
                        {(perfil?.nombre?.[0] || 'S').toUpperCase()}
                        {(perfil?.apellido?.[0] || '').toUpperCase()}
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">
                            {perfil?.nombreCompleto || 'Socio'}
                        </h2>
                        <p className="text-xs text-gray-500">
                            DNI: {perfil?.dni || '-'} • {perfil?.email || '-'}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                            Código: {perfil?.codigoSocio || 'PF-0000'}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onToggleTheme}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-colors self-start sm:self-auto"
                >
                    <i className={`ph ${isDark ? 'ph-sun' : 'ph-moon'} text-base`}></i>
                    <span>{isDark ? 'Modo Claro' : 'Modo Oscuro'}</span>
                </button>
            </div>

            {/* Tabs Progreso / Finanzas */}
            <div className="inline-flex p-1 rounded-2xl bg-gray-200/80 gap-1">
                <button
                    type="button"
                    onClick={() => onChangeTab('progreso')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                        perfilTab === 'progreso'
                            ? 'bg-white text-gray-900 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                    }`}
                >
                    Mi Progreso
                </button>
                <button
                    type="button"
                    onClick={() => onChangeTab('finanzas')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                        perfilTab === 'finanzas'
                            ? 'bg-white text-gray-900 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                    }`}
                >
                    Finanzas &amp; Pagos
                </button>
            </div>

            {perfilTab === 'progreso' ? (
                <div className="space-y-6">
                    {/* Métricas físicas */}
                    <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                        <h3 className="font-bold text-gray-900 text-base mb-4">
                            Evaluación Antropométrica
                        </h3>
                        {ultima ? (
                            <>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                                    <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-100">
                                        <p className="text-[11px] text-gray-500">Peso Actual</p>
                                        <p className="text-xl font-black text-gray-900 mt-0.5">
                                            {ultima.peso_kg} kg
                                        </p>
                                    </div>
                                    <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-100">
                                        <p className="text-[11px] text-gray-500">Estatura</p>
                                        <p className="text-xl font-black text-gray-900 mt-0.5">
                                            {ultima.estatura_cm} cm
                                        </p>
                                    </div>
                                    <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-100">
                                        <p className="text-[11px] text-gray-500">IMC</p>
                                        <p className="text-xl font-black text-panda-blue mt-0.5">
                                            {ultima.imc}
                                        </p>
                                    </div>
                                    <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-100">
                                        <p className="text-[11px] text-gray-500">Último Control</p>
                                        <p className="text-sm font-bold text-gray-800 mt-1.5">
                                            {formatDate(ultima.fecha_registro)}
                                        </p>
                                    </div>
                                </div>

                                {historial.length > 1 && (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-xs border-collapse">
                                            <thead>
                                                <tr className="border-b border-gray-200 text-gray-500 uppercase">
                                                    <th className="py-2 pr-4">Fecha</th>
                                                    <th className="py-2 pr-4">Peso</th>
                                                    <th className="py-2 pr-4">IMC</th>
                                                    <th className="py-2 pr-4">Cintura</th>
                                                    <th className="py-2">Pecho</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {historial.map((h) => (
                                                    <tr key={h.id}>
                                                        <td className="py-2.5 pr-4 font-medium text-gray-800">
                                                            {formatDate(h.fecha_registro)}
                                                        </td>
                                                        <td className="py-2.5 pr-4">{h.peso_kg} kg</td>
                                                        <td className="py-2.5 pr-4 font-semibold text-panda-blue">
                                                            {h.imc}
                                                        </td>
                                                        <td className="py-2.5 pr-4">
                                                            {h.cintura_cm ? `${h.cintura_cm} cm` : '-'}
                                                        </td>
                                                        <td className="py-2.5">
                                                            {h.pecho_cm ? `${h.pecho_cm} cm` : '-'}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </>
                        ) : (
                            <p className="text-sm text-gray-500">
                                Aún no tienes mediciones registradas. Solicita tu evaluación física a un
                                entrenador.
                            </p>
                        )}
                    </div>

                    {/* Logros Digitales */}
                    <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                        <h3 className="font-bold text-gray-900 text-base mb-4">Mis Logros Digitales</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {logros.map((logro) => (
                                <div
                                    key={logro.id}
                                    className={`p-4 rounded-2xl border flex items-start gap-3 ${
                                        logro.desbloqueado
                                            ? 'bg-emerald-50/60 border-emerald-200'
                                            : 'bg-gray-50 border-gray-200 opacity-70'
                                    }`}
                                >
                                    <div
                                        className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                                            logro.desbloqueado
                                                ? 'bg-emerald-600 text-white'
                                                : 'bg-gray-200 text-gray-500'
                                        }`}
                                    >
                                        <i className={`ph-fill ${logro.icono} text-xl`}></i>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-gray-900">{logro.titulo}</h4>
                                        <p className="text-xs text-gray-500 mt-0.5">{logro.descripcion}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Tarjeta plan actual */}
                    <div className="bg-gradient-to-r from-panda-blue to-blue-800 rounded-2xl p-6 text-white shadow-md">
                        <p className="text-xs uppercase tracking-wider text-blue-200 font-bold">
                            Plan Actual
                        </p>
                        <div className="flex flex-wrap items-baseline justify-between gap-2 mt-1">
                            <h3 className="text-2xl font-bold">
                                {membresia?.planNombre || 'Sin plan activo'}
                            </h3>
                            <span className="text-3xl font-black">
                                S/ {Number(membresia?.precio || 0).toFixed(2)}
                            </span>
                        </div>
                        <p className="text-xs text-blue-100 mt-2">
                            Estado: <strong>{membresia?.estado || 'Vencida'}</strong>
                            {membresia?.fechaFin ? ` • Vigente hasta ${formatDate(membresia.fechaFin)}` : ''}
                        </p>
                    </div>

                    {/* Historial de recibos */}
                    <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                        <h3 className="font-bold text-gray-900 text-base mb-4">
                            Historial de Recibos &amp; Boletas
                        </h3>
                        {recibos.length === 0 ? (
                            <p className="text-sm text-gray-500">
                                Todavía no tienes pagos o compras registradas en tu historial.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                                    <thead>
                                        <tr className="border-b border-gray-200 text-gray-500 text-xs uppercase">
                                            <th className="py-2.5 pr-4">Código</th>
                                            <th className="py-2.5 pr-4">Concepto</th>
                                            <th className="py-2.5 pr-4">Método</th>
                                            <th className="py-2.5 pr-4">Fecha</th>
                                            <th className="py-2.5 text-right">Monto</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {recibos.map((r) => (
                                            <tr key={r.id}>
                                                <td className="py-3 pr-4 font-mono text-xs text-gray-600">
                                                    {r.id}
                                                </td>
                                                <td className="py-3 pr-4 font-semibold text-gray-900">
                                                    {r.concepto}
                                                </td>
                                                <td className="py-3 pr-4 capitalize text-gray-600">
                                                    {r.metodoPago}
                                                </td>
                                                <td className="py-3 pr-4 text-gray-500">
                                                    {formatDate(r.fecha)}
                                                </td>
                                                <td className="py-3 text-right font-bold text-gray-900">
                                                    S/ {Number(r.monto || 0).toFixed(2)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
