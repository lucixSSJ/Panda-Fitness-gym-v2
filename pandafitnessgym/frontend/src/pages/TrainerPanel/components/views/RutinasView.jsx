import { MUSCLE_GROUPS } from '../../constants/trainerConstants';

const EXERCISE_GROUP_BADGES = {
  piernas: 'bg-[#eff6ff] text-[#1d4ed8]',
  pecho: 'bg-[#fef2f2] text-[#c1272d]',
  espalda: 'bg-[#f3e8ff] text-[#7c3aed]',
  hombros: 'bg-[#fef3c7] text-[#b45309]',
  brazos: 'bg-[#dcfce7] text-[#15803d]',
  core: 'bg-[#f1f5f9] text-[#475569]'
};

export default function RutinasView({
  ejerciciosFiltrados,
  cargandoEjercicios,
  searchEjercicio,
  setSearchEjercicio,
  filtroGrupo,
  setFiltroGrupo,
  routineDraft = [],
  onOpenNewExercise,
  onToggleExerciseInDraft
}) {
  return (
    <div
      id="view-rutinas"
      className="trainer-view trainer-v2-rutinas block animate-fade-in max-w-6xl mx-auto space-y-[14px] md:space-y-5 pb-24 md:pb-24"
    >
      {/* Cabecera + CTA Nuevo Ejercicio */}
      <div className="flex flex-col gap-[14px] md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-[3px]">
          <h2 className="trainer-v2-title font-bold text-[20px] leading-tight text-[#0f172a] tracking-[-0.3px]">
            Biblioteca de Ejercicios
          </h2>
          <p className="trainer-v2-muted text-[12px] font-normal leading-normal text-[#64748b]">
            Selecciona ejercicios para armar la rutina y asignarla al alumno
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewExercise}
          className="w-full md:w-auto bg-[#c1272d] hover:bg-[#a01d22] text-white py-[12px] md:py-[10px] md:px-4 rounded-[10px] shadow-[0px_3px_10px_0px_rgba(194,38,46,0.28)] text-[13px] font-semibold transition-all flex items-center justify-center gap-[7px] active:scale-[0.98] cursor-pointer"
        >
          <i className="ph ph-plus text-[16px] font-bold"></i>
          <span>Nuevo Ejercicio</span>
        </button>
      </div>

      {/* Buscador */}
      <div className="relative w-full">
        <i className="ph ph-magnifying-glass absolute left-[12px] top-1/2 -translate-y-1/2 text-[#94a3b8] text-[15px] pointer-events-none"></i>
        <input
          type="text"
          value={searchEjercicio}
          onChange={(e) => setSearchEjercicio(e.target.value)}
          placeholder="Buscar ejercicio, grupo muscular o equipo..."
          className="trainer-v2-search-input w-full h-[40px] bg-white border border-[#e5e9f0] text-[#0f172a] placeholder:text-[#94a3b8] text-[12px] rounded-[10px] pl-[35px] pr-8 focus:outline-none focus:border-[#c1272d] focus:ring-2 focus:ring-[#c1272d]/15 transition-all"
        />
        {searchEjercicio && (
          <button
            type="button"
            onClick={() => setSearchEjercicio('')}
            className="absolute right-[10px] top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#475569]"
            aria-label="Limpiar búsqueda"
          >
            <i className="ph ph-x-circle text-[15px]"></i>
          </button>
        )}
      </div>

      {/* Filtros por Grupo Muscular */}
      <div className="flex items-center gap-[7px] overflow-x-auto no-scrollbar">
        {MUSCLE_GROUPS.map((g) => {
          const active = filtroGrupo === g.key;
          return (
            <button
              key={g.key}
              type="button"
              onClick={() => setFiltroGrupo(g.key)}
              className={`px-[12px] py-[6px] rounded-full text-[11.5px] leading-normal whitespace-nowrap border transition-colors ${
                active
                  ? 'trainer-v2-pill-dark-active bg-[#0e1117] border-[#0e1117] text-white font-semibold'
                  : 'trainer-v2-pill-inactive bg-white border-[#e5e9f0] text-[#475569] font-medium hover:border-[#cbd5e1]'
              }`}
            >
              {g.label}
            </button>
          );
        })}
      </div>

      {/* Lista / Grilla de Ejercicios */}
      {cargandoEjercicios && ejerciciosFiltrados.length === 0 ? (
        <div className="trainer-v2-card bg-white rounded-[12px] p-10 text-center border border-[#e5e9f0] shadow-[0px_2px_8px_0px_rgba(15,23,41,0.05)]">
          <i className="ph ph-spinner animate-spin text-3xl text-[#c1272d] mb-2"></i>
          <p className="trainer-v2-muted text-[12.5px] text-[#64748b]">
            Cargando biblioteca de ejercicios...
          </p>
        </div>
      ) : ejerciciosFiltrados.length === 0 ? (
        <div className="trainer-v2-card bg-white rounded-[12px] p-8 text-center border border-[#e5e9f0] shadow-[0px_2px_8px_0px_rgba(15,23,41,0.05)]">
          <i className="ph ph-barbell text-4xl text-[#cbd5e1] mb-2"></i>
          <p className="trainer-v2-title text-[13.5px] font-bold text-[#0f172a]">
            No se encontraron ejercicios
          </p>
          <p className="trainer-v2-muted text-[11.5px] text-[#64748b] mt-1">
            Cambia el filtro o registra un ejercicio nuevo en la biblioteca.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-[12px] md:gap-3.5">
          {ejerciciosFiltrados.map((ej) => {
            const groupKey = String(ej.grupo_muscular || '').toLowerCase();
            const badgeClasses =
              EXERCISE_GROUP_BADGES[groupKey] || EXERCISE_GROUP_BADGES.core;
            const isSelected = routineDraft.includes(ej.nombre);

            return (
              <div
                key={ej.id}
                onClick={() => onToggleExerciseInDraft(ej.nombre)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onToggleExerciseInDraft(ej.nombre);
                  }
                }}
                className={`trainer-v2-card bg-white px-[12px] py-[11px] rounded-[12px] shadow-[0px_2px_8px_0px_rgba(15,23,41,0.05)] flex items-center justify-between gap-3 border transition-all cursor-pointer active:scale-[0.99] ${
                  isSelected
                    ? 'trainer-v2-exercise-selected border-[#fecaca]'
                    : 'border-[#e5e9f0] hover:border-[#cbd5e1]'
                }`}
              >
                <div className="flex items-center gap-[11px] min-w-0">
                  <div
                    className={`w-[38px] h-[38px] rounded-[9px] flex items-center justify-center flex-shrink-0 ${badgeClasses}`}
                  >
                    <i className="ph ph-barbell text-[17px]"></i>
                  </div>

                  <div className="flex flex-col gap-[2px] min-w-0">
                    <h4 className="trainer-v2-title font-bold text-[13px] leading-tight text-[#0f172a] truncate">
                      {ej.nombre}
                    </h4>
                    <p className="trainer-v2-muted text-[11px] font-normal leading-tight text-[#64748b] truncate">
                      <span className="capitalize">{ej.grupo_muscular}</span> • {ej.equipamiento}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleExerciseInDraft(ej.nombre);
                  }}
                  className={`w-[32px] h-[32px] rounded-[8px] flex items-center justify-center flex-shrink-0 border transition-all active:scale-90 ${
                    isSelected
                      ? 'bg-[#c1272d] border-[#c1272d] text-white'
                      : 'trainer-v2-add-btn bg-[#f8fafc] border-[#e5e9f0] text-[#475569] hover:border-[#c1272d] hover:text-[#c1272d]'
                  }`}
                  title={isSelected ? 'Quitar de la rutina' : 'Agregar a la rutina'}
                  aria-label={isSelected ? 'Quitar de la rutina' : 'Agregar a la rutina'}
                >
                  <i
                    className={`ph ${isSelected ? 'ph-check' : 'ph-plus'} text-[15px] font-bold`}
                  ></i>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
