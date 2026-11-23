import { buildUpcomingDates } from '../../hooks/useSocioPortal';

export default function ReservasView({
    fechaClases,
    clases,
    cargandoClases,
    procesandoClaseId,
    onCambiarFecha,
    onReservar,
    onCancelar
}) {
    const dates = buildUpcomingDates(5);

    return (
        <div className="space-y-6 animate-fade-in">
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Clases Grupales Panda</h2>
                <p className="text-sm text-gray-500 mt-1">
                    Selecciona una fecha y asegura tu cupo en nuestras clases dirigidas.
                </p>
            </div>

            {/* Selector de fechas */}
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                {dates.map((d) => {
                    const selected = d.iso === fechaClases;
                    return (
                        <button
                            key={d.iso}
                            type="button"
                            onClick={() => onCambiarFecha(d.iso)}
                            className={`flex-shrink-0 px-4 py-2.5 rounded-2xl border text-center min-w-[76px] transition-all ${
                                selected
                                    ? 'bg-panda-red border-panda-red text-white shadow-md shadow-panda-red/20'
                                    : 'bg-white border-gray-200 text-gray-700 hover:border-panda-red'
                            }`}
                        >
                            <span
                                className={`block text-[11px] font-semibold uppercase ${
                                    selected ? 'text-red-100' : 'text-gray-500'
                                }`}
                            >
                                {d.label}
                            </span>
                            <span className="block text-lg font-black leading-tight mt-0.5">
                                {d.dayNumber}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Lista de clases */}
            {cargandoClases ? (
                <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-sm text-gray-500 flex items-center justify-center gap-2">
                    <i className="ph ph-spinner animate-spin text-xl text-panda-red"></i>
                    <span>Cargando clases disponibles...</span>
                </div>
            ) : clases.length === 0 ? (
                <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-sm text-gray-500">
                    No hay clases grupales programadas para esta fecha.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {clases.map((clase) => {
                        const sinCupo = clase.cuposDisponibles <= 0 && !clase.reservada;
                        const isBusy = procesandoClaseId === clase.id;

                        return (
                            <div
                                key={clase.id}
                                className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2 mb-2">
                                        <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-panda-blue text-xs font-bold">
                                            {clase.horaInicio} - {clase.horaFin}
                                        </span>
                                        <span
                                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                                clase.reservada
                                                    ? 'bg-green-100 text-green-700'
                                                    : sinCupo
                                                    ? 'bg-gray-100 text-gray-500'
                                                    : 'bg-orange-50 text-orange-700'
                                            }`}
                                        >
                                            {clase.reservada
                                                ? 'Cupo Reservado'
                                                : sinCupo
                                                ? 'Lleno'
                                                : `${clase.cuposDisponibles} cupos libres`}
                                        </span>
                                    </div>

                                    <h3 className="text-lg font-bold text-gray-900">{clase.nombre}</h3>
                                    <p className="text-xs text-gray-500 mt-1">
                                        <i className="ph ph-user mr-1"></i>
                                        {clase.instructor} • <i className="ph ph-map-pin mr-1"></i>
                                        {clase.sala}
                                    </p>
                                    <p className="text-[11px] text-gray-400 mt-1">
                                        Nivel: {clase.nivel} • {clase.diaSemana}
                                    </p>
                                </div>

                                <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-3">
                                    <span className="text-xs text-gray-500 font-medium">
                                        {clase.inscritos}/{clase.cupoMaximo} inscritos
                                    </span>

                                    {clase.reservada ? (
                                        <button
                                            type="button"
                                            disabled={isBusy}
                                            onClick={() => onCancelar(clase.id, clase.reservaId)}
                                            className="px-4 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-panda-red text-xs font-bold transition-colors disabled:opacity-50"
                                        >
                                            {isBusy ? 'Cancelando...' : 'Cancelar Reserva'}
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            disabled={sinCupo || isBusy}
                                            onClick={() => onReservar(clase.id)}
                                            className="px-4 py-2 rounded-xl bg-panda-blue hover:bg-panda-blueHover text-white text-xs font-bold shadow-sm transition-colors disabled:opacity-50"
                                        >
                                            {isBusy
                                                ? 'Reservando...'
                                                : sinCupo
                                                ? 'Sin Cupos'
                                                : 'Reservar Cupo'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
