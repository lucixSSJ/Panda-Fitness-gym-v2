import { TRAINER_VIEW_TITLES } from '../../constants/trainerConstants';

export default function TrainerHeader({
  activeView,
  isDark,
  toggleTheme,
  coachFirstName,
  enSala,
  maxCapacidad,
  onOpenQRScanner,
  onOpenNewExercise,
  onNotifyClick,
  onLogoutClick
}) {
  const title = TRAINER_VIEW_TITLES[activeView] || 'Alumnos en Sala';

  return (
    <>
      {/* HEADER MÓVIL SUPERIOR */}
      <header className="md:hidden h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 z-20 shadow-sm flex-shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-full bg-orange-50 text-orange-700 flex items-center justify-center font-bold text-base flex-shrink-0 border border-orange-200 shadow-sm">
            <i className="ph ph-barbell"></i>
          </div>
          <div className="truncate">
            <div className="flex items-center gap-1.5">
              <img
                src={
                  isDark
                    ? '/imagenes/logo/PhotoLogoPandaFitnessParaFondoOscuro.png'
                    : '/imagenes/logo/photoLogoPandaFitnessParaFondoClaro.png'
                }
                alt="Panda Fitness"
                className="h-7 w-auto object-contain transition-all duration-200"
              />
              <span className="text-panda-textMain font-black text-base tracking-tighter uppercase">
                Entrenador
              </span>
            </div>
            <p className="text-[11px] text-gray-500 flex items-center gap-1 font-medium truncate">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
              Coach {coachFirstName} • {enSala}/{maxCapacidad} en sala
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-xl text-gray-700 bg-gray-100 hover:bg-gray-200 active:scale-95 transition-all shadow-sm"
            aria-label="Cambiar tema"
            title="Cambiar Tema (Claro / Oscuro)"
          >
            <i
              className={
                isDark
                  ? 'ph-fill ph-moon text-xl text-blue-400'
                  : 'ph ph-sun text-xl text-amber-500'
              }
            ></i>
          </button>
          <button
            type="button"
            onClick={onOpenQRScanner}
            className="p-2 rounded-xl text-gray-700 bg-gray-100 hover:bg-gray-200 active:scale-95 transition-all shadow-sm"
            aria-label="Escanear QR de alumno"
            title="Escanear QR de alumno"
          >
            <i className="ph ph-qr-code text-xl"></i>
          </button>
          <button
            type="button"
            onClick={onNotifyClick}
            className="p-2 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 relative transition-colors"
            aria-label="Notificaciones"
          >
            <i className="ph ph-bell text-xl"></i>
            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-panda-red rounded-full border-2 border-white"></span>
          </button>
          <button
            type="button"
            onClick={onLogoutClick}
            className="p-2 rounded-xl text-panda-red bg-red-50 hover:bg-red-100 active:scale-95 transition-all"
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
          >
            <i className="ph ph-sign-out text-xl"></i>
          </button>
        </div>
      </header>

      {/* HEADER SUPERIOR EN ESCRITORIO */}
      <header className="hidden md:flex h-16 sm:h-20 bg-white border-b border-gray-200 items-center justify-between px-6 lg:px-8 z-10 flex-shrink-0 shadow-sm">
        <div className="flex items-center gap-3">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{title}</h1>
          <span className="px-2.5 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-semibold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
            Aforo: {enSala} / {maxCapacidad} en Sala
          </span>
        </div>

        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors flex items-center justify-center focus:outline-none"
            title="Cambiar Tema (Claro / Oscuro)"
          >
            <i
              className={
                isDark
                  ? 'ph-fill ph-moon text-xl text-blue-400'
                  : 'ph ph-sun text-xl text-amber-500'
              }
            ></i>
          </button>
          <button
            type="button"
            onClick={onOpenQRScanner}
            className="bg-gray-900 hover:bg-black text-white px-3.5 py-2 rounded-lg text-sm font-semibold transition-all flex items-center shadow-sm active:scale-95"
          >
            <i className="ph ph-qr-code mr-2 text-lg"></i>
            <span>Escanear QR</span>
          </button>
          <button
            type="button"
            onClick={onOpenNewExercise}
            className="bg-panda-blue hover:bg-panda-blueHover text-white px-3.5 py-2 rounded-lg text-sm font-semibold transition-all flex items-center shadow-md shadow-panda-blue/20 active:scale-95"
          >
            <i className="ph ph-plus font-bold mr-1.5"></i>
            <span>Nuevo Ejercicio</span>
          </button>
        </div>
      </header>
    </>
  );
}
