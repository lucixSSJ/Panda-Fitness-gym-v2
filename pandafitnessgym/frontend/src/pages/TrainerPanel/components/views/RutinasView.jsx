import { useState } from 'react';
import { GROUP_VISUAL_CONFIG, MUSCLE_GROUPS } from '../../constants/trainerConstants';

export default function RutinasView({
  ejerciciosFiltrados,
  cargandoEjercicios,
  searchEjercicio,
  setSearchEjercicio,
  filtroGrupo,
  setFiltroGrupo,
  onOpenNewExercise,
  onAddExerciseToDraft
}) {
  const [recentlyAddedId, setRecentlyAddedId] = useState(null);

  const handleAdd = (ej) => {
    onAddExerciseToDraft(ej.nombre);
    setRecentlyAddedId(ej.id);
    setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === ej.id ? null : prev));
    }, 1000);
  };

  return (
    <div id="view-rutinas" className="trainer-view block animate-fade-in max-w-5xl mx-auto space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-gray-900">Biblioteca de Ejercicios</h2>
          <p className="text-xs sm:text-sm text-gray-500">
            Selecciona ejercicios para armar la rutina o asignarla a un alumno.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewExercise}
          className="w-full sm:w-auto bg-panda-blue hover:bg-panda-blueHover text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center shadow-md shadow-panda-blue/20 active:scale-95"
        >
          <i className="ph ph-plus font-bold mr-2"></i> Nuevo Ejercicio
        </button>
      </div>

      {/* Barra de Búsqueda */}
      <div className="relative">
        <i className="ph ph-magnifying-glass absolute left-3.5 top-3 text-gray-400 text-lg"></i>
        <input
          type="text"
          value={searchEjercicio}
          onChange={(e) => setSearchEjercicio(e.target.value)}
          placeholder="Buscar ejercicio por nombre, grupo muscular o equipo..."
          className="w-full bg-white border border-gray-200 text-gray-900 text-sm rounded-xl pl-10 pr-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all shadow-sm"
        />
      </div>

      {/* Filtros por Grupo Muscular */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {MUSCLE_GROUPS.map((g) => {
          const active = filtroGrupo === g.key;
          return (
            <button
              key={g.key}
              type="button"
              onClick={() => setFiltroGrupo(g.key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                active
                  ? 'bg-gray-900 text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {g.label}
            </button>
          );
        })}
      </div>

      {/* Grid de Ejercicios */}
      {cargandoEjercicios && ejerciciosFiltrados.length === 0 ? (
        <div className="bg-white rounded-xl p-10 text-center border border-gray-200">
          <i className="ph ph-spinner animate-spin text-3xl text-panda-blue mb-2"></i>
          <p className="text-sm text-gray-500">Cargando biblioteca de ejercicios...</p>
        </div>
      ) : ejerciciosFiltrados.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center border border-gray-200">
          <i className="ph ph-barbell text-4xl text-gray-300 mb-2"></i>
          <p className="text-sm font-semibold text-gray-700">No se encontraron ejercicios</p>
          <p className="text-xs text-gray-400 mt-1">
            Cambia el filtro o registra un ejercicio nuevo en la biblioteca.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 pb-28 md:pb-24">
          {ejerciciosFiltrados.map((ej) => {
            const cfg = GROUP_VISUAL_CONFIG[ej.grupo_muscular] || GROUP_VISUAL_CONFIG.pecho;
            const isAdded = recentlyAddedId === ej.id;

            return (
              <div
                key={ej.id}
                className="bg-white p-3.5 sm:p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between hover:border-panda-blue transition-all group"
              >
                <div className="flex items-center min-w-0">
                  <div
                    className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 border ${cfg.bg}`}
                  >
                    <i className={`ph ${cfg.icon} text-2xl`}></i>
                  </div>
                  <div className="ml-3 min-w-0">
                    <h4 className="font-bold text-gray-900 text-sm group-hover:text-panda-blue transition-colors truncate">
                      {ej.nombre}
                    </h4>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">
                      <span className="font-semibold text-gray-700 capitalize">
                        {ej.grupo_muscular}
                      </span>{' '}
                      • {ej.equipamiento}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleAdd(ej)}
                  className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all flex-shrink-0 active:scale-90 ${
                    isAdded
                      ? 'text-white bg-green-600'
                      : 'text-panda-blue bg-blue-50 hover:bg-panda-blue hover:text-white'
                  }`}
                  title="Agregar a rutina"
                >
                  <i className={`ph ${isAdded ? 'ph-check' : 'ph-plus'} font-bold text-lg`}></i>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
