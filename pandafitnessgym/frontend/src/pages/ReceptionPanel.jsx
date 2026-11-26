import { useCallback, useEffect, useRef, useState } from 'react';
import api, { getApiErrorMessage } from '../services/api';
import { clearSession } from '../utils/auth';
import { recepcionService } from '../features/recepcion/services/recepcion.service';
import { useControlAcceso } from '../features/recepcion/hooks/useControlAcceso';
import ControlAccesoView from '../features/recepcion/components/views/ControlAccesoView';
import SociosCrmView from '../features/recepcion/components/views/SociosCrmView';
import PosProductosView from '../features/recepcion/components/views/PosProductosView';
import NuevoSocioModal from '../features/recepcion/components/modals/NuevoSocioModal';
import CobrarMembresiaModal from '../features/recepcion/components/modals/CobrarMembresiaModal';
import SeleccionarSocioModal from '../features/recepcion/components/modals/SeleccionarSocioModal';
import {
  validateEmail,
  validatePhone
} from './AdminPanel/utils/personalValidation';

const VIEW_TITLES = {
  accesos: 'Control de Accesos',
  pos: 'Punto de Venta (POS)',
  crm: 'Gestión de Socios',
  agenda: 'Agenda & Clases'
};

function getInitials(nameStr) {
  if (!nameStr) return 'RC';
  return nameStr
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();
}

export default function ReceptionPanel({ user, onNavigate, onLogout }) {
  const [activeView, setActiveView] = useState('accesos');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setThemeState] = useState(() => {
    return (
      localStorage.getItem('panda_theme_recepcion') ||
      localStorage.getItem('panda_theme') ||
      'light'
    );
  });

  // Reloj y Fecha en Tiempo Real
  const [clockText, setClockText] = useState('10:45:00 AM');
  const [dateText, setDateText] = useState('Viernes, 23 Octubre 2026');

  // Lista real de Socios desde BD
  const [sociosList, setSociosList] = useState([]);
  const [cargandoSocios, setCargandoSocios] = useState(true);
  const [errorSocios, setErrorSocios] = useState(null);

  // Estado del Punto de Venta (POS)
  const [posSearchQuery, setPosSearchQuery] = useState('');
  const [posCategory, setPosCategory] = useState('todos');
  const [cart, setCart] = useState([]);
  const [selectedSocio, setSelectedSocio] = useState(null); // null = Venta anónima de mostrador
  const [selectSocioModalOpen, setSelectSocioModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('efectivo');
  const [ticketNumber, setTicketNumber] = useState('Ticket #REC-1042');
  const [ventasRefreshSignal, setVentasRefreshSignal] = useState(0);

  // Estado de CRM Socios
  const [crmSearchQuery, setCrmSearchQuery] = useState('');
  const [crmStatusFilter, setCrmStatusFilter] = useState('todos');

  // Catálogo real desde BD (planes para socios y productos para POS)
  const [planesDisponibles, setPlanesDisponibles] = useState([]);
  const [productosDisponibles, setProductosDisponibles] = useState([]);
  const [cargandoPlanes, setCargandoPlanes] = useState(true);
  const [procesandoCobroPos, setProcesandoCobroPos] = useState(false);

  // Modal Cobro / Renovación de Membresía
  const [socioParaCobrarMembresia, setSocioParaCobrarMembresia] = useState(null);
  const [procesandoCobroMembresia, setProcesandoCobroMembresia] = useState(false);

  // Modales
  const [nuevoSocioModalOpen, setNuevoSocioModalOpen] = useState(false);
  const [consultandoDni, setConsultandoDni] = useState(false);
  const [guardandoSocio, setGuardandoSocio] = useState(false);
  const [nuevoSocioForm, setNuevoSocioForm] = useState({
    dni: '',
    nombre: '',
    apellido: '',
    telefono: '',
    email: '',
    plan_id: '',
    plan: '',
    metodoPago: 'efectivo'
  });

  const [cierreCajaModalOpen, setCierreCajaModalOpen] = useState(false);
  const [observacionesCaja, setObservacionesCaja] = useState('');

  const [inscribirClaseModal, setInscribirClaseModal] = useState({
    open: false,
    claseNombre: '',
    horario: '',
    socioSeleccionado: 'Carlos Mendoza'
  });

  // Toast Notification
  const [toast, setToast] = useState({
    visible: false,
    title: '¡Éxito!',
    message: 'Operación realizada con éxito.'
  });
  const toastTimerRef = useRef(null);

  const showToast = useCallback((title, message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ visible: true, title, message });
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3500);
  }, []);

  // Hook dedicado de Control de Acceso (100% conectado a BD)
  const controlAcceso = useControlAcceso({ sociosList, showToast });

  // Sincronizar tema Claro/Oscuro
  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
    localStorage.setItem('panda_theme_recepcion', theme);
    localStorage.setItem('panda_theme', theme);
    return () => {
      html.classList.remove('dark');
    };
  }, [theme]);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setThemeState(nextTheme);
    showToast(
      'Apariencia Actualizada',
      nextTheme === 'dark'
        ? 'Modo Oscuro activado en Recepción. 🌙'
        : 'Modo Claro activado en Recepción. ☀️'
    );
  };

  // Reloj en tiempo real
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      let hours = now.getHours();
      let minutes = now.getMinutes();
      let seconds = now.getSeconds();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12;
      const minStr = minutes < 10 ? '0' + minutes : String(minutes);
      const secStr = seconds < 10 ? '0' + seconds : String(seconds);
      setClockText(`${hours}:${minStr}:${secStr} ${ampm}`);

      const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
      const dateStr = now.toLocaleDateString('es-ES', options);
      setDateText(dateStr.charAt(0).toUpperCase() + dateStr.slice(1));
    };

    updateClock();
    const intervalId = setInterval(updateClock, 1000);
    return () => clearInterval(intervalId);
  }, []);

  // Cargar catálogo real (planes + productos con stock e imagen) al abrir modal, cambiar a POS o volver a la pestaña
  const cargarCatalogoRecepcion = useCallback(async () => {
    setCargandoPlanes(true);
    try {
      const catalogo = await recepcionService.getCatalogoPos();
      const planes = Array.isArray(catalogo?.planes) ? catalogo.planes : [];
      const productos = Array.isArray(catalogo?.productos) ? catalogo.productos : [];
      setPlanesDisponibles(planes);
      setProductosDisponibles(productos);
      setNuevoSocioForm((prev) => {
        if (planes.length === 0) return { ...prev, plan_id: '', plan: '' };
        const stillActive = planes.find((p) => String(p.id) === String(prev.plan_id));
        if (stillActive) return prev;
        return {
          ...prev,
          plan_id: String(planes[0].id),
          plan: planes[0].nombre
        };
      });
    } catch {
      // Mantiene el catálogo actual si falla el refresco silencioso
    } finally {
      setCargandoPlanes(false);
    }
  }, []);

  // Cargar socios y catálogo activo desde la BD pandafitnessv2
  const cargarDatosRecepcion = useCallback(async () => {
    setCargandoSocios(true);
    setCargandoPlanes(true);
    setErrorSocios(null);
    try {
      const [sociosRes, catalogoRes] = await Promise.allSettled([
        recepcionService.getSocios(),
        recepcionService.getCatalogoPos()
      ]);

      if (sociosRes.status === 'fulfilled') {
        setSociosList(sociosRes.value);
      } else {
        const msg = getApiErrorMessage(
          sociosRes.reason,
          'No se pudo obtener la lista de socios desde la base de datos.'
        );
        setErrorSocios(msg);
      }

      if (catalogoRes.status === 'fulfilled') {
        if (Array.isArray(catalogoRes.value?.planes)) {
          setPlanesDisponibles(catalogoRes.value.planes);
        }
        if (Array.isArray(catalogoRes.value?.productos)) {
          setProductosDisponibles(catalogoRes.value.productos);
        }
      }
    } finally {
      setCargandoSocios(false);
      setCargandoPlanes(false);
    }
  }, []);

  useEffect(() => {
    cargarDatosRecepcion();
  }, [cargarDatosRecepcion]);

  // Refrescar catálogo automáticamente al volver a enfocar la pestaña (sincroniza cambios del Admin)
  useEffect(() => {
    const handleFocus = () => {
      cargarCatalogoRecepcion();
    };
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        cargarCatalogoRecepcion();
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [cargarCatalogoRecepcion]);

  const switchView = (viewId) => {
    setActiveView(viewId);
    setSidebarOpen(false);
    if (viewId === 'pos') {
      cargarCatalogoRecepcion();
    } else if (viewId === 'accesos') {
      controlAcceso.cargarResumen();
    }
  };

  // --- Lógica del Punto de Venta (POS Exclusivo de Productos) ---
  const addToCart = useCallback(
    (producto) => {
      const maxStock = Number(producto.stock_actual || 0);
      if (maxStock <= 0) {
        showToast('Sin Stock', `"${producto.nombre}" se encuentra agotado.`);
        return;
      }

      let reachedLimit = false;
      setCart((prev) => {
        const existingIndex = prev.findIndex((item) => item.producto_id === producto.id);
        if (existingIndex > -1) {
          if (prev[existingIndex].quantity >= maxStock) {
            reachedLimit = true;
            return prev;
          }
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + 1,
            maxStock
          };
          return updated;
        }
        return [
          ...prev,
          {
            producto_id: producto.id,
            name: producto.nombre,
            price: Number(producto.precio_venta || 0),
            quantity: 1,
            category: producto.categoria || 'producto',
            maxStock
          }
        ];
      });

      if (reachedLimit) {
        showToast('Límite de Stock', `Solo hay ${maxStock} unidad(es) disponibles de "${producto.nombre}".`);
      } else {
        showToast('Producto Añadido', `"${producto.nombre}" agregado al ticket.`);
      }
    },
    [showToast]
  );

  const changeItemQty = (index, delta) => {
    setCart((prev) => {
      const updated = [...prev];
      if (!updated[index]) return prev;
      const newQty = updated[index].quantity + delta;
      if (newQty <= 0) {
        updated.splice(index, 1);
      } else if (updated[index].maxStock !== undefined && newQty > updated[index].maxStock) {
        return prev;
      } else {
        updated[index] = { ...updated[index], quantity: newQty };
      }
      return updated;
    });
  };

  const removeFromCart = (index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const clearCart = () => {
    if (cart.length > 0) {
      setCart([]);
      showToast('Ticket Vaciado', 'Se eliminaron todos los ítems de la venta actual.');
    }
  };

  const openCobrarMembresiaModal = (socio) => {
    setSocioParaCobrarMembresia(socio);
    cargarCatalogoRecepcion();
  };

  const handleConfirmarCobroMembresia = async (payload) => {
    setProcesandoCobroMembresia(true);
    try {
      const data = await recepcionService.cobrarMembresia(payload);
      if (data?.socio) {
        setSociosList((prev) =>
          prev.map((s) => (s.id === data.socio.id ? data.socio : s))
        );
      } else {
        await cargarDatosRecepcion();
      }
      setSocioParaCobrarMembresia(null);
      controlAcceso.resetMonitor();
      controlAcceso.cargarResumen();
      showToast('¡Membresía Cobrada!', data?.mensaje || 'Plan activado y pago registrado en caja.');
    } catch (error) {
      showToast(
        'Error al Cobrar Plan',
        getApiErrorMessage(error, 'No se pudo registrar el cobro de membresía.')
      );
    } finally {
      setProcesandoCobroMembresia(false);
    }
  };

  const openSelectSocioModal = () => {
    setSelectSocioModalOpen(true);
  };

  const handleSelectSocioPos = (socio) => {
    setSelectedSocio(socio);
    if (socio) {
      showToast('Socio Vinculado', `Esta compra quedará en el historial de ${socio.nombre}.`);
    } else {
      showToast('Venta de Mostrador', 'El ticket se cobrará como venta anónima.');
    }
  };

  const processPayment = async () => {
    if (cart.length === 0) {
      showToast('Ticket Vacío', 'Agrega al menos un producto antes de cobrar.');
      return;
    }

    const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const ticketId = Math.floor(1000 + Math.random() * 9000);

    setProcesandoCobroPos(true);
    try {
      await recepcionService.cobrarPos({
        cliente_id: selectedSocio?.id || null,
        clienteDni: selectedSocio?.dni || undefined,
        clienteNombre: selectedSocio?.nombre || undefined,
        metodoPago: paymentMethod,
        items: cart
      });

      showToast(
        '¡Venta Registrada!',
        `Ticket #${ticketId} por S/ ${total.toFixed(2)} pagado con ${paymentMethod}. Stock actualizado.`
      );

      setCart([]);
      setSelectedSocio(null);
      setTicketNumber(`Ticket #REC-${ticketId + 1}`);
      setVentasRefreshSignal((n) => n + 1);
      cargarCatalogoRecepcion();
      controlAcceso.cargarResumen();
    } catch (error) {
      showToast(
        'Error al Cobrar',
        getApiErrorMessage(error, 'No se pudo registrar la venta en caja. Intenta nuevamente.')
      );
    } finally {
      setProcesandoCobroPos(false);
    }
  };

  // --- Lógica de Nuevo Socio + API Decolecta RENIEC ---
  const openNuevoSocioModal = () => {
    const defaultPlan = planesDisponibles[0];
    setNuevoSocioForm({
      dni: '',
      nombre: '',
      apellido: '',
      telefono: '',
      email: '',
      plan_id: defaultPlan ? String(defaultPlan.id) : '',
      plan: defaultPlan ? defaultPlan.nombre : ''
    });
    setNuevoSocioModalOpen(true);
    cargarCatalogoRecepcion();
  };

  const openNuevoSocioModalWithPreFill = () => {
    const val = controlAcceso.searchQuery.trim();
    const defaultPlan = planesDisponibles[0];
    setNuevoSocioForm({
      dni: /^\d+$/.test(val) ? val.slice(0, 8) : '',
      nombre: !/^\d+$/.test(val) && val.length > 0 ? val : '',
      apellido: '',
      telefono: '',
      email: '',
      plan_id: defaultPlan ? String(defaultPlan.id) : '',
      plan: defaultPlan ? defaultPlan.nombre : '',
      metodoPago: 'efectivo'
    });
    setNuevoSocioModalOpen(true);
    cargarCatalogoRecepcion();
  };

  const closeNuevoSocioModal = () => {
    setNuevoSocioModalOpen(false);
  };

  const handleConsultarDniSocio = async () => {
    const dniLimpio = nuevoSocioForm.dni.trim();
    if (!/^\d{8}$/.test(dniLimpio)) {
      showToast('DNI Inválido', 'Ingresa un número de DNI válido de 8 dígitos.');
      return;
    }

    try {
      setConsultandoDni(true);
      const data = await recepcionService.consultarDni(dniLimpio);
      if (data?.ok) {
        setNuevoSocioForm((prev) => ({
          ...prev,
          nombre: data.nombres || prev.nombre,
          apellido: data.apellidos || prev.apellido
        }));
        showToast(
          'DNI Encontrado (RENIEC)',
          `Datos cargados: ${data.nombres} ${data.apellidos}`
        );
      }
    } catch (error) {
      const msg = getApiErrorMessage(
        error,
        'No se pudo consultar el DNI en Decolecta. Verifica el token en el backend.'
      );
      showToast('Error al Consultar DNI', msg);
    } finally {
      setConsultandoDni(false);
    }
  };

  const handleNuevoSocioSubmit = async (e) => {
    e.preventDefault();
    const dni = nuevoSocioForm.dni.trim();
    const nombre = nuevoSocioForm.nombre.trim();
    const apellido = nuevoSocioForm.apellido.trim();
    const telefono = nuevoSocioForm.telefono.trim();
    const email = nuevoSocioForm.email.trim();
    const selectedPlan =
      planesDisponibles.find((p) => String(p.id) === String(nuevoSocioForm.plan_id)) ||
      planesDisponibles[0];

    if (!/^\d{8}$/.test(dni)) {
      showToast('DNI Inválido', 'El DNI debe tener exactamente 8 dígitos numéricos.');
      return;
    }

    if (!nombre || !apellido) {
      showToast('Campos Requeridos', 'Completa los nombres y apellidos del socio.');
      return;
    }

    const phoneCheck = validatePhone(telefono);
    if (!phoneCheck.valid) {
      showToast('Teléfono Inválido', phoneCheck.message);
      return;
    }

    if (email) {
      const emailCheck = validateEmail(email);
      if (!emailCheck.valid) {
        showToast('Correo Inválido', emailCheck.message);
        return;
      }
    }

    if (!selectedPlan) {
      showToast('Plan Requerido', 'Selecciona un plan de membresía activo.');
      return;
    }

    const nombreCompleto = `${nombre} ${apellido}`.trim();

    try {
      setGuardandoSocio(true);
      const data = await recepcionService.createSocio({
        dni,
        nombre,
        apellido,
        telefono,
        email,
        plan_id: selectedPlan.id,
        plan: selectedPlan.nombre,
        metodoPago: nuevoSocioForm.metodoPago || 'efectivo'
      });

      const socioCreado = data?.socio;
      if (socioCreado) {
        setSociosList((prev) => [socioCreado, ...prev.filter((s) => s.dni !== dni)]);
      } else {
        await cargarDatosRecepcion();
      }

      closeNuevoSocioModal();
      controlAcceso.cargarResumen();
      showToast(
        '¡Socio Registrado y Cobrado!',
        `"${nombreCompleto}" quedó activo con ${selectedPlan.nombre} (S/ ${Number(selectedPlan.precio || 0).toFixed(2)}).`
      );
    } catch (error) {
      const msg = getApiErrorMessage(
        error,
        'No se pudo registrar el socio en la base de datos.'
      );
      showToast(error.response?.status === 409 ? 'Socio ya existe' : 'Error al Registrar Socio', msg);
    } finally {
      setGuardandoSocio(false);
    }
  };

  // --- Cierre de Turno de Caja y Logout ---
  const confirmarCierreCaja = async (cerrarSesionAlFinal = false) => {
    try {
      const montoActual = Number(controlAcceso.resumen.ventaMostradorTurno || 0);
      await api.post('/recepcion/caja/cerrar', {
        montoFinalCalculado: montoActual,
        montoFinalReal: montoActual,
        observaciones: observacionesCaja
      });

      setCierreCajaModalOpen(false);
      setObservacionesCaja('');
      showToast('Turno Cerrado', 'Se generó el reporte Z y el arqueo de caja con éxito.');

      if (cerrarSesionAlFinal) {
        setTimeout(() => {
          clearSession();
          if (onLogout) onLogout();
          if (onNavigate) onNavigate('/auth', true);
        }, 700);
      }
    } catch (error) {
      showToast(
        'Error al Cerrar Caja',
        getApiErrorMessage(error, 'No se pudo registrar el cierre de turno en el servidor.')
      );
    }
  };

  // --- Modal de Inscribir a Clase ---
  const openInscribirClaseModal = (claseNombre, horario) => {
    setInscribirClaseModal({
      open: true,
      claseNombre,
      horario,
      socioSeleccionado: sociosList[0]?.nombre || 'Carlos Mendoza'
    });
  };

  const closeInscribirClaseModal = () => {
    setInscribirClaseModal((prev) => ({ ...prev, open: false }));
  };

  const handleInscribirClaseSubmit = (e) => {
    e.preventDefault();
    const socio = inscribirClaseModal.socioSeleccionado;
    closeInscribirClaseModal();
    showToast('Socio Inscrito', `Se confirmó el cupo para ${socio}.`);
  };

  // Cálculos derivados para POS (Productos reales de BD) y CRM
  const filteredPosProducts = productosDisponibles.filter((prod) => {
    const cat = prod.categoria || 'General';
    const matchCat = posCategory === 'todos' || cat === posCategory;
    const q = posSearchQuery.toLowerCase().trim();
    const matchQuery =
      !q ||
      String(prod.nombre || '').toLowerCase().includes(q) ||
      cat.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  const cartTotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const cartSubtotal = cartTotal / 1.18;
  const cartIgv = cartTotal - cartSubtotal;

  const filteredCrmSocios = sociosList.filter((socio) => {
    const matchStatus = crmStatusFilter === 'todos' || socio.estado === crmStatusFilter;
    const q = crmSearchQuery.toLowerCase().trim();
    const matchQuery =
      !q ||
      String(socio.nombre || '').toLowerCase().includes(q) ||
      String(socio.dni || '').toLowerCase().includes(q) ||
      String(socio.email || '').toLowerCase().includes(q) ||
      String(socio.telefono || '').toLowerCase().includes(q) ||
      String(socio.plan || '').toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  const staffFullName =
    user?.nombre && user?.apellido
      ? `${user.nombre} ${user.apellido}`
      : user?.nombre || 'Roberto Carlos';
  const staffInitials = getInitials(staffFullName);

  return (
    <div
      className={`admin-panel-root antialiased flex h-screen overflow-hidden bg-gray-100 font-sans ${
        theme === 'dark' ? 'dark' : ''
      }`}
    >
      {/* Backdrop para cerrar Sidebar en pantallas pequeñas */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-30 transition-opacity duration-300 lg:hidden"
        />
      )}

      {/* Sidebar idéntico en estructura y estilo a panel_de_recepcion.html */}
      <aside
        id="sidebar"
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 flex flex-col h-full flex-shrink-0 shadow-xl lg:shadow-sm transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo Area */}
        <div className="h-16 sm:h-20 flex items-center justify-between px-6 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            {theme === 'dark' ? (
              <img
                src="/imagenes/logo/PhotoLogoPandaFitnessParaFondoOscuro.png"
                alt="Panda Fitness"
                className="h-10 sm:h-12 w-auto object-contain transition-all duration-200"
              />
            ) : (
              <img
                src="/imagenes/logo/photoLogoPandaFitnessParaFondoClaro.png"
                alt="Panda Fitness"
                className="h-10 sm:h-12 w-auto object-contain transition-all duration-200"
              />
            )}
            <span className="text-panda-textMain dark:text-white font-black text-xl tracking-tighter uppercase">
              Recepción
            </span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 focus:outline-none transition-colors"
            aria-label="Cerrar menú lateral"
          >
            <i className="ph ph-x text-xl"></i>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1 no-scrollbar">
          <button
            onClick={() => switchView('accesos')}
            className={`nav-btn w-full flex items-center px-3 py-2.5 rounded-lg transition-colors group ${
              activeView === 'accesos'
                ? 'bg-blue-50 text-panda-blue font-semibold'
                : 'text-gray-600 hover:bg-gray-50 hover:text-panda-textMain font-medium'
            }`}
          >
            <i
              className={`ph ph-scan text-xl mr-3 transition-colors ${
                activeView === 'accesos'
                  ? 'text-panda-blue'
                  : 'text-gray-400 group-hover:text-panda-blue'
              }`}
            ></i>
            <span>Monitor Accesos</span>
          </button>

          <button
            onClick={() => switchView('pos')}
            className={`nav-btn w-full flex items-center px-3 py-2.5 rounded-lg transition-colors group ${
              activeView === 'pos'
                ? 'bg-blue-50 text-panda-blue font-semibold'
                : 'text-gray-600 hover:bg-gray-50 hover:text-panda-textMain font-medium'
            }`}
          >
            <i
              className={`ph ph-storefront text-xl mr-3 transition-colors ${
                activeView === 'pos'
                  ? 'text-panda-blue'
                  : 'text-gray-400 group-hover:text-panda-blue'
              }`}
            ></i>
            <span>Punto de Venta (POS)</span>
          </button>

          <div className="pt-4 pb-2">
            <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Gestión & Clientes
            </p>
          </div>

          <button
            onClick={() => switchView('crm')}
            className={`nav-btn w-full flex items-center px-3 py-2.5 rounded-lg transition-colors group ${
              activeView === 'crm'
                ? 'bg-blue-50 text-panda-blue font-semibold'
                : 'text-gray-600 hover:bg-gray-50 hover:text-panda-textMain font-medium'
            }`}
          >
            <i
              className={`ph ph-users text-xl mr-3 transition-colors ${
                activeView === 'crm'
                  ? 'text-panda-blue'
                  : 'text-gray-400 group-hover:text-panda-blue'
              }`}
            ></i>
            <span>Socios (CRM)</span>
          </button>

          <button
            onClick={() => switchView('agenda')}
            className={`nav-btn w-full flex items-center px-3 py-2.5 rounded-lg transition-colors group ${
              activeView === 'agenda'
                ? 'bg-blue-50 text-panda-blue font-semibold'
                : 'text-gray-600 hover:bg-gray-50 hover:text-panda-textMain font-medium'
            }`}
          >
            <i
              className={`ph ph-calendar-check text-xl mr-3 transition-colors ${
                activeView === 'agenda'
                  ? 'text-panda-blue'
                  : 'text-gray-400 group-hover:text-panda-blue'
              }`}
            ></i>
            <span className="flex-1 text-left">Agenda & Clases</span>
            <span className="w-2 h-2 rounded-full bg-panda-red"></span>
          </button>
        </nav>

        {/* Perfil del Recepcionista (Bottom) */}
        <div className="p-4 border-t border-gray-100 flex-shrink-0 bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center min-w-0">
              <div className="w-9 h-9 rounded-full bg-purple-50 text-purple-700 flex items-center justify-center font-bold text-sm shadow-sm border border-purple-200 flex-shrink-0">
                {staffInitials}
              </div>
              <div className="ml-3 truncate">
                <p className="text-sm font-semibold text-gray-900 truncate">{staffFullName}</p>
                <p className="text-xs text-gray-500 truncate">Mañana (6am - 2pm)</p>
              </div>
            </div>
            <button
              onClick={() => setCierreCajaModalOpen(true)}
              className="p-1.5 text-gray-400 hover:text-panda-red hover:bg-red-50 rounded-lg transition-colors flex-shrink-0 ml-1"
              title="Cierre de Turno / Caja"
            >
              <i className="ph ph-sign-out text-lg"></i>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Container */}
      <main className="flex-1 flex flex-col h-full min-w-0 overflow-hidden relative">
        {/* Header Superior */}
        <header className="h-16 sm:h-20 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-10 flex-shrink-0 shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none transition-colors"
              aria-label="Abrir menú"
            >
              <i className="ph ph-list text-2xl"></i>
            </button>
            <div className="truncate">
              <h1 id="page-title" className="text-lg sm:text-2xl font-bold text-gray-900 truncate">
                {VIEW_TITLES[activeView] || 'Control de Accesos'}
              </h1>
            </div>
          </div>

          <div className="flex items-center space-x-3 sm:space-x-5 flex-shrink-0">
            {/* Reloj Digital y Fecha en Tiempo Real */}
            <div className="text-right hidden sm:block">
              <p className="text-base font-bold text-gray-900 font-mono tracking-tight">
                {clockText}
              </p>
              <p className="text-xs text-gray-500 font-medium">{dateText}</p>
            </div>

            <div className="h-8 w-px bg-gray-200 hidden sm:block"></div>

            {/* Botón Modo Oscuro / Claro */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors flex items-center justify-center focus:outline-none"
              title="Cambiar Tema (Claro / Oscuro)"
            >
              {theme === 'dark' ? (
                <i className="ph-fill ph-moon text-xl sm:text-2xl text-blue-400"></i>
              ) : (
                <i className="ph ph-sun text-xl sm:text-2xl text-amber-500"></i>
              )}
            </button>

            {/* Botón de Notificaciones */}
            <div className="relative">
              <button
                onClick={() =>
                  showToast('Notificaciones de Recepción', 'Sin alertas críticas en el turno.')
                }
                className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors focus:outline-none"
                aria-label="Notificaciones"
              >
                <i className="ph ph-bell text-xl sm:text-2xl"></i>
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-panda-red rounded-full border-2 border-white"></span>
              </button>
            </div>
          </div>
        </header>

        {/* Contenedor Principal con Scroll */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 no-scrollbar bg-gray-50 relative">
          {/* =================================================== */}
          {/* VISTA 1: CONTROL DE ACCESO (100% CONECTADO A BD) */}
          {/* =================================================== */}
          {activeView === 'accesos' && (
            <ControlAccesoView
              resumen={controlAcceso.resumen}
              capacidadPorcentaje={controlAcceso.capacidadPorcentaje}
              enSala={controlAcceso.enSala}
              enSalaByUsuarioId={controlAcceso.enSalaByUsuarioId}
              movimientosHoy={controlAcceso.movimientosHoy}
              loadingResumen={controlAcceso.loadingResumen}
              errorResumen={controlAcceso.errorResumen}
              onRecargarResumen={controlAcceso.cargarResumen}
              searchQuery={controlAcceso.searchQuery}
              setSearchQuery={controlAcceso.setSearchQuery}
              searchStatus={controlAcceso.searchStatus}
              searchMatches={controlAcceso.searchMatches}
              selectedSocio={controlAcceso.selectedSocio}
              monitorState={controlAcceso.monitorState}
              procesandoAcceso={controlAcceso.procesandoAcceso}
              procesandoSalidaId={controlAcceso.procesandoSalidaId}
              onSearchSubmit={controlAcceso.handleSearchSubmit}
              onSelectMatchSocio={controlAcceso.selectMatchSocio}
              onRegistrarIngreso={controlAcceso.handleRegistrarIngreso}
              onRegistrarSalida={controlAcceso.handleRegistrarSalida}
              onResetSearch={controlAcceso.resetSearch}
              onClearSearchInput={controlAcceso.clearSearchInput}
              onResetMonitor={controlAcceso.resetMonitor}
              onRenovarSocio={openCobrarMembresiaModal}
              onRegistrarNuevoSocioConPreFill={openNuevoSocioModalWithPreFill}
            />
          )}

          {/* =================================================== */}
          {/* VISTA 2: PUNTO DE VENTA (POS EXCLUSIVO DE PRODUCTOS) */}
          {/* =================================================== */}
          {activeView === 'pos' && (
            <PosProductosView
              productosDisponibles={productosDisponibles}
              filteredPosProducts={filteredPosProducts}
              cargandoCatalogo={cargandoPlanes}
              posSearchQuery={posSearchQuery}
              setPosSearchQuery={setPosSearchQuery}
              posCategory={posCategory}
              setPosCategory={setPosCategory}
              onRecargarCatalogo={cargarCatalogoRecepcion}
              cart={cart}
              onAddToCart={addToCart}
              onChangeItemQty={changeItemQty}
              onRemoveFromCart={removeFromCart}
              onClearCart={clearCart}
              staffFullName={staffFullName}
              selectedSocio={selectedSocio}
              onClearSelectedSocio={() => setSelectedSocio(null)}
              onOpenSelectSocioModal={openSelectSocioModal}
              paymentMethod={paymentMethod}
              setPaymentMethod={setPaymentMethod}
              ticketNumber={ticketNumber}
              cartSubtotal={cartSubtotal}
              cartIgv={cartIgv}
              cartTotal={cartTotal}
              procesandoCobro={procesandoCobroPos}
              onProcessPayment={processPayment}
              ventasRefreshSignal={ventasRefreshSignal}
              showToast={showToast}
            />
          )}

          {/* =================================================== */}
          {/* VISTA 3: GESTIÓN DE SOCIOS (CRM DE MOSTRADOR) */}
          {/* =================================================== */}
          {activeView === 'crm' && (
            <SociosCrmView
              sociosList={sociosList}
              filteredCrmSocios={filteredCrmSocios}
              cargandoSocios={cargandoSocios}
              errorSocios={errorSocios}
              crmSearchQuery={crmSearchQuery}
              setCrmSearchQuery={setCrmSearchQuery}
              crmStatusFilter={crmStatusFilter}
              setCrmStatusFilter={setCrmStatusFilter}
              onRecargarSocios={cargarDatosRecepcion}
              openNuevoSocioModal={openNuevoSocioModal}
              onOpenCobrarMembresia={openCobrarMembresiaModal}
              showToast={showToast}
            />
          )}

          {/* =================================================== */}
          {/* VISTA 4: AGENDA & CLASES GRUPALES */}
          {/* =================================================== */}
          {activeView === 'agenda' && (
            <div
              id="view-agenda"
              className="rec-view space-y-6 block animate-fade-in max-w-4xl mx-auto"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                    Horario y Asistencia a Clases
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500">
                    Consulta de aforo en tiempo real e inscripción de socios desde recepción.
                  </p>
                </div>
                <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-gray-200 text-xs sm:text-sm font-medium text-gray-700 shadow-sm">
                  <i className="ph ph-calendar text-panda-blue text-base"></i>
                  <span>{dateText}</span>
                </div>
              </div>

              <div className="space-y-4">
                {/* Clase 1: Pasada */}
                <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 opacity-70 hover:opacity-100 transition-opacity">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2.5 py-0.5 rounded-md">
                      07:00 AM - 08:00 AM
                    </span>
                    <span className="px-2.5 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
                      Finalizada
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-900 text-base sm:text-lg">
                    Entrenamiento Funcional
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 flex items-center gap-3">
                    <span>
                      <i className="ph ph-user mr-1 text-gray-400"></i> Coach Valeria Torres
                    </span>
                    <span>
                      <i className="ph ph-users mr-1 text-gray-400"></i> 12/15 Asistentes Marcados
                    </span>
                  </p>
                </div>

                {/* Clase 2: En Vivo / Próxima */}
                <div className="bg-white rounded-xl border-2 border-panda-blue p-4 sm:p-5 shadow-md shadow-panda-blue/10 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-panda-blue"></div>
                  <div className="flex justify-between items-center mb-2 pl-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-panda-blue bg-blue-50 px-2.5 py-0.5 rounded-md border border-blue-100">
                        18:00 PM - 19:00 PM
                      </span>
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>{' '}
                        En Curso
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-panda-blue">Sala Principal</span>
                  </div>
                  <div className="pl-2">
                    <h3 className="font-bold text-gray-900 text-lg sm:text-xl">
                      CrossFit WOD de Potencia
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-500 mt-1 mb-4 flex items-center gap-3">
                      <span>
                        <i className="ph ph-user mr-1 text-panda-blue font-bold"></i> Coach Luis
                        Gómez
                      </span>
                      <span>
                        <i className="ph ph-users mr-1 text-panda-blue font-bold"></i>{' '}
                        <strong>18/20 Inscritos</strong> (90% aforo)
                      </span>
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openInscribirClaseModal('CrossFit WOD', '18:00 PM')}
                        className="bg-panda-blue hover:bg-panda-blueHover text-white px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all shadow-md shadow-panda-blue/20"
                      >
                        Inscribir Socio (2 Cupos)
                      </button>
                    </div>
                  </div>
                </div>

                {/* Clase 3: Zumba Masterclass */}
                <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 shadow-sm">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-gray-700 bg-gray-100 px-2.5 py-0.5 rounded-md">
                      20:00 PM - 21:00 PM
                    </span>
                    <span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded-full text-xs font-semibold">
                      Últimos Cupos
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-900 text-base sm:text-lg">Zumba Masterclass</h3>
                  <p className="text-xs text-gray-500 mt-1 mb-3 flex items-center gap-3">
                    <span>
                      <i className="ph ph-map-pin mr-1 text-gray-400"></i> Salón de Baile A
                    </span>
                    <span>
                      <i className="ph ph-users mr-1 text-gray-400"></i> 23/25 Inscritos
                    </span>
                  </p>
                  <button
                    onClick={() => openInscribirClaseModal('Zumba Masterclass', '20:00 PM')}
                    className="bg-gray-900 hover:bg-black text-white px-4 py-2 rounded-lg text-xs font-semibold transition-all shadow-sm"
                  >
                    Inscribir Socio a Zumba
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ======================================================= */}
      {/* MODAL: ALTA DE NUEVO SOCIO */}
      {/* ======================================================= */}
      <NuevoSocioModal
        isOpen={nuevoSocioModalOpen}
        onClose={closeNuevoSocioModal}
        nuevoSocioForm={nuevoSocioForm}
        setNuevoSocioForm={setNuevoSocioForm}
        planesDisponibles={planesDisponibles}
        cargandoPlanes={cargandoPlanes}
        consultandoDni={consultandoDni}
        guardandoSocio={guardandoSocio}
        onConsultarDni={handleConsultarDniSocio}
        onSubmit={handleNuevoSocioSubmit}
      />

      {/* ======================================================= */}
      {/* MODAL: VINCULAR SOCIO OPCIONAL EN TICKET POS */}
      {/* ======================================================= */}
      <SeleccionarSocioModal
        isOpen={selectSocioModalOpen}
        onClose={() => setSelectSocioModalOpen(false)}
        sociosList={sociosList}
        selectedSocio={selectedSocio}
        onSelectSocio={handleSelectSocioPos}
      />

      {/* ======================================================= */}
      {/* MODAL: COBRO / RENOVACIÓN DE MEMBRESÍA */}
      {/* ======================================================= */}
      <CobrarMembresiaModal
        socio={socioParaCobrarMembresia}
        onClose={() => setSocioParaCobrarMembresia(null)}
        planesDisponibles={planesDisponibles}
        cargandoPlanes={cargandoPlanes}
        procesandoCobro={procesandoCobroMembresia}
        onConfirmarCobro={handleConfirmarCobroMembresia}
      />

      {/* ======================================================= */}
      {/* MODAL: CIERRE DE TURNO DE CAJA */}
      {/* ======================================================= */}
      {cierreCajaModalOpen && (
        <div
          id="modal-cierre-caja"
          className="fixed inset-0 z-50 animate-fade-in bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-gray-100">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center text-xl font-bold flex-shrink-0">
                  <i className="ph ph-wallet"></i>
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-base">Cierre de Turno de Caja</h3>
                  <p className="text-xs text-gray-500">Arqueo de mostrador • Turno Mañana</p>
                </div>
              </div>
              <button
                onClick={() => setCierreCajaModalOpen(false)}
                className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg"
              >
                <i className="ph ph-x text-xl"></i>
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-500">Fondo Inicial de Caja:</span>
                  <span className="font-bold text-gray-900">S/ 150.00</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Cobrado en Efectivo:</span>
                  <span className="font-bold text-green-600">+ S/ 285.00</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Cobrado con Tarjeta / Digital:</span>
                  <span className="font-bold text-blue-600">+ S/ 200.00</span>
                </div>
                <div className="pt-2 border-t border-gray-200 flex justify-between text-sm">
                  <span className="font-bold text-gray-900">Total en Efectivo a Entregar:</span>
                  <span className="font-black text-panda-blue">S/ 435.00</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Observaciones o Descuadres
                </label>
                <textarea
                  rows={2}
                  value={observacionesCaja}
                  onChange={(e) => setObservacionesCaja(e.target.value)}
                  placeholder="Sin novedades en el turno de caja..."
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-xs rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                ></textarea>
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCierreCajaModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-100"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => confirmarCierreCaja(false)}
                  className="bg-panda-blue hover:bg-panda-blueHover text-white px-4 py-2 rounded-lg text-xs font-semibold transition-all shadow-md shadow-panda-blue/20"
                >
                  Confirmar y Cerrar Turno
                </button>
                <button
                  type="button"
                  onClick={() => confirmarCierreCaja(true)}
                  className="bg-panda-red hover:bg-panda-redHover text-white px-4 py-2 rounded-lg text-xs font-semibold transition-all shadow-md flex items-center gap-1.5"
                >
                  <i className="ph ph-sign-out text-sm"></i>
                  <span>Cerrar Sesión</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================= */}
      {/* MODAL: INSCRIBIR SOCIO A CLASE GRUPAL */}
      {/* ======================================================= */}
      {inscribirClaseModal.open && (
        <div
          id="modal-inscribir-clase"
          className="fixed inset-0 z-50 animate-fade-in bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-gray-100">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-panda-blue flex items-center justify-center text-xl font-bold flex-shrink-0">
                  <i className="ph ph-calendar-plus"></i>
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-base">
                    Inscribir a: {inscribirClaseModal.claseNombre}
                  </h3>
                  <p className="text-xs text-gray-500">
                    Horario: {inscribirClaseModal.horario} • Recepción
                  </p>
                </div>
              </div>
              <button
                onClick={closeInscribirClaseModal}
                className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg"
              >
                <i className="ph ph-x text-xl"></i>
              </button>
            </div>

            <form onSubmit={handleInscribirClaseSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Seleccionar Socio *
                </label>
                <select
                  value={inscribirClaseModal.socioSeleccionado}
                  onChange={(e) =>
                    setInscribirClaseModal((prev) => ({
                      ...prev,
                      socioSeleccionado: e.target.value
                    }))
                  }
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                >
                  <option value="Carlos Mendoza">
                    Carlos Mendoza (Plan Pro Panda - Habilitado)
                  </option>
                  <option value="Ana Lucía Ríos">
                    Ana Lucía Ríos (Membresía Activa - Habilitada)
                  </option>
                  <option value="Valeria Torres">Valeria Torres (Plan Estudiante)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeInscribirClaseModal}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-panda-blue hover:bg-panda-blueHover text-white px-4 py-2 rounded-lg text-xs font-semibold transition-all shadow-md shadow-panda-blue/20"
                >
                  Confirmar Reserva
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================= */}
      {/* TOAST DE NOTIFICACIÓN FLOTANTE */}
      {/* ======================================================= */}
      <div
        id="toast-notification"
        className={`fixed bottom-6 right-6 z-50 flex items-center px-4 py-3 bg-gray-900 text-white rounded-xl shadow-2xl space-x-3 transition-all duration-300 transform border border-gray-800 ${
          toast.visible
            ? 'translate-y-0 opacity-100'
            : 'translate-y-20 opacity-0 pointer-events-none'
        }`}
      >
        <div className="p-1.5 rounded-lg bg-green-500/20 text-green-400 flex-shrink-0">
          <i className="ph ph-check-circle text-xl"></i>
        </div>
        <div>
          <p className="text-sm font-bold text-white">{toast.title}</p>
          <p className="text-xs text-gray-300">{toast.message}</p>
        </div>
      </div>
    </div>
  );
}

