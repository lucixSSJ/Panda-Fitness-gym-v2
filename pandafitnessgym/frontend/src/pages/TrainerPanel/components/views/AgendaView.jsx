import { useMemo } from 'react';
import { buildUpcomingDates } from '../../../../features/clases/services/clases.service';

export default function AgendaView({
  fecha,
  setFecha,
  clases = [],
  loading,
  error,
  onRecargar,
  onOpenPaseLista
}) {
  const dates = useMemo(() => buildUpcomingDates(7), []);
  const selectedDateMeta = dates.find((d) => d.iso === fecha) || dates[0];

  return (
    <div id="view-agenda" className="trainer-view block animate-fade-in max-w-5xl mx-auto space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-gray-900">Agenda &amp; Clases</h2>
          <p className="text-xs sm:text-sm text-gray-500">
            Revisa tus clases grupales asignadas y toma la asistencia oficial de los socios inscritos.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onRecargar(fecha)}
          disabled={loading}
          className="flex items-center gap-2 bg-white hover:bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200 text-xs sm:text-sm font-medium text-gray-700 shadow-sm capitalize"
        >
          <i className={`ph ph-arrows-clockwise text-panda-blue text-base ${loading ? 'animate-spin' : ''}`}></i>
          <span>{selectedDateMeta?.fullLabel || fecha}</span>
        </button>
      </div>

      {/* Selector de días */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {dates.map((d) => {
          const active = d.iso === fecha;
          return (
            <button
              key={d.iso}
              type="button"
              onClick={() => setFecha(d.iso)}
              className={`flex-shrink-0 px-3.5 py-2 rounded-2xl border text-center min-w-[74px] transition-all ${
                active
                  ? 'bg-panda-blue border-panda-blue text-white shadow-md shadow-panda-blue/20'
                  : 'bg-white border-gray-200 text-gray-700 hover:border-panda-blue'
              }`}
            >
              <span
                className={`block text-[10px] font-semibold uppercase ${
                  active ? 'text-blue-100' : 'text-gray-400'
                }`}
              >
                {d.label}
              </span>
              <span className="block text-base font-black leading-tight mt-0.5">{d.dayNumber}</span>
            </button>
          );
        })}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-panda-red rounded-xl p-4 flex items-center justify-between gap-3">
          <span className="text-xs sm:text-sm font-medium">{error}</span>
          <button
            type="button"
            onClick={() => onRecargar(fecha)}
            className="px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-bold"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* Lista de Clases del Día asignadas a este entrenador */}
      <div className="space-y-3 sm:space-y-4 pb-20 md:pb-4">
        {loading && clases.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-10 text-center text-sm text-gray-500 flex items-center justify-center gap-2">
            <i className="ph ph-spinner animate-spin text-xl text-panda-blue"></i>
            <span>Cargando tus clases programadas...</span>
          </div>
        ) : clases.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center space-y-2">
            <i className="ph ph-calendar-blank text-4xl text-gray-300"></i>
            <p className="text-sm font-bold text-gray-800">No tienes clases asignadas este día</p>
            <p className="text-xs text-gray-500">
              Las clases grupales que el Administrador asigne a tu perfil aparecerán aquí para tomar lista.
            </p>
          </div>
        ) : (
          clases.map((clase) => {
            const isEnCurso = clase.estadoHorario === 'en_curso';
            const isFinalizada = clase.estadoHorario === 'finalizada';

            return (
              <div
                key={clase.id}
                className={`bg-white rounded-xl p-4 sm:p-5 relative overflow-hidden transition-all ${
                  isEnCurso
                    ? 'border-2 border-panda-blue shadow-md shadow-panda-blue/10'
                    : isFinalizada
                      ? 'border border-gray-200 opacity-80 hover:opacity-100'
                      : 'border border-gray-200 shadow-sm'
                }`}
              >
                {isEnCurso && (
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-panda-blue"></div>
                )}

                <div className={`flex justify-between items-center mb-2 flex-wrap gap-2 ${isEnCurso ? 'pl-2' : ''}`}>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-md ${
                        isEnCurso
                          ? 'text-panda-blue bg-blue-50 border border-blue-100'
                          : 'text-gray-700 bg-gray-100'
                      }`}
                    >
                      {clase.horaInicio} - {clase.horaFin}
                    </span>

                    {isEnCurso ? (
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                        En Curso
                      </span>
                    ) : isFinalizada ? (
                      <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold">
                        Finalizada
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 bg-blue-50 text-panda-blue rounded-full text-xs font-semibold">
                        Programada
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-panda-blue">{clase.sala}</span>
                </div>

                <div className={isEnCurso ? 'pl-2' : ''}>
                  <h3 className="font-bold text-gray-900 text-lg sm:text-xl">{clase.nombre}</h3>
                  <div className="text-xs sm:text-sm text-gray-500 mt-1 mb-4 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span>
                      <i className="ph ph-users mr-1 text-panda-blue font-bold"></i>
                      <strong>{clase.inscritos} Inscritos</strong> de {clase.cupoMaximo} cupos (
                      {clase.ocupacionPorcentaje}% aforo)
                    </span>
                    <span className="text-green-700 font-semibold">
                      <i className="ph ph-check-circle mr-1"></i>
                      {clase.asistentes}/{clase.inscritos} presentes
                    </span>
                    <span className="text-gray-400">Nivel: {clase.nivel}</span>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenPaseLista(clase)}
                      className="flex-1 sm:flex-none bg-panda-blue hover:bg-panda-blueHover text-white py-2.5 px-5 rounded-xl text-sm font-semibold transition-all shadow-md shadow-panda-blue/20 flex items-center justify-center gap-2 active:scale-95"
                    >
                      <i className="ph ph-clipboard-text text-lg"></i>
                      <span>
                        {clase.asistentes > 0
                          ? `Editar Asistencia (${clase.asistentes}/${clase.inscritos})`
                          : `Pasar Lista (${clase.inscritos} Alumnos)`}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
