export default function TrainerBottomNav({
  activeView,
  onSwitchView,
  routineDraft,
  onClearRoutineDraft,
  onOpenAssignRoutine
}) {
  const mobileNavItems = [
    { id: 'buscar', label: 'Alumnos', icon: 'ph-users', dot: false },
    { id: 'rutinas', label: 'Rutinas', icon: 'ph-barbell', dot: false },
    { id: 'agenda', label: 'Agenda', icon: 'ph-calendar-check', dot: true },
    { id: 'turno', label: 'Mi Turno', icon: 'ph-clock', dot: false }
  ];

  return (
    <>
      {/* BOTTOM NAVIGATION DOCK (Móvil) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-gray-200 flex justify-around items-center h-16 z-30 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        {mobileNavItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSwitchView(item.id)}
              className={`nav-btn-mobile flex flex-col items-center justify-center w-full h-full transition-colors relative ${
                isActive ? 'text-panda-blue' : 'text-gray-400 hover:text-gray-700'
              }`}
            >
              <i className={`ph ${item.icon} text-2xl mb-0.5`}></i>
              <span className={`text-[10px] ${isActive ? 'font-semibold' : 'font-medium'}`}>
                {item.label}
              </span>
              {item.dot && (
                <span className="absolute top-2.5 right-6 w-2 h-2 bg-panda-red rounded-full"></span>
              )}
            </button>
          );
        })}
      </nav>

      {/* BARRA FLOTANTE: Rutina en Construcción (Solo visible en vista Rutinas) */}
      {activeView === 'rutinas' && (
        <div
          id="workout-floating-bar"
          className="flex absolute bottom-16 md:bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-gray-200 px-4 sm:px-8 py-3.5 z-20 shadow-[0_-4px_25px_rgba(0,0,0,0.06)] items-center justify-between gap-4 transition-all"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-blue-50 text-panda-blue border border-blue-100 flex items-center justify-center font-bold text-lg sm:text-xl flex-shrink-0 shadow-sm">
              <i className="ph ph-barbell"></i>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="text-xs sm:text-sm font-bold text-gray-900 uppercase tracking-wide">
                  Rutina en Construcción
                </h4>
                <span
                  id="workout-count"
                  className="px-2.5 py-0.5 bg-blue-100 text-panda-blue rounded-full text-xs font-bold"
                >
                  {routineDraft.length} ejercicios
                </span>
              </div>
              <p
                id="workout-summary-text"
                className="text-xs text-gray-500 truncate hidden sm:block"
              >
                {routineDraft.length > 0
                  ? routineDraft.join(', ')
                  : 'Ningún ejercicio seleccionado. Agrega con el botón +'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={onClearRoutineDraft}
              className="text-xs font-semibold text-gray-500 hover:text-panda-red px-3 py-2 rounded-lg transition-colors hidden sm:inline-flex items-center gap-1.5"
              title="Limpiar lista de ejercicios"
            >
              <i className="ph ph-trash text-sm"></i>
              <span>Limpiar</span>
            </button>
            <button
              type="button"
              onClick={onOpenAssignRoutine}
              className="bg-panda-blue hover:bg-panda-blueHover text-white px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-md shadow-panda-blue/20 active:scale-95 flex items-center gap-2"
            >
              <span>Asignar a Alumno</span>
              <i className="ph ph-arrow-right font-bold text-sm"></i>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
