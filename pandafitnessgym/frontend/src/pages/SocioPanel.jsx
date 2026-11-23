import { useCallback, useEffect, useRef, useState } from 'react';
import { clearSession } from '../utils/auth';
import { useAdminTheme } from './AdminPanel/hooks/useAdminTheme';
import AdminToast from './AdminPanel/components/layout/AdminToast';
import { useSocioPortal } from '../features/socio/hooks/useSocioPortal';
import SocioSidebar from '../features/socio/components/layout/SocioSidebar';
import SocioHeader from '../features/socio/components/layout/SocioHeader';
import SocioBottomNav from '../features/socio/components/layout/SocioBottomNav';
import InicioView from '../features/socio/components/views/InicioView';
import RutinaView from '../features/socio/components/views/RutinaView';
import ReservasView from '../features/socio/components/views/ReservasView';
import PerfilView from '../features/socio/components/views/PerfilView';
import QrPassModal from '../features/socio/components/modals/QrPassModal';

export default function SocioPanel({ user, onNavigate, onLogout }) {
    const [activeView, setActiveView] = useState('inicio');
    const [perfilTab, setPerfilTab] = useState('progreso');
    const [qrModalOpen, setQrModalOpen] = useState(false);

    const [toast, setToast] = useState({
        visible: false,
        title: '',
        message: '',
        type: 'success'
    });
    const toastTimeoutRef = useRef(null);

    const triggerToast = useCallback((title, message, type = 'success') => {
        if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
        setToast({ visible: true, title, message, type });
        toastTimeoutRef.current = setTimeout(() => {
            setToast((prev) => ({ ...prev, visible: false }));
        }, 3500);
    }, []);

    const { isDark, toggleTheme } = useAdminTheme(triggerToast);

    const {
        loading,
        error,
        resumen,
        rutinaData,
        progreso,
        finanzas,
        fechaClases,
        clases,
        cargandoClases,
        procesandoClaseId,
        completedSets,
        routineProgress,
        cargarTodo,
        cambiarFechaClases,
        reservarClase,
        cancelarReserva,
        toggleSetCompleted
    } = useSocioPortal({ triggerToast });

    useEffect(() => {
        document.title = 'Portal de Socio | Panda Fitness Gym';
    }, []);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && qrModalOpen) {
                setQrModalOpen(false);
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [qrModalOpen]);

    const handleSwitchView = (view, tab = null) => {
        setActiveView(view);
        if (tab) setPerfilTab(tab);
    };

    const handleLogoutClick = () => {
        clearSession();
        if (onLogout) onLogout();
        onNavigate('/auth');
    };

    const socioName =
        resumen?.perfil?.nombreCompleto ||
        `${user?.nombre || 'Socio'} ${user?.apellido || ''}`.trim();
    const socioFirstName = resumen?.perfil?.nombre || user?.nombre || 'Socio';
    const socioInitials = socioName
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <div
            className={`admin-panel-root antialiased flex h-screen overflow-hidden bg-gray-100 font-sans ${
                isDark ? 'dark' : ''
            }`}
        >
            <SocioSidebar
                activeView={activeView}
                perfilTab={perfilTab}
                onSwitchView={handleSwitchView}
                onOpenQr={() => setQrModalOpen(true)}
                onLogout={handleLogoutClick}
                isDark={isDark}
                socioName={socioName}
            />

            <main className="flex-1 flex flex-col h-full min-w-0 overflow-hidden relative bg-gray-50 pb-16 md:pb-0">
                <SocioHeader
                    activeView={activeView}
                    socioFirstName={socioFirstName}
                    socioInitials={socioInitials}
                    isDark={isDark}
                    onToggleTheme={toggleTheme}
                    onOpenQr={() => setQrModalOpen(true)}
                    onLogout={handleLogoutClick}
                />

                <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 md:p-8 max-w-5xl mx-auto w-full">
                    {loading ? (
                        <div className="bg-white border border-gray-200 rounded-3xl p-10 text-center shadow-sm flex flex-col items-center justify-center gap-3">
                            <i className="ph ph-spinner animate-spin text-3xl text-panda-red"></i>
                            <p className="text-sm font-medium text-gray-600">
                                Cargando tu portal de socio...
                            </p>
                        </div>
                    ) : error ? (
                        <div className="bg-white border border-red-200 rounded-3xl p-8 text-center shadow-sm max-w-lg mx-auto">
                            <div className="w-14 h-14 rounded-2xl bg-red-50 text-panda-red flex items-center justify-center mx-auto mb-3">
                                <i className="ph ph-warning-circle text-3xl"></i>
                            </div>
                            <h2 className="text-lg font-bold text-gray-900">
                                No pudimos cargar tu información
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">{error}</p>
                            <button
                                type="button"
                                onClick={cargarTodo}
                                className="mt-4 px-5 py-2.5 rounded-xl bg-panda-red hover:bg-panda-redHover text-white text-xs font-bold shadow-sm transition-colors"
                            >
                                Reintentar
                            </button>
                        </div>
                    ) : (
                        <>
                            {activeView === 'inicio' && (
                                <InicioView
                                    resumen={resumen}
                                    onSwitchView={handleSwitchView}
                                    onOpenQr={() => setQrModalOpen(true)}
                                />
                            )}

                            {activeView === 'rutina' && (
                                <RutinaView
                                    rutinaData={rutinaData}
                                    completedSets={completedSets}
                                    routineProgress={routineProgress}
                                    onToggleSet={toggleSetCompleted}
                                />
                            )}

                            {activeView === 'reservas' && (
                                <ReservasView
                                    fechaClases={fechaClases}
                                    clases={clases}
                                    cargandoClases={cargandoClases}
                                    procesandoClaseId={procesandoClaseId}
                                    onCambiarFecha={cambiarFechaClases}
                                    onReservar={reservarClase}
                                    onCancelar={cancelarReserva}
                                />
                            )}

                            {activeView === 'perfil' && (
                                <PerfilView
                                    perfilTab={perfilTab}
                                    onChangeTab={setPerfilTab}
                                    resumen={resumen}
                                    progreso={progreso}
                                    finanzas={finanzas}
                                    isDark={isDark}
                                    onToggleTheme={toggleTheme}
                                />
                            )}
                        </>
                    )}
                </div>

                <SocioBottomNav
                    activeView={activeView}
                    onSwitchView={handleSwitchView}
                    onOpenQr={() => setQrModalOpen(true)}
                />
            </main>

            <QrPassModal
                isOpen={qrModalOpen}
                onClose={() => setQrModalOpen(false)}
                perfil={resumen?.perfil}
                membresia={resumen?.membresia}
            />

            <AdminToast toast={toast} />
        </div>
    );
}
