export default function TurnoView({
  coachDisplayName,
  resumen,
  novedades,
  notaSala,
  setNotaSala,
  guardandoNotaSala,
  guardarNovedadSala,
  triggerToast
}) {
  return (
    <div id="view-turno" className="trainer-view block animate-fade-in max-w-5xl mx-auto space-y-4 sm:space-y-6 pb-8">
      <div className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 pb-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-orange-50 text-orange-700 flex items-center justify-center font-bold text-2xl flex-shrink-0 border-2 border-orange-200">
              <i className="ph ph-barbell"></i>
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                Coach {coachDisplayName}
              </h2>
              <p className="text-xs sm:text-sm text-gray-500">
                Head Coach • Especialidad Musculación &amp; Acondicionamiento
              </p>
              <span className="inline-block mt-1 px-2.5 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                Turno Activo • Acceso Entrenador (rol_id: 2)
              </span>
            </div>
          </div>

          <div className="flex gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() =>
                triggerToast(
                  'Marcación Registrada',
                  'Tu asistencia de hoy está validada en el sistema de RRHH.'
                )
              }
              className="flex-1 sm:flex-none bg-panda-blue hover:bg-panda-blueHover text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-md shadow-panda-blue/20"
            >
              <i className="ph ph-clock-countdown mr-1"></i> Ver Marcaciones
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mt-5">
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
            <p className="text-xs font-medium text-gray-500">Asistencias del Día</p>
            <h4 className="text-base font-bold text-gray-900 mt-1">
              {resumen.asistenciasHoy} Ingresos
            </h4>
            <p className="text-[11px] text-green-600 mt-1">✓ Sincronizado con recepción</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
            <p className="text-xs font-medium text-gray-500">Alumnos en Sala Ahora</p>
            <h4 className="text-base font-bold text-gray-900 mt-1">
              {resumen.enSala} / {resumen.maxCapacidad} Miembros
            </h4>
            <p className="text-[11px] text-gray-500 mt-1">Ocupación al {resumen.porcentajeAforo}%</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
            <p className="text-xs font-medium text-gray-500">Rutinas Asignadas</p>
            <h4 className="text-base font-bold text-gray-900 mt-1">
              {resumen.rutinasAsignadas} Activas
            </h4>
            <p className="text-[11px] text-panda-blue mt-1">Registradas en base de datos</p>
          </div>
        </div>
      </div>

      {/* Cuaderno de Novedades de Sala (Conectado a MySQL) */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-3">
        <h3 className="font-bold text-gray-900 text-sm sm:text-base flex items-center gap-2">
          <i className="ph ph-note-pencil text-panda-blue text-lg"></i> Cuaderno de Novedades de Sala
        </h3>
        <p className="text-xs text-gray-500">
          Escribe cualquier novedad sobre máquinas, mancuernas o incidentes para el siguiente turno.
        </p>
        <textarea
          rows="3"
          value={notaSala}
          onChange={(e) => setNotaSala(e.target.value)}
          placeholder="Ej: La polea cruzada derecha hace un leve chirrido. Ya se informó a mantenimiento..."
          className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm text-gray-900 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
        ></textarea>
        <div className="flex justify-end">
          <button
            type="button"
            disabled={guardandoNotaSala}
            onClick={guardarNovedadSala}
            className="bg-gray-900 hover:bg-black disabled:opacity-60 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all"
          >
            {guardandoNotaSala ? 'Guardando...' : 'Guardar Nota'}
          </button>
        </div>

        {/* Historial reciente de novedades */}
        {novedades.length > 0 && (
          <div className="pt-4 border-t border-gray-100 space-y-2">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Últimas Novedades Registradas
            </p>
            {novedades.map((nov) => (
              <div
                key={nov.id}
                className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-xs text-gray-700"
              >
                <p className="font-medium text-gray-900">{nov.nota}</p>
                <p className="text-[11px] text-gray-400 mt-1">
                  {nov.autor} •{' '}
                  {new Date(nov.creadoEn).toLocaleString('es-PE', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
