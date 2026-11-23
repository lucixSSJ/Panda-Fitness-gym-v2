export default function RutinaView({
    rutinaData,
    completedSets,
    routineProgress,
    onToggleSet
}) {
    const rutina = rutinaData?.rutina;
    const notaEntrenador = rutinaData?.notaEntrenador;

    if (!rutina) {
        return (
            <div className="bg-white border border-gray-200 rounded-3xl p-8 text-center shadow-sm max-w-2xl mx-auto">
                <div className="w-16 h-16 rounded-2xl bg-red-50 text-panda-red flex items-center justify-center mx-auto mb-4">
                    <i className="ph ph-barbell text-3xl"></i>
                </div>
                <h2 className="text-xl font-bold text-gray-900">Aún no tienes una rutina asignada</h2>
                <p className="text-sm text-gray-500 mt-2 max-w-md mx-auto">
                    Cuando tu entrenador te asigne un plan desde la App de Entrenador, aparecerá aquí con
                    tus ejercicios y series interactivas.
                </p>
                {notaEntrenador && (
                    <div className="mt-5 p-4 rounded-2xl bg-blue-50/60 border border-blue-100 text-left">
                        <p className="text-xs font-bold text-panda-blue uppercase tracking-wider mb-1">
                            Nota de tu entrenador
                        </p>
                        <p className="text-sm text-gray-700">{notaEntrenador}</p>
                    </div>
                )}
            </div>
        );
    }

    const ejercicios = rutina.ejercicios || [];

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Cabecera de la rutina */}
            <div className="bg-white border border-gray-200 rounded-3xl p-5 sm:p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-panda-red text-xs font-bold">
                                Rutina Activa
                            </span>
                            <span className="text-xs text-gray-500 font-medium">
                                {rutina.frecuenciaSemanal} • {rutina.vigencia}
                            </span>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900">{rutina.nombre}</h2>
                        <p className="text-xs text-gray-500 mt-1">
                            Asignada por <span className="font-semibold text-gray-700">{rutina.entrenador}</span>
                        </p>
                    </div>

                    <div className="min-w-[180px] bg-gray-50 rounded-2xl p-3.5 border border-gray-100">
                        <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                            <span className="text-gray-600">Avance de hoy</span>
                            <span className="text-panda-red">{routineProgress.percent}%</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-gray-200 overflow-hidden">
                            <div
                                className="h-full bg-panda-red rounded-full transition-all duration-300"
                                style={{ width: `${routineProgress.percent}%` }}
                            ></div>
                        </div>
                        <p className="text-[11px] text-gray-500 mt-1.5">
                            {routineProgress.completed} de {routineProgress.total} series completadas
                        </p>
                    </div>
                </div>

                {notaEntrenador && (
                    <div className="mt-4 p-3.5 rounded-2xl bg-blue-50/60 border border-blue-100 flex items-start gap-2.5">
                        <i className="ph-fill ph-info text-panda-blue text-lg mt-0.5"></i>
                        <div className="text-xs text-gray-700">
                            <span className="font-bold text-panda-blue block mb-0.5">Indicaciones del Coach:</span>
                            {notaEntrenador}
                        </div>
                    </div>
                )}
            </div>

            {/* Lista de ejercicios */}
            {ejercicios.length === 0 ? (
                <div className="bg-white border border-gray-200 rounded-2xl p-6 text-center text-sm text-gray-500">
                    Esta rutina aún no tiene ejercicios cargados.
                </div>
            ) : (
                <div className="space-y-4">
                    {ejercicios.map((ej, idx) => {
                        const totalSeries = Number(ej.series || 4);
                        return (
                            <div
                                key={ej.id || idx}
                                className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                                    <div className="flex items-center gap-3">
                                        <span className="w-9 h-9 rounded-xl bg-gray-900 text-white font-bold text-sm flex items-center justify-center">
                                            {idx + 1}
                                        </span>
                                        <div>
                                            <h3 className="font-bold text-gray-900 text-base">{ej.nombre}</h3>
                                            <p className="text-xs text-gray-500">
                                                {totalSeries} series × {ej.repeticiones || '10-12'} reps • Descanso{' '}
                                                {ej.descanso || '60s'}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                                    {Array.from({ length: totalSeries }).map((_, setIdx) => {
                                        const isDone = Boolean(completedSets[`${ej.id || idx}:${setIdx}`]);
                                        return (
                                            <button
                                                key={setIdx}
                                                type="button"
                                                onClick={() => onToggleSet(ej.id || idx, setIdx)}
                                                className={`px-3 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                                                    isDone
                                                        ? 'bg-panda-red border-panda-red text-white shadow-sm'
                                                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:border-panda-red'
                                                }`}
                                            >
                                                <i
                                                    className={`ph ${
                                                        isDone ? 'ph-check-circle' : 'ph-circle'
                                                    } text-base`}
                                                ></i>
                                                <span>Serie {setIdx + 1}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
