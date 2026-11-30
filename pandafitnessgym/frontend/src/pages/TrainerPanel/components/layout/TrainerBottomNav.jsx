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
    { id: 'agenda', label: 'Agenda', icon: 'ph-calendar-blank', dot: true },
    { id: 'turno', label: 'Mi Turno', icon: 'ph-clock', dot: false }
  ];

  return (
    <>
      {/* BOTTOM NAVIGATION DOCK (Móvil) — Propuesta V2 */}
      <nav className="trainer-v2-bottom-nav md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#e5e9f0] flex items-center justify-between h-[68px] pt-[8px] pb-[10px] px-[10px] z-30">
        {mobileNavItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSwitchView(item.id)}
              className={`nav-btn-mobile flex-1 flex flex-col items-center justify-center gap-[4px] py-[7px] rounded-[10px] transition-colors relative min-w-0 ${
                isActive
                  ? 'trainer-v2-tab-active bg-[#fef2f2] text-[#c1272d]'
                  : 'trainer-v2-tab-inactive text-[#64748b] hover:text-[#0f172a]'
              }`}
            >
              <span className="relative h-[20px] w-[22px] flex items-center justify-center">
                <i className={`ph ${item.icon} text-[19px] leading-none`}></i>
                {item.dot && (
                  <span className="absolute -top-[1px] right-[0px] w-[5px] h-[5px] bg-[#c1272d] rounded-full"></span>
                )}
              </span>
              <span
                className={`text-[10.5px] leading-none whitespace-nowrap ${
                  isActive ? 'font-bold' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* BARRA FLOTANTE: Routine Builder Dock V2 (Solo visible en vista Rutinas) */}
      {activeView === 'rutinas' && (
        <div
          id="workout-floating-bar"
          className="trainer-v2-routine-dock fixed md:absolute bottom-[68px] md:bottom-0 inset-x-0 bg-[#0e1117] border-t border-[#232b3a] pl-[16px] pr-[14px] md:px-8 py-[12px] z-20 flex items-center justify-between gap-3 transition-all"
        >
          <div className="flex items-center gap-[10px] md:gap-3 min-w-0">
            <div className="w-[36px] h-[36px] rounded-[9px] bg-[rgba(193,39,45,0.2)] text-[#fca5a5] flex items-center justify-center flex-shrink-0">
              <i className="ph ph-barbell text-[16px]"></i>
            </div>
            <div className="flex flex-col gap-[1px] min-w-0">
              <p className="text-[9.5px] font-bold uppercase tracking-[0.6px] text-[#94a3b8] leading-tight">
                RUTINA EN CONSTRUCCIÓN
              </p>
              <p
                id="workout-count"
                className="text-[12.5px] font-bold text-white leading-tight truncate"
              >
                {routineDraft.length}{' '}
                {routineDraft.length === 1
                  ? 'ejercicio seleccionado'
                  : 'ejercicios seleccionados'}
              </p>
              <p
                id="workout-summary-text"
                className="text-[11px] text-[#94a3b8] truncate hidden md:block"
              >
                {routineDraft.length > 0
                  ? routineDraft.join(' · ')
                  : 'Selecciona ejercicios de la biblioteca para armar la rutina'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {routineDraft.length > 0 && (
              <button
                type="button"
                onClick={onClearRoutineDraft}
                className="text-xs font-semibold text-[#94a3b8] hover:text-white px-2.5 py-2 rounded-[8px] transition-colors hidden sm:inline-flex items-center gap-1.5"
                title="Limpiar lista de ejercicios"
              >
                <i className="ph ph-trash text-sm"></i>
                <span>Limpiar</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenAssignRoutine}
              className="bg-[#c1272d] hover:bg-[#a01d22] text-white px-[14px] md:px-4 py-[10px] rounded-[9px] shadow-[0px_3px_10px_0px_rgba(194,38,46,0.28)] text-[12.5px] font-semibold transition-all active:scale-95 flex items-center gap-[6px]"
            >
              <span className="md:hidden">Asignar</span>
              <span className="hidden md:inline">Asignar a Alumno</span>
              <i className="ph ph-arrow-right font-bold text-[14px]"></i>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
