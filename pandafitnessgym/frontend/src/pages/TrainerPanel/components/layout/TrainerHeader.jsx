import { TRAINER_VIEW_TITLES } from '../../constants/trainerConstants';

function getCurrentShiftLabel() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Turno Mañana';
  if (hour >= 12 && hour < 19) return 'Turno Tarde';
  return 'Turno Noche';
}

export default function TrainerHeader({
  activeView,
  isDark,
  toggleTheme,
  coachFirstName,
  enSala,
  maxCapacidad,
  onOpenQRScanner,
  onOpenNewExercise,
  onNotifyClick
}) {
  const title = TRAINER_VIEW_TITLES[activeView] || 'Alumnos en Sala';
  const shiftLabel = getCurrentShiftLabel();

  return (
    <>
      {/* HEADER MÓVIL SUPERIOR — Propuesta V2 */}
      <header className="trainer-v2-mobile-header md:hidden h-[68px] bg-[#0e1117] border-b border-[#232b3a] flex items-center justify-between px-4 z-20 flex-shrink-0">
        <div className="flex items-center gap-[10px] min-w-0">
          <div className="w-[44px] h-[31px] rounded-[5px] overflow-hidden flex items-center justify-center flex-shrink-0">
            <img
              src="/imagenes/logo/PhotoLogoPandaFitnessParaFondoOscuro.png"
              alt="Panda Fitness"
              className="w-full h-full object-contain"
            />
          </div>

          <div className="flex flex-col gap-[2px] min-w-0">
            <div className="flex items-center gap-[6px]">
              <span className="font-extrabold text-[12.5px] leading-tight text-white tracking-[0.6px] uppercase whitespace-nowrap">
                ENTRENADOR
              </span>
              <span className="bg-[rgba(193,39,45,0.25)] px-[6px] py-[1px] rounded-[4px] font-bold text-[8.5px] leading-normal text-[#fca5a5] tracking-[0.6px] uppercase whitespace-nowrap">
                PRO
              </span>
            </div>
            <div className="flex items-center gap-[5px] min-w-0">
              <span className="w-[6px] h-[6px] rounded-full bg-[#22c55e] flex-shrink-0"></span>
              <p className="text-[10.5px] font-normal leading-tight text-[#94a3b8] truncate">
                Coach {coachFirstName} • {shiftLabel}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-[8px] flex-shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-[34px] h-[34px] rounded-[9px] bg-[#161b24] border border-[#232b3a] flex items-center justify-center active:scale-95 transition-all"
            aria-label="Cambiar tema"
            title="Cambiar Tema (Claro / Oscuro)"
          >
            <i
              className={
                isDark
                  ? 'ph-fill ph-moon text-[16px] text-[#60a5fa]'
                  : 'ph ph-sun text-[16px] text-[#f59e0b]'
              }
            ></i>
          </button>

          <button
            type="button"
            onClick={onOpenQRScanner}
            className="w-[34px] h-[34px] rounded-[9px] bg-[#c1272d] hover:bg-[#a01d22] border border-[#232b3a] flex items-center justify-center text-white active:scale-95 transition-all"
            aria-label="Escanear Pase QR"
            title="Escanear Pase QR"
          >
            <i className="ph ph-qr-code text-[16px]"></i>
          </button>

          <button
            type="button"
            onClick={onNotifyClick}
            className="w-[34px] h-[34px] rounded-[9px] bg-[#161b24] border border-[#232b3a] flex items-center justify-center text-[#cbd5e1] relative active:scale-95 transition-all"
            aria-label="Notificaciones"
            title="Notificaciones"
          >
            <i className="ph ph-bell text-[16px]"></i>
            <span className="absolute top-[7px] right-[7px] w-[5px] h-[5px] bg-[#ef4444] rounded-full"></span>
          </button>
        </div>
      </header>

      {/* HEADER SUPERIOR EN ESCRITORIO — Propuesta V2 */}
      <header className="hidden md:flex h-[68px] lg:h-[72px] bg-white border-b border-[#e5e9f0] items-center justify-between px-6 lg:px-8 z-10 flex-shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <h1 className="text-lg lg:text-xl font-bold text-[#0f172a] tracking-tight truncate">
            {title}
          </h1>
          <span className="px-2.5 py-1 bg-[#dcfce7] text-[#15803d] rounded-full text-[11px] font-semibold flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-[6px] h-[6px] rounded-full bg-[#22c55e] animate-pulse"></span>
            Aforo: {enSala} / {maxCapacidad} en Sala
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-9 h-9 rounded-[9px] bg-[#f8fafc] hover:bg-[#f1f5f9] border border-[#e5e9f0] text-[#475569] transition-colors flex items-center justify-center focus:outline-none"
            title="Cambiar Tema (Claro / Oscuro)"
            aria-label="Cambiar tema"
          >
            <i
              className={
                isDark
                  ? 'ph-fill ph-moon text-lg text-[#60a5fa]'
                  : 'ph ph-sun text-lg text-[#f59e0b]'
              }
            ></i>
          </button>

          <button
            type="button"
            onClick={onNotifyClick}
            className="w-9 h-9 rounded-[9px] bg-[#f8fafc] hover:bg-[#f1f5f9] border border-[#e5e9f0] text-[#475569] relative transition-colors flex items-center justify-center"
            title="Notificaciones"
            aria-label="Notificaciones"
          >
            <i className="ph ph-bell text-lg"></i>
            <span className="absolute top-2 right-2 w-[6px] h-[6px] bg-[#c1272d] rounded-full"></span>
          </button>

          <button
            type="button"
            onClick={onOpenQRScanner}
            className="bg-[#0e1117] hover:bg-[#1a202c] text-white h-9 px-3.5 rounded-[9px] text-xs font-semibold transition-all flex items-center gap-2 shadow-sm active:scale-95"
          >
            <i className="ph ph-qr-code text-base"></i>
            <span>Escanear Pase QR</span>
          </button>

          <button
            type="button"
            onClick={onOpenNewExercise}
            className="bg-[#c1272d] hover:bg-[#a01d22] text-white h-9 px-3.5 rounded-[9px] text-xs font-semibold transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
          >
            <i className="ph ph-plus font-bold text-sm"></i>
            <span>Nuevo Ejercicio</span>
          </button>
        </div>
      </header>
    </>
  );
}
