export default function SocioBottomNav({ activeView, onSwitchView, onOpenQr }) {
    const btnClass = (view) =>
        `flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
            activeView === view ? 'text-panda-red' : 'text-gray-500'
        }`;

    return (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-gray-200 px-3 flex items-center justify-around z-30 shadow-lg">
            <button type="button" onClick={() => onSwitchView('inicio')} className={btnClass('inicio')}>
                <i className="ph-fill ph-house text-xl"></i>
                <span>Inicio</span>
            </button>

            <button type="button" onClick={() => onSwitchView('rutina')} className={btnClass('rutina')}>
                <i className="ph ph-barbell text-xl"></i>
                <span>Rutina</span>
            </button>

            <button
                type="button"
                onClick={onOpenQr}
                className="-mt-6 w-14 h-14 rounded-2xl bg-panda-red text-white shadow-lg shadow-panda-red/30 border-4 border-white flex items-center justify-center active:scale-95 transition-transform"
                aria-label="Abrir pase QR"
            >
                <i className="ph ph-qr-code text-2xl"></i>
            </button>

            <button type="button" onClick={() => onSwitchView('reservas')} className={btnClass('reservas')}>
                <i className="ph ph-calendar-check text-xl"></i>
                <span>Clases</span>
            </button>

            <button
                type="button"
                onClick={() => onSwitchView('perfil', 'progreso')}
                className={btnClass('perfil')}
            >
                <i className="ph ph-user-circle text-xl"></i>
                <span>Perfil</span>
            </button>
        </nav>
    );
}
