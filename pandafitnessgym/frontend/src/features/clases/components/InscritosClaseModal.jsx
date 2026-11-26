import ModalPortal from '../../../components/ModalPortal';

export default function InscritosClaseModal({
  isOpen,
  onClose,
  data,
  loading,
  procesandoCancelacionId,
  onCancelarReserva
}) {
  if (!isOpen) return null;

  const clase = data?.clase;
  const inscritos = Array.isArray(data?.inscritos) ? data.inscritos : [];
  const resumen = data?.resumen;

  return (
    <ModalPortal>
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        className="fixed inset-0 z-50 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
      >
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-gray-100 overflow-hidden flex flex-col max-h-[88vh]">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
          <div className="min-w-0">
            <h3 className="font-bold text-gray-900 text-base truncate">
              Inscritos: {clase?.nombre || 'Clase Grupal'}
            </h3>
            <p className="text-xs text-gray-500 mt-0.5 truncate">
              {data?.fecha} • {clase?.horaInicio} - {clase?.horaFin} • Entrenador: {clase?.entrenadorNombre || clase?.instructor}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg"
          >
            <i className="ph ph-x text-xl"></i>
          </button>
        </div>

        {/* Resumen */}
        {resumen && (
          <div className="px-6 py-3 bg-blue-50/50 border-b border-gray-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-3">
              <span className="font-bold text-gray-800">
                Inscritos: {resumen.totalInscritos}/{resumen.cupoMaximo}
              </span>
              <span className="text-green-700 font-semibold">
                Asistieron: {resumen.asistentes}
              </span>
            </div>
            <span className="text-[11px] text-gray-500">
              <i className="ph ph-info mr-1"></i>La asistencia la marca el entrenador
            </span>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5 space-y-2.5">
          {loading ? (
            <div className="py-10 text-center text-xs text-gray-500 flex items-center justify-center gap-2">
              <i className="ph ph-spinner animate-spin text-xl text-panda-blue"></i>
              <span>Cargando lista de inscritos...</span>
            </div>
          ) : inscritos.length === 0 ? (
            <div className="py-10 text-center text-gray-400 space-y-1">
              <i className="ph ph-users text-3xl text-gray-300"></i>
              <p className="text-xs font-bold text-gray-600">Sin socios inscritos aún</p>
              <p className="text-[11px]">
                Los socios pueden reservar desde su Portal o puedes inscribirlos desde recepción.
              </p>
            </div>
          ) : (
            inscritos.map((item) => (
              <div
                key={item.reservaId}
                className="flex items-center justify-between gap-3 p-3 rounded-xl border border-gray-200 bg-white"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-blue-50 text-panda-blue border border-blue-100 flex items-center justify-center font-bold text-xs flex-shrink-0">
                    {item.iniciales}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{item.nombre}</p>
                    <p className="text-[11px] text-gray-500 truncate">
                      DNI: {item.dni} • {item.plan}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {item.asistio ? (
                    <span className="px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-[11px] font-bold flex items-center gap-1">
                      <i className="ph-bold ph-check"></i>
                      <span>Asistió</span>
                    </span>
                  ) : (
                    <>
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 text-panda-blue text-[10px] font-bold">
                        Confirmado
                      </span>
                      <button
                        type="button"
                        disabled={procesandoCancelacionId === item.reservaId}
                        onClick={() => onCancelarReserva(item.reservaId, item.nombre)}
                        className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-panda-red text-[11px] font-bold transition-colors disabled:opacity-50"
                        title="Cancelar reserva y liberar cupo"
                      >
                        {procesandoCancelacionId === item.reservaId ? '...' : 'Liberar'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="px-6 py-3.5 border-t border-gray-100 bg-gray-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
    </ModalPortal>
  );
}
