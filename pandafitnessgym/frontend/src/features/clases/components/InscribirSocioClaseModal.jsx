import { useMemo, useState } from 'react';
import ModalPortal from '../../../components/ModalPortal';

export default function InscribirSocioClaseModal({
  clase,
  fecha,
  sociosList = [],
  procesando,
  onClose,
  onConfirmar
}) {
  const [query, setQuery] = useState('');
  const [selectedSocioId, setSelectedSocioId] = useState(null);

  const sociosFiltrados = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sociosList
      .filter((s) => {
        if (!q) return true;
        return (
          String(s.nombre || '').toLowerCase().includes(q) ||
          String(s.dni || '').toLowerCase().includes(q) ||
          String(s.codigoSocio || '').toLowerCase().includes(q)
        );
      })
      .slice(0, 25);
  }, [sociosList, query]);

  if (!clase) return null;

  const selectedSocio = sociosList.find((s) => s.id === selectedSocioId) || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSocioId) return;
    await onConfirmar(clase.id, selectedSocioId);
  };

  return (
    <ModalPortal>
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        className="fixed inset-0 z-50 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
      >
        <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-gray-100 overflow-hidden flex flex-col max-h-[90vh]">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-panda-blue flex items-center justify-center text-xl flex-shrink-0">
                <i className="ph ph-calendar-plus"></i>
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-gray-900 text-base truncate">
                  Inscribir en {clase.nombre}
                </h3>
                <p className="text-xs text-gray-500 truncate">
                  {fecha} • {clase.horaInicio} - {clase.horaFin} • {clase.cuposDisponibles} cupo(s) libres
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg"
            >
              <i className="ph ph-x text-xl"></i>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4 overflow-hidden">
            <div className="relative">
              <i className="ph ph-magnifying-glass absolute left-3 top-2.5 text-gray-400 text-base"></i>
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar socio activo por nombre o DNI..."
                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none"
              />
            </div>

            <div className="overflow-y-auto max-h-64 space-y-2 pr-1">
              {sociosFiltrados.length === 0 ? (
                <div className="py-8 text-center text-xs text-gray-400">
                  No se encontraron socios con ese criterio.
                </div>
              ) : (
                sociosFiltrados.map((socio) => {
                  const activo = socio.estado === 'Activo';
                  const selected = selectedSocioId === socio.id;
                  return (
                    <button
                      key={socio.id}
                      type="button"
                      disabled={!activo}
                      onClick={() => setSelectedSocioId(socio.id)}
                      className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between gap-2 ${!activo
                          ? 'bg-gray-50 border-gray-100 opacity-55 cursor-not-allowed'
                          : selected
                            ? 'bg-blue-50 border-panda-blue ring-2 ring-panda-blue/20'
                            : 'bg-white border-gray-200 hover:border-panda-blue/50'
                        }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                          {socio.nombre}
                        </p>
                        <p className="text-[11px] text-gray-500 truncate">
                          DNI: {socio.dni} • {socio.plan}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase flex-shrink-0 ${activo
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-panda-red'
                          }`}
                      >
                        {activo ? 'Activo' : 'Vencido'}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
              <span className="text-[11px] text-gray-500 truncate">
                {selectedSocio ? `Seleccionado: ${selectedSocio.nombre}` : 'Solo socios con membresía activa'}
              </span>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!selectedSocioId || procesando}
                  className="bg-panda-blue hover:bg-panda-blueHover disabled:opacity-50 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5"
                >
                  {procesando && <i className="ph ph-spinner animate-spin"></i>}
                  <span>Confirmar Cupo</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </ModalPortal>
  );
}
