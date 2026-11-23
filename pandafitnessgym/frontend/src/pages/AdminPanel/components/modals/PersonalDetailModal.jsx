export default function PersonalDetailModal({
  detailPersonal,
  setDetailPersonal,
  ROLE_CONFIG,
  openEditPersonalModal
}) {
  if (!detailPersonal) return null;

  const cfg = ROLE_CONFIG[detailPersonal.rol] || ROLE_CONFIG.Recepcionista;
  const estadoClass =
    detailPersonal.estado === 'Activo'
      ? 'bg-green-100 text-green-700'
      : 'bg-gray-200 text-gray-600';

  return (
    <div
      id="modal-detalle-personal"
      onClick={(e) => {
        if (e.target === e.currentTarget) setDetailPersonal(null);
      }}
      className="fixed inset-0 z-50 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-100 flex flex-col max-h-[90vh] transform transition-all">
        <div className="px-6 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white flex items-center justify-between flex-shrink-0">
          <div className="flex items-center space-x-4 min-w-0">
            <div
              className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-2xl flex-shrink-0 ${cfg.avatarBg} shadow-sm`}
            >
              <i className={`ph ${cfg.icon}`}></i>
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-2">
                <h3 className="text-lg font-bold text-gray-900 truncate">
                  {detailPersonal.nombreCompleto}
                </h3>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${estadoClass}`}
                >
                  {detailPersonal.estado}
                </span>
              </div>
              <div className="flex items-center space-x-2 mt-1">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${cfg.badgeClass}`}
                >
                  {detailPersonal.rol}
                </span>
                <span className="text-xs text-gray-400">
                  Registro: {detailPersonal.fechaRegistro}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDetailPersonal(null)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            aria-label="Cerrar modal"
          >
            <i className="ph ph-x text-xl"></i>
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-4 no-scrollbar">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100">
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                DNI / Documento
              </p>
              <p className="text-sm font-bold text-gray-900 mt-0.5 font-mono">
                {detailPersonal.dni || 'No registrado'}
              </p>
            </div>
            <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100">
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                ID en Base de Datos
              </p>
              <p className="text-sm font-bold text-gray-900 mt-0.5">
                #{detailPersonal.id}
              </p>
            </div>
            <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100">
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                Correo Electrónico
              </p>
              <p className="text-sm font-semibold text-gray-800 mt-0.5 truncate">
                {detailPersonal.email}
              </p>
            </div>
            <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100">
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                Teléfono / WhatsApp
              </p>
              <p className="text-sm font-semibold text-gray-800 mt-0.5">
                {detailPersonal.telefono}
              </p>
            </div>
          </div>

          <div className="bg-blue-50/60 p-3.5 rounded-xl border border-blue-100">
            <div className="flex items-center space-x-2 text-panda-blue mb-1">
              <i className="ph ph-shield-check text-base"></i>
              <p className="text-xs font-bold uppercase tracking-wider">
                Permisos en el Sistema
              </p>
            </div>
            <p className="text-xs text-gray-600">{cfg.permisos}</p>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between flex-shrink-0">
          <button
            type="button"
            onClick={() => setDetailPersonal(null)}
            className="px-4 py-2 rounded-lg text-xs sm:text-sm font-medium text-gray-600 hover:bg-gray-200 transition-colors"
          >
            Cerrar
          </button>
          <button
            type="button"
            disabled={detailPersonal.estado !== 'Activo'}
            onClick={() => openEditPersonalModal(detailPersonal)}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center ${
              detailPersonal.estado === 'Activo'
                ? 'bg-panda-blue hover:bg-panda-blueHover text-white shadow-md shadow-panda-blue/20'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
            title={
              detailPersonal.estado === 'Activo'
                ? 'Editar información'
                : 'Activa la cuenta para poder editarla'
            }
          >
            <i className="ph ph-pencil-simple font-bold mr-1.5"></i> Editar Información
          </button>
        </div>
      </div>
    </div>
  );
}

