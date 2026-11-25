import { useMemo, useState } from 'react';

function getInitials(nameStr) {
  if (!nameStr) return 'SO';
  return nameStr
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();
}

export default function SeleccionarSocioModal({
  isOpen,
  onClose,
  sociosList,
  selectedSocio,
  onSelectSocio
}) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return sociosList;
    return sociosList.filter(
      (s) =>
        String(s.nombre || '').toLowerCase().includes(q) ||
        String(s.dni || '').toLowerCase().includes(q)
    );
  }, [sociosList, query]);

  if (!isOpen) return null;

  const handleChoose = (socio) => {
    onSelectSocio(socio);
    setQuery('');
    onClose();
  };

  return (
    <div
      id="modal-seleccionar-socio"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 animate-fade-in bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-gray-100 flex flex-col max-h-[85vh]">
        {/* Cabecera */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-panda-blue flex items-center justify-center text-lg">
              <i className="ph ph-users"></i>
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-sm sm:text-base">
                Vincular Socio (Opcional)
              </h3>
              <p className="text-[11px] text-gray-500">
                La compra aparecerá en el historial del socio seleccionado
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 p-1.5 rounded-lg transition-colors"
            aria-label="Cerrar modal"
          >
            <i className="ph ph-x text-lg"></i>
          </button>
        </div>

        {/* Buscador + Opción Anónima */}
        <div className="p-4 border-b border-gray-100 space-y-3">
          <div className="relative">
            <i className="ph ph-magnifying-glass absolute left-3.5 top-2.5 text-gray-400 text-base"></i>
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar socio por nombre o DNI..."
              className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl pl-10 pr-3 py-2 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
            />
          </div>

          <button
            type="button"
            onClick={() => handleChoose(null)}
            className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition-colors ${
              !selectedSocio
                ? 'border-panda-blue bg-blue-50/60 text-panda-blue'
                : 'border-gray-200 hover:bg-gray-50 text-gray-700'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center text-sm">
                <i className="ph ph-storefront"></i>
              </div>
              <div>
                <p className="text-xs font-bold">Venta de Mostrador (Anónima)</p>
                <p className="text-[11px] text-gray-500">Sin vincular a ningún socio</p>
              </div>
            </div>
            {!selectedSocio && <i className="ph-fill ph-check-circle text-lg text-panda-blue"></i>}
          </button>
        </div>

        {/* Lista de Socios */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5 custom-scrollbar">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-gray-400">
              {sociosList.length === 0
                ? 'No hay socios registrados en la base de datos.'
                : 'No se encontraron socios con ese criterio.'}
            </div>
          ) : (
            filtered.map((socio) => {
              const isSelected = selectedSocio && Number(selectedSocio.id) === Number(socio.id);
              const isVencido = socio.estado === 'Vencido';
              return (
                <button
                  key={socio.id || socio.dni}
                  type="button"
                  onClick={() => handleChoose(socio)}
                  className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors ${
                    isSelected
                      ? 'border-panda-blue bg-blue-50/60'
                      : 'border-transparent hover:bg-gray-50 hover:border-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-blue-50 text-panda-blue border border-blue-100 flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {getInitials(socio.nombre)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                        {socio.nombre}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        DNI: <span className="font-mono">{socio.dni}</span> · {socio.plan}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isVencido
                          ? 'bg-red-100 text-panda-red'
                          : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {socio.estado}
                    </span>
                    {isSelected && <i className="ph-fill ph-check-circle text-lg text-panda-blue"></i>}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
