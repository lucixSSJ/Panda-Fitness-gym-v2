import { useState } from 'react';

export default function PaseListaModal({
  isOpen,
  onClose,
  clase,
  fecha,
  alumnos = [],
  loading,
  saving,
  onTogglePresente,
  onMarcarTodos,
  onGuardar
}) {
  const [filtro, setFiltro] = useState('');

  if (!isOpen) return null;

  const presentes = alumnos.filter((a) => a.asistio).length;
  const filtrados = alumnos.filter((a) => {
    const q = filtro.trim().toLowerCase();
    if (!q) return true;
    return (
      String(a.nombre || '').toLowerCase().includes(q) ||
      String(a.dni || '').toLowerCase().includes(q)
    );
  });

  return (
    <div
      id="modal-lista"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 animate-fade-in bg-gray-900/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-md bg-white flex flex-col rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl h-[90vh] sm:h-auto sm:max-h-[85vh] border border-gray-100">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-900 text-white flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="p-1 -ml-1 text-gray-300 hover:text-white rounded-lg transition-colors"
            >
              <i className="ph ph-x text-xl"></i>
            </button>
            <div className="min-w-0">
              <h2 className="font-bold text-sm sm:text-base leading-tight truncate">
                Pase de Lista: {clase?.nombre || 'Clase'}
              </h2>
              <p className="text-xs text-gray-400 truncate">
                {fecha} • {clase?.horaInicio} - {clase?.horaFin} • {clase?.sala}
              </p>
            </div>
          </div>
          <span className="px-2.5 py-0.5 bg-blue-500/20 text-blue-300 rounded-full text-xs font-semibold flex-shrink-0">
            {presentes} / {alumnos.length} Presentes
          </span>
        </div>

        {/* Buscador + acciones rápidas */}
        <div className="p-3 bg-gray-50 border-b border-gray-200 flex-shrink-0 space-y-2">
          <div className="relative">
            <i className="ph ph-magnifying-glass absolute left-3 top-2.5 text-gray-400"></i>
            <input
              type="text"
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
              placeholder="Filtrar alumno inscrito por nombre o DNI..."
              className="w-full bg-white border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-xs sm:text-sm focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
            />
          </div>

          {alumnos.length > 0 && (
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-gray-500 font-medium">
                Marca quién asistió a tu clase:
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onMarcarTodos(true)}
                  className="text-panda-blue font-bold hover:underline"
                >
                  Todos presentes
                </button>
                <span className="text-gray-300">|</span>
                <button
                  type="button"
                  onClick={() => onMarcarTodos(false)}
                  className="text-gray-500 font-semibold hover:underline"
                >
                  Limpiar
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Lista real de socios inscritos */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 no-scrollbar bg-white">
          {loading ? (
            <div className="py-12 text-center text-xs text-gray-500 flex flex-col items-center gap-2">
              <i className="ph ph-spinner animate-spin text-2xl text-panda-blue"></i>
              <span>Cargando socios inscritos...</span>
            </div>
          ) : alumnos.length === 0 ? (
            <div className="py-12 text-center text-gray-400 space-y-1.5">
              <i className="ph ph-users text-3xl text-gray-300"></i>
              <p className="text-xs font-bold text-gray-600">No hay alumnos inscritos aún</p>
              <p className="text-[11px]">
                Cuando los socios reserven desde su portal o desde recepción, aparecerán aquí.
              </p>
            </div>
          ) : filtrados.length === 0 ? (
            <div className="py-10 text-center text-xs text-gray-400">
              No se encontró ningún inscrito con "{filtro}".
            </div>
          ) : (
            filtrados.map((item) => (
              <label
                key={item.reservaId}
                htmlFor={`toggle-asist-${item.reservaId}`}
                className={`flex items-center justify-between p-3 border rounded-xl cursor-pointer transition-colors ${
                  item.asistio
                    ? 'border-green-300 bg-green-50/40'
                    : 'border-gray-200 hover:border-panda-blue'
                }`}
              >
                <div className="flex items-center min-w-0">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 border ${
                      item.asistio
                        ? 'bg-green-100 text-green-700 border-green-300'
                        : 'bg-blue-50 text-panda-blue border-blue-200'
                    }`}
                  >
                    {item.iniciales}
                  </div>
                  <div className="ml-3 min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{item.nombre}</p>
                    <p className="text-[11px] text-gray-500 truncate">
                      DNI: {item.dni} • {item.plan}
                    </p>
                  </div>
                </div>
                <div className="relative inline-block w-11 align-middle select-none transition duration-200 ease-in flex-shrink-0 ml-2">
                  <input
                    type="checkbox"
                    id={`toggle-asist-${item.reservaId}`}
                    checked={Boolean(item.asistio)}
                    onChange={() => onTogglePresente(item.reservaId)}
                    className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer"
                  />
                  <label
                    htmlFor={`toggle-asist-${item.reservaId}`}
                    className="toggle-label block overflow-hidden h-6 rounded-full bg-gray-300 cursor-pointer"
                  ></label>
                </div>
              </label>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-200 flex-shrink-0">
          <button
            type="button"
            disabled={loading || saving || alumnos.length === 0}
            onClick={onGuardar}
            className="w-full bg-panda-blue hover:bg-panda-blueHover disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-all shadow-md shadow-panda-blue/20 active:scale-[0.98] text-sm flex items-center justify-center gap-2"
          >
            {saving && <i className="ph ph-spinner animate-spin"></i>}
            <span>{saving ? 'Guardando Asistencia...' : 'Confirmar y Guardar Asistencia'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
