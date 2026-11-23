import { INITIAL_CLASES_AGENDA } from '../../constants/trainerConstants';

export default function AgendaView({ onOpenPaseLista, triggerToast }) {
  const fechaHoy = new Date().toLocaleDateString('es-PE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });

  return (
    <div id="view-agenda" className="trainer-view block animate-fade-in max-w-5xl mx-auto space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-gray-900">Agenda de Clases</h2>
          <p className="text-xs sm:text-sm text-gray-500">
            Horarios asignados, aforo en tiempo real y pase de lista.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-gray-200 text-xs sm:text-sm font-medium text-gray-700 shadow-sm capitalize">
          <i className="ph ph-calendar text-panda-blue text-base"></i>
          <span>{fechaHoy}</span>
        </div>
      </div>

      {/* Lista de Clases del Día */}
      <div className="space-y-3 sm:space-y-4 pb-20 md:pb-4">
        {INITIAL_CLASES_AGENDA.map((clase) => {
          if (clase.destacada) {
            return (
              <div
                key={clase.id}
                className="bg-white rounded-xl border-2 border-panda-blue p-4 sm:p-5 shadow-md shadow-panda-blue/10 relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-1.5 h-full bg-panda-blue"></div>
                <div className="flex justify-between items-center mb-2 pl-2 flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-panda-blue bg-blue-50 px-2.5 py-0.5 rounded-md border border-blue-100">
                      {clase.horario}
                    </span>
                    <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                      {clase.estado}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-panda-blue">{clase.sala}</span>
                </div>

                <div className="pl-2">
                  <h3 className="font-bold text-gray-900 text-lg sm:text-xl">{clase.titulo}</h3>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1 mb-4">
                    <i className="ph ph-users mr-1 text-panda-blue font-bold"></i>{' '}
                    <strong>{clase.inscritos} Inscritos</strong> de {clase.cupos} cupos (
                    {Math.round((clase.inscritos / clase.cupos) * 100)}% de aforo)
                  </p>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      type="button"
                      onClick={onOpenPaseLista}
                      className="flex-1 bg-panda-blue hover:bg-panda-blueHover text-white py-2.5 px-4 rounded-xl text-sm font-semibold transition-all shadow-md shadow-panda-blue/20 flex items-center justify-center active:scale-95"
                    >
                      <i className="ph ph-clipboard-text text-lg mr-2"></i> Pasar Lista ({clase.inscritos} Alumnos)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        triggerToast('Material Listo', 'Barras olímpicas y discos cargados en zona A.')
                      }
                      className="bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 px-4 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center"
                    >
                      <i className="ph ph-check-square-offset text-lg mr-1.5"></i> Ver WOD
                    </button>
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div
              key={clase.id}
              className={`bg-white rounded-xl border border-gray-200 p-4 sm:p-5 ${
                clase.estado === 'Finalizada'
                  ? 'opacity-70 hover:opacity-100 transition-opacity'
                  : 'shadow-sm'
              }`}
            >
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-bold text-gray-600 bg-gray-100 px-2.5 py-0.5 rounded-md">
                  {clase.horario}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                    clase.tipo === 'personalizado'
                      ? 'bg-blue-50 text-panda-blue'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {clase.estado}
                </span>
              </div>
              <h3 className="font-bold text-gray-900 text-base sm:text-lg">{clase.titulo}</h3>
              <p className="text-xs text-gray-500 mt-1 flex flex-wrap items-center gap-3">
                <span>
                  <i className="ph ph-map-pin mr-1 text-gray-400"></i> {clase.sala}
                </span>
                <span>
                  <i
                    className={`ph ${
                      clase.tipo === 'personalizado' ? 'ph-barbell' : 'ph-users'
                    } mr-1 text-gray-400`}
                  ></i>{' '}
                  {clase.detalle}
                </span>
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
