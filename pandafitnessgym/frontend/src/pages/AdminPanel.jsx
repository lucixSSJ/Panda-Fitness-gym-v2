import { useCallback, useEffect, useRef, useState } from 'react';
import { clearSession } from '../utils/auth';
import {
  ROLE_CONFIG,
  INITIAL_CAJAS
} from './AdminPanel/constants/adminConstants';
import { useAdminTheme } from './AdminPanel/hooks/useAdminTheme';
import { useDashboardCharts } from './AdminPanel/hooks/useDashboardCharts';
import { usePlanes } from './AdminPanel/hooks/usePlanes';
import { usePersonal } from './AdminPanel/hooks/usePersonal';
import { useInventario } from './AdminPanel/hooks/useInventario';
import { useAforo } from './AdminPanel/hooks/useAforo';
import { useAdminClases } from '../features/clases/hooks/useAdminClases';
import AdminSidebar from './AdminPanel/components/layout/AdminSidebar';
import AdminHeader from './AdminPanel/components/layout/AdminHeader';
import AdminToast from './AdminPanel/components/layout/AdminToast';
import PlanModal from './AdminPanel/components/modals/PlanModal';
import PersonalModal from './AdminPanel/components/modals/PersonalModal';
import PersonalDetailModal from './AdminPanel/components/modals/PersonalDetailModal';
import ProductoModal from './AdminPanel/components/modals/ProductoModal';
import CategoriaModal from './AdminPanel/components/modals/CategoriaModal';
import DeleteConfirmModals from './AdminPanel/components/modals/DeleteConfirmModals';
import AforoModal from './AdminPanel/components/modals/AforoModal';
import DashboardView from './AdminPanel/components/views/DashboardView';
import PlanesView from './AdminPanel/components/views/PlanesView';
import AdminClasesView from '../features/clases/components/AdminClasesView';
import PersonalView from './AdminPanel/components/views/PersonalView';
import InventarioView from './AdminPanel/components/views/InventarioView';
import CajaView from './AdminPanel/components/views/CajaView';
import AjustesView from './AdminPanel/components/views/AjustesView';

export default function AdminPanel({ user, onNavigate, onLogout }) {
  const [activeView, setActiveView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Toast
  const [toast, setToast] = useState({ visible: false, title: '', message: '', type: 'success' });
  const toastTimeoutRef = useRef(null);

  const triggerToast = useCallback((title, message, type = 'success') => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast({ visible: true, title, message, type });
    toastTimeoutRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3500);
  }, []);

  // Hook 1: Tema (Claro / Oscuro)
  const { theme, isDark, applyTheme, toggleTheme } = useAdminTheme(triggerToast);

  // Hook 2: Gráficos de Dashboard
  const { revenueCanvasRef, peakCanvasRef } = useDashboardCharts({ activeView, isDark });

  // Hook 3: Planes y Membresías
  const {
    planes,
    planesFiltrados,
    filtroEstadoPlan,
    setFiltroEstadoPlan,
    busquedaPlan,
    setBusquedaPlan,
    cargandoPlanes,
    guardandoPlan,
    togglingPlanId,
    planModalOpen,
    setPlanModalOpen,
    editingPlanId,
    planForm,
    setPlanForm,
    cargarPlanesDesdeBD,
    openNewPlanModal,
    openEditPlanModal,
    handlePlanSubmit,
    handleToggleActivoPlan
  } = usePlanes({ triggerToast });

  // Hook 4: Personal y Permisos
  const {
    personal,
    cargandoPersonal,
    filtroRolPersonal,
    setFiltroRolPersonal,
    filtroEstadoPersonal,
    setFiltroEstadoPersonal,
    busquedaPersonal,
    setBusquedaPersonal,
    personalModalOpen,
    setPersonalModalOpen,
    editingPersonalId,
    consultandoDni,
    guardandoPersonal,
    togglingPersonalId,
    personalForm,
    setPersonalForm,
    detailPersonal,
    setDetailPersonal,
    openNewPersonalModal,
    openEditPersonalModal,
    handleConsultarDni,
    handlePersonalSubmit,
    handleToggleActivoPersonal,
    personalFiltrado
  } = usePersonal({ triggerToast });

  // Hook 5: Inventario y Categorías
  const adminClases = useAdminClases({ triggerToast });

  const {
    productos,
    cargandoProductos,
    guardandoProducto,
    categorias,
    cargandoCategorias,
    guardandoCategoria,
    inventarioSubTab,
    setInventarioSubTab,
    filtroCategoriaId,
    setFiltroCategoriaId,
    filtroEstadoProducto,
    setFiltroEstadoProducto,
    soloStockBajo,
    setSoloStockBajo,
    searchTerm,
    setSearchTerm,
    productoModalOpen,
    setProductoModalOpen,
    editingProductoId,
    productoForm,
    setProductoForm,
    productoImagenFile,
    productoImagenPreview,
    handleSelectProductoImagen,
    handleRemoveProductoImagen,
    deleteTargetProducto,
    setDeleteTargetProducto,
    categoriaModalOpen,
    setCategoriaModalOpen,
    editingCategoriaId,
    categoriaForm,
    setCategoriaForm,
    deleteTargetCategoria,
    setDeleteTargetCategoria,
    cargarInventarioDesdeBD,
    cargarCategoriasDesdeBD,
    openNewProductoModal,
    openEditProductoModal,
    handleProductoSubmit,
    toggleActivoProducto,
    confirmDeleteProducto,
    openNewCategoriaModal,
    openEditCategoriaModal,
    handleCategoriaSubmit,
    confirmDeleteCategoria,
    lowStockCount,
    sortedProductos,
    filteredCategorias
  } = useInventario({ triggerToast });

  // Hook 6: Prototipo de Aforo
  const {
    aforoModalOpen,
    setAforoModalOpen,
    aforoSearch,
    setAforoSearch,
    maxCapacidadSketch,
    setMaxCapacidadSketch,
    aforoActual,
    aforoMax,
    aforoPorcentaje,
    aforoLibres,
    aforoEstilo,
    sociosEnSalaFiltrados
  } = useAforo();

  // Estados propios de Caja y Ajustes Técnicos
  const [cajas, setCajas] = useState(INITIAL_CAJAS);
  const [stripeKey, setStripeKey] = useState('sk_live_51PandaFitnessKeySecret123');
  const [paypalClientId, setPaypalClientId] = useState('Acb2_PandaFit_ID_xyz987');
  const [ipTorniquete, setIpTorniquete] = useState('192.168.1.100');
  const [bloqueoAuto, setBloqueoAuto] = useState(true);
  const [recordatorioWsp, setRecordatorioWsp] = useState(true);
  const [alertaCumple, setAlertaCumple] = useState(false);

  useEffect(() => {
    document.title = 'Admin Panel | Panda Fitness Gym';
  }, []);

  // Cerrar modales con tecla Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (deleteTargetProducto) setDeleteTargetProducto(null);
        else if (deleteTargetCategoria) setDeleteTargetCategoria(null);
        else if (categoriaModalOpen) setCategoriaModalOpen(false);
        else if (productoModalOpen) setProductoModalOpen(false);
        else if (personalModalOpen) setPersonalModalOpen(false);
        else if (detailPersonal) setDetailPersonal(null);
        else if (planModalOpen) setPlanModalOpen(false);
        else if (aforoModalOpen) setAforoModalOpen(false);
        else if (sidebarOpen) setSidebarOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [
    deleteTargetProducto,
    deleteTargetCategoria,
    categoriaModalOpen,
    productoModalOpen,
    personalModalOpen,
    detailPersonal,
    planModalOpen,
    aforoModalOpen,
    sidebarOpen,
    setDeleteTargetProducto,
    setDeleteTargetCategoria,
    setCategoriaModalOpen,
    setProductoModalOpen,
    setPersonalModalOpen,
    setDetailPersonal,
    setPlanModalOpen,
    setAforoModalOpen
  ]);

  const handleSwitchView = (viewId) => {
    setActiveView(viewId);
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  const handleLogoutClick = () => {
    clearSession();
    if (onLogout) onLogout();
    onNavigate('/auth');
  };

  const adminDisplayName = user
    ? `${user.nombre || 'Admin'} ${user.apellido || 'General'}`.trim()
    : 'Admin General';

  const adminInitials = adminDisplayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className={`admin-panel-root antialiased flex h-screen overflow-hidden ${isDark ? 'dark' : ''}`}>
      {/* Sidebar */}
      <AdminSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeView={activeView}
        handleSwitchView={handleSwitchView}
        isDark={isDark}
        adminInitials={adminInitials}
        adminDisplayName={adminDisplayName}
        handleLogoutClick={handleLogoutClick}
      />

      {/* Main Content Container */}
      <main className="flex-1 flex flex-col h-full min-w-0 overflow-hidden relative">
        {/* Header Superior */}
        <AdminHeader
          activeView={activeView}
          setSidebarOpen={setSidebarOpen}
          isDark={isDark}
          toggleTheme={toggleTheme}
          triggerToast={triggerToast}
          aforoEstilo={aforoEstilo}
          aforoActual={aforoActual}
          aforoMax={aforoMax}
          onOpenAforoModal={() => setAforoModalOpen(true)}
        />

        {/* Contenedor de Vistas con Scroll */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 no-scrollbar bg-gray-50 relative">
          {/* VISTAS MODULARES */}
          {activeView === 'dashboard' && (
            <DashboardView
              revenueCanvasRef={revenueCanvasRef}
              peakCanvasRef={peakCanvasRef}
            />
          )}

          {activeView === 'planes' && (
            <PlanesView
              planes={planes}
              planesFiltrados={planesFiltrados}
              filtroEstadoPlan={filtroEstadoPlan}
              setFiltroEstadoPlan={setFiltroEstadoPlan}
              busquedaPlan={busquedaPlan}
              setBusquedaPlan={setBusquedaPlan}
              cargandoPlanes={cargandoPlanes}
              cargarPlanesDesdeBD={cargarPlanesDesdeBD}
              openNewPlanModal={openNewPlanModal}
              handleToggleActivoPlan={handleToggleActivoPlan}
              togglingPlanId={togglingPlanId}
              openEditPlanModal={openEditPlanModal}
            />
          )}

          {activeView === 'clases' && (
            <AdminClasesView
              clases={adminClases.clases}
              clasesFiltradas={adminClases.clasesFiltradas}
              entrenadores={adminClases.entrenadores}
              loading={adminClases.loading}
              error={adminClases.error}
              filtroEstado={adminClases.filtroEstado}
              setFiltroEstado={adminClases.setFiltroEstado}
              filtroCategoria={adminClases.filtroCategoria}
              setFiltroCategoria={adminClases.setFiltroCategoria}
              busqueda={adminClases.busqueda}
              setBusqueda={adminClases.setBusqueda}
              modalOpen={adminClases.modalOpen}
              setModalOpen={adminClases.setModalOpen}
              editingClaseId={adminClases.editingClaseId}
              form={adminClases.form}
              setForm={adminClases.setForm}
              guardando={adminClases.guardando}
              togglingId={adminClases.togglingId}
              onRecargar={adminClases.cargar}
              onOpenNew={adminClases.openNewModal}
              onOpenEdit={adminClases.openEditModal}
              onSubmit={adminClases.handleSubmit}
              onToggleActivo={adminClases.handleToggleActivo}
            />
          )}

          {activeView === 'personal' && (
            <PersonalView
              openNewPersonalModal={openNewPersonalModal}
              busquedaPersonal={busquedaPersonal}
              setBusquedaPersonal={setBusquedaPersonal}
              filtroRolPersonal={filtroRolPersonal}
              setFiltroRolPersonal={setFiltroRolPersonal}
              filtroEstadoPersonal={filtroEstadoPersonal}
              setFiltroEstadoPersonal={setFiltroEstadoPersonal}
              cargandoPersonal={cargandoPersonal}
              personalFiltrado={personalFiltrado}
              ROLE_CONFIG={ROLE_CONFIG}
              setDetailPersonal={setDetailPersonal}
              openEditPersonalModal={openEditPersonalModal}
              currentUserId={user?.id}
              togglingPersonalId={togglingPersonalId}
              handleToggleActivoPersonal={handleToggleActivoPersonal}
            />
          )}

          {activeView === 'inventario' && (
            <InventarioView
              cargarInventarioDesdeBD={cargarInventarioDesdeBD}
              cargarCategoriasDesdeBD={cargarCategoriasDesdeBD}
              cargandoProductos={cargandoProductos}
              cargandoCategorias={cargandoCategorias}
              inventarioSubTab={inventarioSubTab}
              setInventarioSubTab={setInventarioSubTab}
              openNewProductoModal={openNewProductoModal}
              openNewCategoriaModal={openNewCategoriaModal}
              productos={productos}
              categorias={categorias}
              lowStockCount={lowStockCount}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              filtroCategoriaId={filtroCategoriaId}
              setFiltroCategoriaId={setFiltroCategoriaId}
              filtroEstadoProducto={filtroEstadoProducto}
              setFiltroEstadoProducto={setFiltroEstadoProducto}
              soloStockBajo={soloStockBajo}
              setSoloStockBajo={setSoloStockBajo}
              sortedProductos={sortedProductos}
              openEditProductoModal={openEditProductoModal}
              toggleActivoProducto={toggleActivoProducto}
              setDeleteTargetProducto={setDeleteTargetProducto}
              filteredCategorias={filteredCategorias}
              openEditCategoriaModal={openEditCategoriaModal}
              setDeleteTargetCategoria={setDeleteTargetCategoria}
            />
          )}

          {activeView === 'caja' && (
            <CajaView
              cajas={cajas}
              setCajas={setCajas}
              triggerToast={triggerToast}
            />
          )}

          {activeView === 'ajustes' && (
            <AjustesView
              isDark={isDark}
              applyTheme={applyTheme}
              stripeKey={stripeKey}
              setStripeKey={setStripeKey}
              paypalClientId={paypalClientId}
              setPaypalClientId={setPaypalClientId}
              ipTorniquete={ipTorniquete}
              setIpTorniquete={setIpTorniquete}
              bloqueoAuto={bloqueoAuto}
              setBloqueoAuto={setBloqueoAuto}
              maxCapacidadSketch={maxCapacidadSketch}
              setMaxCapacidadSketch={setMaxCapacidadSketch}
              recordatorioWsp={recordatorioWsp}
              setRecordatorioWsp={setRecordatorioWsp}
              alertaCumple={alertaCumple}
              setAlertaCumple={setAlertaCumple}
              triggerToast={triggerToast}
            />
          )}
        </div>
      </main>

            {/* Modales del Sistema */}
      <PlanModal
        planModalOpen={planModalOpen}
        setPlanModalOpen={setPlanModalOpen}
        editingPlanId={editingPlanId}
        planForm={planForm}
        setPlanForm={setPlanForm}
        handlePlanSubmit={handlePlanSubmit}
        guardandoPlan={guardandoPlan}
      />

      <PersonalModal
        personalModalOpen={personalModalOpen}
        setPersonalModalOpen={setPersonalModalOpen}
        editingPersonalId={editingPersonalId}
        personalForm={personalForm}
        setPersonalForm={setPersonalForm}
        handlePersonalSubmit={handlePersonalSubmit}
        handleConsultarDni={handleConsultarDni}
        consultandoDni={consultandoDni}
        guardandoPersonal={guardandoPersonal}
      />

      <PersonalDetailModal
        detailPersonal={detailPersonal}
        setDetailPersonal={setDetailPersonal}
        ROLE_CONFIG={ROLE_CONFIG}
        openEditPersonalModal={openEditPersonalModal}
      />

      <ProductoModal
        productoModalOpen={productoModalOpen}
        setProductoModalOpen={setProductoModalOpen}
        editingProductoId={editingProductoId}
        productoForm={productoForm}
        setProductoForm={setProductoForm}
        productoImagenFile={productoImagenFile}
        productoImagenPreview={productoImagenPreview}
        handleSelectProductoImagen={handleSelectProductoImagen}
        handleRemoveProductoImagen={handleRemoveProductoImagen}
        categorias={categorias}
        openNewCategoriaModal={openNewCategoriaModal}
        handleProductoSubmit={handleProductoSubmit}
        guardandoProducto={guardandoProducto}
      />

      <CategoriaModal
        categoriaModalOpen={categoriaModalOpen}
        setCategoriaModalOpen={setCategoriaModalOpen}
        editingCategoriaId={editingCategoriaId}
        categoriaForm={categoriaForm}
        setCategoriaForm={setCategoriaForm}
        handleCategoriaSubmit={handleCategoriaSubmit}
        guardandoCategoria={guardandoCategoria}
      />

      <DeleteConfirmModals
        deleteTargetCategoria={deleteTargetCategoria}
        setDeleteTargetCategoria={setDeleteTargetCategoria}
        confirmDeleteCategoria={confirmDeleteCategoria}
        deleteTargetProducto={deleteTargetProducto}
        setDeleteTargetProducto={setDeleteTargetProducto}
        confirmDeleteProducto={confirmDeleteProducto}
      />

      <AforoModal
        aforoModalOpen={aforoModalOpen}
        setAforoModalOpen={setAforoModalOpen}
        aforoEstilo={aforoEstilo}
        aforoPorcentaje={aforoPorcentaje}
        aforoActual={aforoActual}
        aforoLibres={aforoLibres}
        aforoMax={aforoMax}
        aforoSearch={aforoSearch}
        setAforoSearch={setAforoSearch}
        sociosEnSalaFiltrados={sociosEnSalaFiltrados}
        triggerToast={triggerToast}
      />

      {/* Toast de Notificación flotante */}
      <AdminToast toast={toast} />
    </div>
  );
}
