import { useCallback, useEffect, useRef, useState } from 'react';
import api from '../services/api';
import { clearSession } from '../utils/auth';

const VIEW_TITLES = {
  accesos: 'Control de Accesos',
  pos: 'Punto de Venta (POS)',
  crm: 'Gestión de Socios',
  agenda: 'Agenda & Clases'
};

const INITIAL_SOCIOS = [
  {
    dni: '71234567',
    nombre: 'Carlos Mendoza',
    plan: 'Plan Pro Panda',
    precioPlan: 149.0,
    estado: 'Activo',
    vencimiento: '15 Nov 2026',
    telefono: '981 234 567',
    foto: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop',
    reserva: 'Turno Tarde • Musculación & Cardio (Confirmada)'
  },
  {
    dni: '74581290',
    nombre: 'Ana Lucía Ríos',
    plan: 'Membresía Activa',
    precioPlan: 99.0,
    estado: 'Activo',
    vencimiento: '30 Nov 2026',
    telefono: '987 654 321',
    foto: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&auto=format&fit=crop',
    reserva: 'Clase Spinning 17:30 hrs • Bicicleta #08'
  },
  {
    dni: '45678912',
    nombre: 'Laura Medina',
    plan: 'Membresía Activa',
    precioPlan: 99.0,
    estado: 'Vencido',
    vencimiento: 'Ayer (Vencida)',
    telefono: '999 888 777',
    foto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop',
    reserva: 'Sin reserva activa (Membresía Vencida)'
  },
  {
    dni: '72345678',
    nombre: 'Roberto Silva Ruiz',
    plan: 'Plan Pro Panda',
    precioPlan: 149.0,
    estado: 'Activo',
    vencimiento: '05 Dic 2026',
    telefono: '983 456 789',
    foto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop',
    reserva: 'CrossFit WOD 18:00 hrs • Box 1'
  },
  {
    dni: '73456789',
    nombre: 'Valeria Torres Paz',
    plan: 'Plan Estudiante',
    precioPlan: 70.0,
    estado: 'Activo',
    vencimiento: '10 Nov 2026',
    telefono: '965 432 198',
    foto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop',
    reserva: 'Acceso Sala General • Turno Tarde'
  },
  {
    dni: '78901234',
    nombre: 'Miguel Rojas Salazar',
    plan: 'Plan Pro Panda',
    precioPlan: 149.0,
    estado: 'Activo',
    vencimiento: '15 Nov 2026',
    telefono: '945 678 123',
    foto: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop',
    reserva: 'Pase Libre Diario • Rutina Hipertrofia Día 1'
  },
  {
    dni: '74567890',
    nombre: 'Diego Salazar Campos',
    plan: 'Plan Pro Panda',
    precioPlan: 149.0,
    estado: 'Activo',
    vencimiento: '22 Nov 2026',
    telefono: '951 890 234',
    foto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop',
    reserva: 'Entrenamiento Personalizado Coach Luis'
  }
];

const INITIAL_SCAN_HISTORY = [
  {
    id: 'scan-1',
    name: 'Carlos Mendoza',
    initials: 'CM',
    imgSrc: null,
    planText: 'Plan Pro',
    planColorClass: 'text-panda-blue font-semibold',
    timeText: 'Hace 2 min',
    success: true
  },
  {
    id: 'scan-2',
    name: 'Ana Lucía Ríos',
    initials: 'AL',
    imgSrc: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&auto=format&fit=crop',
    planText: 'Membresía Activa',
    planColorClass: 'text-purple-700 font-semibold',
    timeText: 'Hace 5 min',
    success: true
  },
  {
    id: 'scan-3',
    name: 'Laura Medina',
    initials: 'LM',
    imgSrc: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop',
    planText: 'Plan Vencido (Ayer)',
    planColorClass: 'text-panda-red font-semibold',
    timeText: 'Hace 12 min',
    success: false
  }
];

const POS_CATALOG = [
  {
    id: 'pos-1',
    title: 'Plan Pro Panda (1 Mes)',
    cartName: 'Plan Pro Panda (1 Mes)',
    searchName: 'Plan Pro Panda (1 Mes)',
    price: 149.0,
    category: 'membresia',
    icon: 'ph-ticket',
    iconBoxClass: 'bg-blue-50 text-panda-blue border-blue-100',
    badgeText: 'Plan Oficial',
    badgeClass: 'bg-blue-100 text-panda-blue'
  },
  {
    id: 'pos-2',
    title: 'Membresía Activa (1 Mes)',
    cartName: 'Membresía Activa (1 Mes)',
    searchName: 'Membresía Activa (1 Mes)',
    price: 99.0,
    category: 'membresia',
    icon: 'ph-ticket',
    iconBoxClass: 'bg-purple-50 text-purple-700 border-purple-100',
    badgeText: 'Plan Base',
    badgeClass: 'bg-purple-100 text-purple-700'
  },
  {
    id: 'pos-3',
    title: 'Proteína Whey 2kg',
    cartName: 'Proteína Whey 2kg (NutriCorp)',
    searchName: 'Proteína Whey 2kg',
    price: 180.0,
    category: 'suplemento',
    icon: 'ph-package',
    iconBoxClass: 'bg-amber-50 text-amber-700 border-amber-100',
    badgeText: 'Stock: 18',
    badgeClass: 'bg-green-100 text-green-700'
  },
  {
    id: 'pos-4',
    title: 'Creatina Monohidratada 300g',
    cartName: 'Creatina Monohidratada 300g',
    searchName: 'Creatina Monohidratada',
    price: 95.0,
    category: 'suplemento',
    icon: 'ph-lightning',
    iconBoxClass: 'bg-amber-50 text-amber-700 border-amber-100',
    badgeText: 'Stock: 4 (Bajo)',
    badgeClass: 'bg-orange-100 text-orange-700'
  },
  {
    id: 'pos-5',
    title: 'Bebida Isotónica 500ml',
    cartName: 'Bebida Isotónica 500ml',
    searchName: 'Bebida Isotónica',
    price: 5.0,
    category: 'bebida',
    icon: 'ph-drop',
    iconBoxClass: 'bg-blue-50 text-panda-blue border-blue-100',
    badgeText: 'Stock: 45',
    badgeClass: 'bg-green-100 text-green-700'
  },
  {
    id: 'pos-6',
    title: 'Barra Proteína Choco',
    cartName: 'Barra Proteína Choco',
    searchName: 'Barra Proteína Choco',
    price: 8.5,
    category: 'bebida',
    icon: 'ph-cookie',
    iconBoxClass: 'bg-orange-50 text-orange-600 border-orange-100',
    badgeText: 'Stock: 30',
    badgeClass: 'bg-green-100 text-green-700'
  }
];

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

  // KPIs y Monitor de Accesos
  const [dailyScansCount, setDailyScansCount] = useState(142);
  const [aforoActual, setAforoActual] = useState(42);
  const [maxCapacidad, setMaxCapacidad] = useState(80);
  const [ventasTurno, setVentasTurno] = useState(485.0);
  const [scanHistory, setScanHistory] = useState(INITIAL_SCAN_HISTORY);

  // Estado del visor de torniquete en vivo
  const [monitorState, setMonitorState] = useState({
    mode: 'waiting', // 'waiting' | 'active'
    type: 'success', // 'success' | 'error'
    imgSrc: '',
    name: '',
    plan: '',
    alertText: '',
    showRenewBtn: false
  });
  const monitorTimerRef = useRef(null);

  // Estado de Búsqueda Manual por DNI / Nombre
  const [sociosList, setSociosList] = useState(INITIAL_SOCIOS);
  const [dniSearchQuery, setDniSearchQuery] = useState('');
  const [dniSearchStatus, setDniSearchStatus] = useState('empty'); // 'empty' | 'found' | 'notfound'
  const [currentFoundSocio, setCurrentFoundSocio] = useState(null);
  const [accesoConcedidoFeedback, setAccesoConcedidoFeedback] = useState(false);

  // Estado del Punto de Venta (POS)
  const [posSearchQuery, setPosSearchQuery] = useState('');
  const [posCategory, setPosCategory] = useState('todos');
  const [cart, setCart] = useState([]);
  const [selectedClient, setSelectedClient] = useState('Cliente General / Mostrador');
  const [paymentMethod, setPaymentMethod] = useState('efectivo');
  const [ticketNumber, setTicketNumber] = useState('Ticket #REC-1042');

  // Estado de CRM Socios
  const [crmSearchQuery, setCrmSearchQuery] = useState('');
  const [crmStatusFilter, setCrmStatusFilter] = useState('todos');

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
    plan: 'Plan Pro Panda'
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

  // Cargar socios y resumen desde la BD pandafitnessv2
  const cargarDatosRecepcion = useCallback(async () => {
    try {
      const [sociosRes, resumenRes] = await Promise.allSettled([
        api.get('/recepcion/socios'),
        api.get('/recepcion/resumen')
      ]);

      if (
        sociosRes.status === 'fulfilled' &&
        Array.isArray(sociosRes.value.data?.socios) &&
        sociosRes.value.data.socios.length > 0
      ) {
        const dbSocios = sociosRes.value.data.socios;
        setSociosList((prev) => {
          const existingDnis = new Set(dbSocios.map((s) => s.dni));
          const merged = [...dbSocios, ...prev.filter((p) => !existingDnis.has(p.dni))];
          return merged;
        });
      }

      if (resumenRes.status === 'fulfilled' && resumenRes.value.data?.resumen) {
        const r = resumenRes.value.data.resumen;
        if (r.maxCapacidad) setMaxCapacidad(r.maxCapacidad);
        if (r.ingresosHoy > 0) setDailyScansCount(142 + r.ingresosHoy);
        if (r.ventaMostradorTurno > 0) setVentasTurno(485.0 + Number(r.ventaMostradorTurno));
      }
    } catch {
      // Mantiene datos iniciales del prototipo si hay error de red
    }
  }, []);

  useEffect(() => {
    cargarDatosRecepcion();
  }, [cargarDatosRecepcion]);

  const switchView = (viewId) => {
    setActiveView(viewId);
    setSidebarOpen(false);
  };

  // --- Lógica de Torniquete y Monitor de Accesos ---
  const resetMonitorToWaiting = useCallback(() => {
    if (monitorTimerRef.current) clearTimeout(monitorTimerRef.current);
    setMonitorState((prev) => ({ ...prev, mode: 'waiting' }));
  }, []);

  const addHistoryItem = useCallback((name, imgSrc, success, planText) => {
    const newItem = {
      id: `scan-${Date.now()}-${Math.random()}`,
      name,
      initials: getInitials(name),
      imgSrc,
      planText,
      planColorClass: success ? 'text-gray-500' : 'text-panda-red font-semibold',
      timeText: 'Ahora mismo',
      success
    };
    setScanHistory((prev) => [newItem, ...prev]);
  }, []);

  const simulateScan = (type) => {
    if (monitorTimerRef.current) clearTimeout(monitorTimerRef.current);

    if (type === 'success') {
      const imgSrc =
        'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&auto=format&fit=crop';
      setMonitorState({
        mode: 'active',
        type: 'success',
        imgSrc,
        name: 'Miguel Rojas Salazar',
        plan: 'Plan Pro Panda • Vigente hasta 15 Nov 2026',
        alertText: 'ACCESO PERMITIDO - BIENVENIDO',
        showRenewBtn: false
      });

      setDailyScansCount((prev) => prev + 1);
      setAforoActual((prev) => Math.min(maxCapacidad, prev + 1));
      addHistoryItem('Miguel Rojas', imgSrc, true, 'Plan Pro');
      showToast('Pase Permitido', 'Torniquete 1 desbloqueado para Miguel Rojas.');

      api.post('/recepcion/asistencias', { dni: '78901234' }).catch(() => {});

      monitorTimerRef.current = setTimeout(() => {
        resetMonitorToWaiting();
      }, 6000);
    } else {
      const imgSrc =
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop';
      setMonitorState({
        mode: 'active',
        type: 'error',
        imgSrc,
        name: 'Laura Medina Prado',
        plan: 'Membresía Activa • Vencida Ayer',
        alertText: 'ACCESO DENEGADO - MEMBRESÍA VENCIDA',
        showRenewBtn: true
      });

      addHistoryItem('Laura Medina', imgSrc, false, 'Plan Vencido');
      showToast('Acceso Denegado', 'Socio con membresía vencida. Derivado a mostrador.');
    }
  };

  // --- Lógica de Búsqueda Manual por DNI / Nombre ---
  const resetDniSearchToEmpty = () => {
    setCurrentFoundSocio(null);
    setDniSearchStatus('empty');
  };

  const clearDniSearchInput = () => {
    setDniSearchQuery('');
    resetDniSearchToEmpty();
  };

  const handleDniSearchSubmit = () => {
    const q = dniSearchQuery.toLowerCase().trim();
    if (!q) {
      showToast('Consulta de Acceso', 'Por favor ingresa un número de DNI o nombre del socio.');
      return;
    }

    const match = sociosList.find(
      (s) =>
        s.dni.toLowerCase() === q ||
        s.dni.toLowerCase().includes(q) ||
        s.nombre.toLowerCase().includes(q)
    );

    if (match) {
      setCurrentFoundSocio(match);
      setDniSearchStatus('found');
      showToast(
        'Socio Identificado',
        `${match.nombre} (${match.estado === 'Activo' ? 'Activo' : 'Vencido'}).`
      );
    } else {
      setCurrentFoundSocio(null);
      setDniSearchStatus('notfound');
      showToast('No Encontrado', `No se hallaron registros para "${dniSearchQuery.trim()}".`);
    }
  };

  const autorizarAccesoPorDni = () => {
    if (!currentFoundSocio) return;
    if (monitorTimerRef.current) clearTimeout(monitorTimerRef.current);

    setMonitorState({
      mode: 'active',
      type: 'success',
      imgSrc: currentFoundSocio.foto,
      name: currentFoundSocio.nombre,
      plan: `${currentFoundSocio.plan} • DNI ${currentFoundSocio.dni} (Ingreso Manual)`,
      alertText: `ACCESO PERMITIDO - DNI: ${currentFoundSocio.dni}`,
      showRenewBtn: false
    });

    setDailyScansCount((prev) => prev + 1);
    setAforoActual((prev) => Math.min(maxCapacidad, prev + 1));
    addHistoryItem(
      currentFoundSocio.nombre,
      currentFoundSocio.foto,
      true,
      `${currentFoundSocio.plan} • DNI ${currentFoundSocio.dni}`
    );

    api
      .post('/recepcion/asistencias', {
        dni: currentFoundSocio.dni,
        usuario_id: currentFoundSocio.id
      })
      .catch(() => {});

    setAccesoConcedidoFeedback(true);
    setTimeout(() => {
      setAccesoConcedidoFeedback(false);
    }, 2500);

    showToast(
      'Torniquete Habilitado',
      `Acceso registrado por DNI para ${currentFoundSocio.nombre}.`
    );

    monitorTimerRef.current = setTimeout(() => {
      resetMonitorToWaiting();
    }, 6000);
  };

  // --- Lógica del Punto de Venta (POS) ---
  const addToCart = useCallback(
    (name, price, category) => {
      setCart((prev) => {
        const existingIndex = prev.findIndex((item) => item.name === name);
        if (existingIndex > -1) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + 1
          };
          return updated;
        }
        return [...prev, { name, price, quantity: 1, category }];
      });
      showToast('Producto Añadido', `"${name}" agregado al ticket.`);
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

  const goToPosToRenew = () => {
    switchView('pos');
    setSelectedClient('Laura Medina');
    addToCart('Membresía Activa (1 Mes)', 99.0, 'membresia');
    showToast('Socio en Mostrador', 'Se preparó la renovación para Laura Medina en el POS.');
  };

  const renovarSocioDesdeDni = () => {
    if (!currentFoundSocio) return;
    switchView('pos');
    setSelectedClient(currentFoundSocio.nombre);
    addToCart('Membresía Activa (1 Mes)', 99.0, 'membresia');
    showToast(
      'Socio en Mostrador',
      `Se preparó la renovación para ${currentFoundSocio.nombre} en el POS.`
    );
  };

  const openCobroSocioPOS = (socioNombre, planNombre, precio) => {
    switchView('pos');
    setSelectedClient(socioNombre);
    addToCart(planNombre, precio, 'membresia');
    showToast('Cobro Preparado', `Cargando cobro de "${planNombre}" para ${socioNombre}.`);
  };

  const openSelectSocioModal = () => {
    const nuevoNombre = window.prompt(
      'Ingresa el nombre o DNI del socio para este ticket:',
      'Carlos Mendoza'
    );
    if (nuevoNombre && nuevoNombre.trim()) {
      setSelectedClient(nuevoNombre.trim());
      showToast('Socio Asignado', `Venta vinculada a: ${nuevoNombre.trim()}`);
    }
  };

  const simulateBarcodeScan = () => {
    showToast('Lector de Barras', 'Escaneado: SKU-SUP-WH-001 (Proteína Whey)');
    addToCart('Proteína Whey 2kg (NutriCorp)', 180.0, 'suplemento');
  };

  const processPayment = async () => {
    if (cart.length === 0) {
      showToast('Ticket Vacío', 'Agrega al menos un producto o plan antes de cobrar.');
      return;
    }

    const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const ticketId = Math.floor(1000 + Math.random() * 9000);

    try {
      await api.post('/recepcion/pos/cobrar', {
        clienteNombre: selectedClient,
        metodoPago: paymentMethod,
        items: cart
      });
    } catch {
      // Continúa experiencia fluida de mostrador
    }

    setVentasTurno((prev) => prev + total);
    showToast(
      '¡Cobro Exitoso!',
      `Ticket #${ticketId} por S/ ${total.toFixed(2)} pagado con ${paymentMethod}. Recibo impreso.`
    );

    setCart([]);
    setSelectedClient('Cliente General / Mostrador');
    setTicketNumber(`Ticket #REC-${ticketId + 1}`);
  };

  // --- Lógica de Nuevo Socio + API Decolecta RENIEC ---
  const openNuevoSocioModal = () => {
    setNuevoSocioForm({
      dni: '',
      nombre: '',
      apellido: '',
      telefono: '',
      email: '',
      plan: 'Plan Pro Panda'
    });
    setNuevoSocioModalOpen(true);
  };

  const openNuevoSocioModalWithPreFill = () => {
    const val = dniSearchQuery.trim();
    setNuevoSocioForm({
      dni: /^\d+$/.test(val) ? val : '',
      nombre: !/^\d+$/.test(val) && val.length > 0 ? val : '',
      apellido: '',
      telefono: '',
      email: '',
      plan: 'Plan Pro Panda'
    });
    setNuevoSocioModalOpen(true);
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
      const res = await api.get(`/recepcion/dni/${dniLimpio}`);
      if (res.data?.ok) {
        setNuevoSocioForm((prev) => ({
          ...prev,
          nombre: res.data.nombres || prev.nombre,
          apellido: res.data.apellidos || prev.apellido
        }));
        showToast(
          'DNI Encontrado (RENIEC)',
          `Datos cargados: ${res.data.nombres} ${res.data.apellidos}`
        );
      }
    } catch (error) {
      const msg =
        error.response?.data?.mensaje ||
        'No se pudo consultar el DNI en Decolecta. Verifica el token en el backend.';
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
    const plan = nuevoSocioForm.plan || 'Plan Pro Panda';
    const precio = plan === 'Plan Pro Panda' ? 149.0 : 99.0;

    if (!dni || !nombre) {
      showToast('Campos Requeridos', 'Completa el DNI y nombres del socio.');
      return;
    }

    const nombreCompleto = `${nombre} ${apellido}`.trim();

    try {
      setGuardandoSocio(true);
      const res = await api.post('/recepcion/socios', {
        dni,
        nombre,
        apellido,
        telefono,
        email,
        plan
      });

      const socioCreado = res.data?.socio || {
        dni,
        nombre: nombreCompleto,
        plan,
        precioPlan: precio,
        estado: 'Activo',
        vencimiento: '30 Días (Nuevo)',
        telefono: telefono || 'Sin registrar',
        foto: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop',
        reserva: 'Acceso General • Alta Reciente en Mostrador'
      };

      setSociosList((prev) => [socioCreado, ...prev.filter((s) => s.dni !== dni)]);
      closeNuevoSocioModal();
      showToast('¡Socio Registrado!', `"${nombreCompleto}" fue dado de alta con ${plan}.`);

      setTimeout(() => {
        openCobroSocioPOS(nombreCompleto, `${plan} (1 Mes)`, precio);
      }, 600);
    } catch (error) {
      // Si el backend retorna error (ej. duplicado), informar o agregar localmente si es modo demo
      const msg = error.response?.data?.mensaje;
      if (error.response?.status === 409) {
        showToast('Socio ya existe', msg);
      } else {
        const nuevoLocal = {
          dni,
          nombre: nombreCompleto,
          plan,
          precioPlan: precio,
          estado: 'Activo',
          vencimiento: '30 Días (Nuevo)',
          telefono: telefono || 'Sin registrar',
          foto: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop',
          reserva: 'Acceso General • Alta Reciente en Mostrador'
        };
        setSociosList((prev) => [nuevoLocal, ...prev]);
        closeNuevoSocioModal();
        showToast('¡Socio Registrado!', `"${nombreCompleto}" fue dado de alta con ${plan}.`);
        setTimeout(() => {
          openCobroSocioPOS(nombreCompleto, `${plan} (1 Mes)`, precio);
        }, 600);
      }
    } finally {
      setGuardandoSocio(false);
    }
  };

  // --- Cierre de Turno de Caja y Logout ---
  const confirmarCierreCaja = async (cerrarSesionAlFinal = false) => {
    try {
      await api.post('/recepcion/caja/cerrar', {
        montoFinalCalculado: 435.0,
        montoFinalReal: 435.0,
        observaciones: observacionesCaja
      });
    } catch {
      // Continúa cierre local
    }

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

  // Cálculos derivados para POS y CRM
  const filteredPosProducts = POS_CATALOG.filter((item) => {
    const matchCat = posCategory === 'todos' || item.category === posCategory;
    const q = posSearchQuery.toLowerCase().trim();
    const matchQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.searchName.toLowerCase().includes(q) ||
      item.cartName.toLowerCase().includes(q);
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
      socio.nombre.toLowerCase().includes(q) ||
      socio.dni.toLowerCase().includes(q) ||
      socio.plan.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  const staffFullName =
    user?.nombre && user?.apellido
      ? `${user.nombre} ${user.apellido}`
      : user?.nombre || 'Roberto Carlos';
  const staffInitials = getInitials(staffFullName);
  const capacidadPorcentaje = Math.round((aforoActual / (maxCapacidad || 80)) * 100);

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
          {/* VISTA 1: MONITOR DE ACCESOS (TORNIQUETE EN TIEMPO REAL) */}
          {/* =================================================== */}
          {activeView === 'accesos' && (
            <div id="view-accesos" className="rec-view space-y-6 block animate-fade-in">
              {/* KPIs de Recepción */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs sm:text-sm font-medium text-gray-500">Ingresos Hoy</p>
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                        {dailyScansCount}
                      </h3>
                    </div>
                    <div className="p-2 bg-green-50 rounded-lg text-green-600">
                      <i className="ph ph-user-check text-xl sm:text-2xl"></i>
                    </div>
                  </div>
                  <p className="text-xs text-green-600 mt-2 font-medium flex items-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5 animate-pulse"></span>
                    Acceso normal
                  </p>
                </div>

                <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs sm:text-sm font-medium text-gray-500">
                        Aforo Actual en Sala
                      </p>
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                        {aforoActual} / {maxCapacidad}
                      </h3>
                    </div>
                    <div className="p-2 bg-blue-50 rounded-lg text-panda-blue">
                      <i className="ph ph-users text-xl sm:text-2xl"></i>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2 font-medium">
                    Capacidad al {capacidadPorcentaje}%
                  </p>
                </div>

                <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs sm:text-sm font-medium text-gray-500">
                        Rechazos / Vencidos
                      </p>
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">4</h3>
                    </div>
                    <div className="p-2 bg-red-50 rounded-lg text-panda-red">
                      <i className="ph ph-warning-circle text-xl sm:text-2xl"></i>
                    </div>
                  </div>
                  <p className="text-xs text-panda-red mt-2 font-medium">Derivados a mostrador</p>
                </div>

                <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs sm:text-sm font-medium text-gray-500">
                        Venta Mostrador Turno
                      </p>
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                        S/ {ventasTurno.toFixed(2)}
                      </h3>
                    </div>
                    <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
                      <i className="ph ph-cash-register text-xl sm:text-2xl"></i>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2 font-medium">Cobrado en caja activa</p>
                </div>
              </div>

              {/* MÓDULO DE ACCESO MANUAL: BÚSQUEDA POR DNI O NOMBRE */}
              <div className="bg-white dark:bg-[#18181B] rounded-2xl border border-gray-200 dark:border-[#27272A] shadow-sm p-4 sm:p-5 transition-all">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
                  {/* Columna Izquierda: Input y Botón Consultar */}
                  <div className="md:col-span-5 lg:col-span-4 flex flex-col justify-between space-y-3">
                    <div>
                      <label
                        htmlFor="input-dni-search"
                        className="block font-bold text-gray-900 dark:text-white text-sm sm:text-base mb-2"
                      >
                        Escanear DNI o nombre
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          id="input-dni-search"
                          placeholder="DNI o nombre completo"
                          autoComplete="off"
                          value={dniSearchQuery}
                          onChange={(e) => setDniSearchQuery(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleDniSearchSubmit();
                          }}
                          className="w-full bg-white dark:bg-[#141416] border border-gray-300 dark:border-[#333338] text-gray-900 dark:text-white text-sm rounded-xl pl-3.5 pr-8 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all shadow-sm"
                        />
                        {dniSearchQuery.trim().length > 0 && (
                          <button
                            onClick={clearDniSearchInput}
                            className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-0.5"
                          >
                            <i className="ph ph-x-circle text-lg"></i>
                          </button>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={handleDniSearchSubmit}
                      className="w-full bg-[#3F444E] hover:bg-[#2F333B] dark:bg-[#2D3139] dark:hover:bg-[#383D47] text-white py-2.5 sm:py-3 rounded-xl font-bold text-sm shadow-md active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                    >
                      <i className="ph ph-magnifying-glass font-bold text-base"></i>
                      <span>Consultar</span>
                    </button>
                  </div>

                  {/* Columna Derecha: Panel de resultado */}
                  <div
                    id="panel-reserva-display"
                    className={`md:col-span-7 lg:col-span-8 bg-gray-50/70 dark:bg-[#151518] rounded-xl border border-gray-200/80 dark:border-[#27272A] border-l-4 ${
                      dniSearchStatus === 'notfound' ||
                      (dniSearchStatus === 'found' && currentFoundSocio?.estado !== 'Activo')
                        ? 'border-l-panda-red'
                        : 'border-l-[#008060]'
                    } p-4 sm:p-5 flex flex-col justify-center min-h-[140px] transition-all relative`}
                  >
                    {/* Estado 1: Vacío */}
                    {dniSearchStatus === 'empty' && (
                      <div className="block space-y-1.5">
                        <h4 className="font-bold text-gray-900 dark:text-white text-sm sm:text-base">
                          No hay datos cargados.
                        </h4>
                        <div className="h-px bg-gray-200 dark:bg-[#27272A] w-full my-2"></div>
                        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                          Busca un socio por DNI o nombre.
                        </p>
                      </div>
                    )}

                    {/* Estado 2: Socio Encontrado */}
                    {dniSearchStatus === 'found' && currentFoundSocio && (
                      <div className="animate-fade-in w-full">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <img
                              src={currentFoundSocio.foto}
                              style={{
                                borderColor:
                                  currentFoundSocio.estado === 'Activo' ? '#22c55e' : '#ef4444'
                              }}
                              className="w-13 h-13 sm:w-14 sm:h-14 rounded-full object-cover border-2 flex-shrink-0 shadow-sm"
                              alt="Socio"
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="font-bold text-gray-900 dark:text-white text-sm sm:text-base truncate">
                                  {currentFoundSocio.nombre}
                                </h4>
                                {currentFoundSocio.estado === 'Activo' ? (
                                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-green-100 dark:bg-green-950/60 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800/40">
                                    Membresía Activa
                                  </span>
                                ) : (
                                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-red-100 dark:bg-red-950/60 text-panda-red dark:text-red-400 border border-red-200 dark:border-red-800/40">
                                    Membresía Vencida
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                                DNI: {currentFoundSocio.dni} • {currentFoundSocio.plan} • Vence:{' '}
                                {currentFoundSocio.vencimiento}
                              </p>
                              <div
                                className={`mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                                  currentFoundSocio.estado === 'Activo'
                                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40'
                                    : 'bg-red-50 dark:bg-red-950/40 text-panda-red dark:text-red-400 border border-red-200 dark:border-red-800/40'
                                }`}
                              >
                                <i className="ph ph-calendar-check text-sm"></i>
                                <span>
                                  {currentFoundSocio.estado === 'Activo'
                                    ? currentFoundSocio.reserva
                                    : 'Acceso Restringido • Membresía no regularizada'}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Acciones para el socio */}
                          <div className="flex flex-wrap items-center gap-2 flex-shrink-0 w-full sm:w-auto pt-2 sm:pt-0">
                            {currentFoundSocio.estado === 'Activo' ? (
                              <button
                                onClick={autorizarAccesoPorDni}
                                className={`flex-1 sm:flex-none ${
                                  accesoConcedidoFeedback
                                    ? 'bg-emerald-800'
                                    : 'bg-green-600 hover:bg-green-700'
                                } text-white px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md shadow-green-600/20 active:scale-95 transition-all flex items-center justify-center gap-2`}
                              >
                                {accesoConcedidoFeedback ? (
                                  <>
                                    <i className="ph ph-check-circle font-bold text-lg"></i>
                                    <span>¡Ingreso Concedido!</span>
                                  </>
                                ) : (
                                  <>
                                    <i className="ph ph-door-open font-bold text-base"></i>
                                    <span>Permitir Acceso</span>
                                  </>
                                )}
                              </button>
                            ) : (
                              <button
                                onClick={renovarSocioDesdeDni}
                                className="flex-1 sm:flex-none bg-panda-blue hover:bg-panda-blueHover text-white px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5"
                              >
                                <i className="ph ph-credit-card text-base"></i>
                                <span>Renovar POS</span>
                              </button>
                            )}
                            <button
                              onClick={resetDniSearchToEmpty}
                              className="p-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-[#27272A] dark:hover:bg-[#333338] text-gray-600 dark:text-gray-300 transition-colors"
                              title="Limpiar consulta y volver a inicio"
                            >
                              <i className="ph ph-arrow-counter-clockwise text-base"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Estado 3: No Encontrado */}
                    {dniSearchStatus === 'notfound' && (
                      <div className="animate-fade-in space-y-2.5">
                        <div className="flex items-center gap-2 text-panda-red">
                          <i className="ph ph-warning-circle text-xl flex-shrink-0"></i>
                          <h4 className="font-bold text-sm sm:text-base">
                            No se encontró ningún socio registrado
                          </h4>
                        </div>
                        <div className="h-px bg-gray-200 dark:bg-[#27272A] w-full"></div>
                        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                          El DNI o nombre ingresado no coincide con ningún registro activo o
                          vencido.
                        </p>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            onClick={openNuevoSocioModalWithPreFill}
                            className="bg-panda-blue hover:bg-panda-blueHover text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-sm flex items-center gap-1.5"
                          >
                            <i className="ph ph-user-plus text-sm"></i>
                            <span>Registrar como Nuevo Socio</span>
                          </button>
                          <button
                            onClick={resetDniSearchToEmpty}
                            className="bg-gray-100 hover:bg-gray-200 dark:bg-[#27272A] dark:hover:bg-[#333338] text-gray-700 dark:text-gray-300 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                          >
                            Limpiar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Contenedor Dividido: Historial Reciente + Visor de Torniquete */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Columna Izquierda: Historial Reciente de Escaneos */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
                  <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-gray-900 text-sm sm:text-base">
                        Últimos Escaneos
                      </h3>
                      <p className="text-xs text-gray-500">Registro en tiempo real del lector</p>
                    </div>
                    <span className="flex h-2.5 w-2.5 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                    </span>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-2.5 no-scrollbar max-h-[480px]">
                    {scanHistory.map((scan) => (
                      <div
                        key={scan.id}
                        className={`flex items-center p-3 rounded-xl border transition-colors animate-fade-in ${
                          scan.success
                            ? 'bg-gray-50 border-gray-100 hover:border-gray-200'
                            : 'bg-red-50/50 border-red-100 hover:border-red-200'
                        }`}
                      >
                        {scan.imgSrc ? (
                          <img
                            src={scan.imgSrc}
                            alt={scan.name}
                            className={`w-10 h-10 rounded-full object-cover flex-shrink-0 border ${
                              scan.success ? 'border-gray-200' : 'border-red-200'
                            }`}
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-blue-50 text-panda-blue flex items-center justify-center font-bold text-sm flex-shrink-0 border border-blue-100">
                            {scan.initials}
                          </div>
                        )}
                        <div className="ml-3 flex-1 min-w-0">
                          <p className="text-sm font-bold text-gray-900 truncate">{scan.name}</p>
                          <p className="text-xs text-gray-500 flex items-center gap-1.5 truncate">
                            <span className={scan.planColorClass}>{scan.planText}</span> •{' '}
                            {scan.timeText}
                          </p>
                        </div>
                        {scan.success ? (
                          <span className="p-1 rounded-lg bg-green-100 text-green-700 flex-shrink-0">
                            <i className="ph-bold ph-check text-base"></i>
                          </span>
                        ) : (
                          <span className="p-1 rounded-lg bg-red-100 text-panda-red flex-shrink-0">
                            <i className="ph-bold ph-x text-base"></i>
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Columna Derecha (2/3): Visor Principal de Torniquete */}
                <div className="lg:col-span-2 flex flex-col">
                  <div
                    id="live-monitor-card"
                    className={`flex-1 bg-white rounded-2xl border-2 border-gray-200 shadow-sm flex flex-col items-center justify-center p-6 sm:p-10 text-center transition-all duration-300 min-h-[440px] ${
                      monitorState.mode === 'active'
                        ? monitorState.type === 'success'
                          ? 'alert-green'
                          : 'alert-red'
                        : ''
                    }`}
                  >
                    {monitorState.mode === 'waiting' ? (
                      <div className="block space-y-4 max-w-md">
                        <div className="w-20 h-20 rounded-2xl bg-blue-50 text-panda-blue flex items-center justify-center mx-auto text-4xl shadow-sm border border-blue-100 animate-pulse">
                          <i className="ph ph-qr-code"></i>
                        </div>
                        <div>
                          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                            Esperando Escaneo de Socio...
                          </h2>
                          <p className="text-xs sm:text-sm text-gray-500 mt-1">
                            El socio debe acercar su carnet digital QR, código de barras o pulsera
                            RFID al torniquete de entrada.
                          </p>
                        </div>

                        <div className="pt-4 flex flex-wrap gap-2.5 justify-center">
                          <button
                            onClick={() => simulateScan('success')}
                            className="px-4 py-2 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 rounded-lg text-xs font-semibold transition-all flex items-center shadow-sm active:scale-95"
                          >
                            <i className="ph ph-check-circle mr-1.5 text-base"></i> Simular Acceso
                            Válido
                          </button>
                          <button
                            onClick={() => simulateScan('error')}
                            className="px-4 py-2 bg-red-50 hover:bg-red-100 text-panda-red border border-red-200 rounded-lg text-xs font-semibold transition-all flex items-center shadow-sm active:scale-95"
                          >
                            <i className="ph ph-warning-circle mr-1.5 text-base"></i> Simular
                            Membresía Vencida
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full max-w-lg space-y-4 animate-fade-in">
                        <div className="relative w-32 h-32 sm:w-36 sm:h-36 mx-auto">
                          <img
                            src={monitorState.imgSrc}
                            alt={monitorState.name}
                            style={{
                              borderColor:
                                monitorState.type === 'success' ? '#22c55e' : '#ef4444'
                            }}
                            className="w-full h-full rounded-full object-cover border-4 shadow-md"
                          />
                          <div
                            className={`absolute bottom-0 right-0 w-10 h-10 rounded-full border-2 border-white flex items-center justify-center text-white text-xl shadow-sm ${
                              monitorState.type === 'success' ? 'bg-green-500' : 'bg-panda-red'
                            }`}
                          >
                            <i
                              className={`ph-bold ${
                                monitorState.type === 'success' ? 'ph-check' : 'ph-x'
                              }`}
                            ></i>
                          </div>
                        </div>

                        <div>
                          <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
                            {monitorState.name}
                          </h2>
                          <p className="text-sm font-semibold text-gray-600 mt-0.5">
                            {monitorState.plan}
                          </p>
                        </div>

                        <div
                          className={`w-full py-3.5 px-4 rounded-xl font-bold text-base sm:text-lg uppercase tracking-wider shadow-sm ${
                            monitorState.type === 'success'
                              ? 'bg-green-100 text-green-700 border border-green-200'
                              : 'bg-red-100 text-panda-red border border-red-200'
                          }`}
                        >
                          {monitorState.alertText}
                        </div>

                        <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
                          {monitorState.showRenewBtn && (
                            <button
                              onClick={goToPosToRenew}
                              className="bg-gray-900 hover:bg-black text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5"
                            >
                              <i className="ph ph-credit-card text-lg"></i>
                              <span>Renovar en Mostrador (POS)</span>
                            </button>
                          )}
                          <button
                            onClick={resetMonitorToWaiting}
                            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-xl font-medium text-xs transition-colors"
                          >
                            Volver a Espera
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =================================================== */}
          {/* VISTA 2: PUNTO DE VENTA (POS / MOSTRADOR) */}
          {/* =================================================== */}
          {activeView === 'pos' && (
            <div id="view-pos" className="rec-view space-y-6 block animate-fade-in">
              <div className="flex flex-col lg:flex-row gap-6 items-start">
                {/* Catálogo de Productos y Membresías (2/3) */}
                <div className="w-full lg:w-2/3 space-y-4">
                  {/* Barra de Búsqueda y Código de Barras */}
                  <div className="bg-white p-3 sm:p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <i className="ph ph-magnifying-glass absolute left-3.5 top-3 text-gray-400 text-lg"></i>
                      <input
                        type="text"
                        value={posSearchQuery}
                        onChange={(e) => setPosSearchQuery(e.target.value)}
                        placeholder="Buscar producto por nombre, SKU o código de barras..."
                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl pl-10 pr-9 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                      />
                      {posSearchQuery.trim().length > 0 && (
                        <button
                          onClick={() => setPosSearchQuery('')}
                          className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                        >
                          <i className="ph ph-x-circle text-lg"></i>
                        </button>
                      )}
                    </div>
                    <button
                      onClick={simulateBarcodeScan}
                      className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 flex-shrink-0"
                    >
                      <i className="ph ph-barcode text-lg"></i>
                      <span>Pistola Lector</span>
                    </button>
                  </div>

                  {/* Filtros por Categoría de Mostrador */}
                  <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    {[
                      { id: 'todos', label: 'Todos' },
                      { id: 'membresia', label: 'Membresías' },
                      { id: 'suplemento', label: 'Suplementos' },
                      { id: 'bebida', label: 'Bebidas & Snacks' },
                      { id: 'accesorio', label: 'Accesorios' }
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setPosCategory(cat.id)}
                        className={`pos-cat-btn px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                          posCategory === cat.id
                            ? 'bg-panda-blue text-white shadow-sm'
                            : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  {/* Grilla de Productos/Planes */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                    {filteredPosProducts.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => addToCart(item.cartName, item.price, item.category)}
                        className="pos-card bg-white p-4 rounded-xl border border-gray-200 shadow-sm cursor-pointer hover:border-panda-blue hover:shadow-md transition-all group flex flex-col justify-between"
                      >
                        <div>
                          <div
                            className={`h-20 rounded-lg mb-3 flex items-center justify-center group-hover:scale-105 transition-transform border ${item.iconBoxClass}`}
                          >
                            <i className={`ph ${item.icon} text-3xl`}></i>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${item.badgeClass}`}
                          >
                            {item.badgeText}
                          </span>
                          <h4 className="font-bold text-gray-900 text-xs sm:text-sm leading-tight mt-1 group-hover:text-panda-blue transition-colors">
                            {item.title}
                          </h4>
                        </div>
                        <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between">
                          <span className="text-panda-blue font-black text-base sm:text-lg">
                            S/ {item.price.toFixed(2)}
                          </span>
                          <span className="w-7 h-7 rounded-lg bg-blue-50 text-panda-blue flex items-center justify-center text-sm font-bold group-hover:bg-panda-blue group-hover:text-white transition-colors">
                            +
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Carrito / Ticket de Venta (1/3) */}
                <div className="w-full lg:w-1/3 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
                  {/* Header del Ticket */}
                  <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-gray-900 text-sm sm:text-base">
                        Ticket de Venta
                      </h3>
                      <p className="text-xs text-gray-500">{ticketNumber}</p>
                    </div>
                    <button
                      onClick={clearCart}
                      className="text-xs font-semibold text-gray-400 hover:text-panda-red transition-colors flex items-center gap-1"
                      title="Vaciar Carrito"
                    >
                      <i className="ph ph-trash text-base"></i>
                      <span>Vaciar</span>
                    </button>
                  </div>

                  {/* Selector de Socio Vinculado */}
                  <div className="p-3 bg-blue-50/50 border-b border-gray-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <i className="ph ph-user text-panda-blue text-base"></i>
                      <span className="text-xs text-gray-700 font-medium truncate">
                        {selectedClient}
                      </span>
                    </div>
                    <button
                      onClick={openSelectSocioModal}
                      className="text-xs text-panda-blue font-bold hover:underline flex-shrink-0"
                    >
                      Cambiar
                    </button>
                  </div>

                  {/* Lista de Ítems en Carrito */}
                  <div className="p-4 space-y-3 overflow-y-auto no-scrollbar max-h-64 min-h-[140px]">
                    {cart.length === 0 ? (
                      <div className="text-center text-gray-400 py-8 text-xs italic">
                        <i className="ph ph-shopping-bag text-3xl mb-1 text-gray-300 block"></i>
                        El ticket está vacío. Haz clic en un producto o plan para agregar.
                      </div>
                    ) : (
                      cart.map((item, index) => {
                        const itemTotal = item.price * item.quantity;
                        return (
                          <div
                            key={`${item.name}-${index}`}
                            className="flex justify-between items-center py-2.5 border-b border-gray-100 animate-fade-in"
                          >
                            <div className="flex-1 min-w-0 pr-2">
                              <p className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                                {item.name}
                              </p>
                              <p className="text-[11px] text-gray-500">
                                S/ {item.price.toFixed(2)} c/u
                              </p>
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <div className="flex items-center border border-gray-200 rounded-lg bg-gray-50">
                                <button
                                  onClick={() => changeItemQty(index, -1)}
                                  className="w-6 h-6 flex items-center justify-center text-xs font-bold text-gray-600 hover:bg-gray-200 rounded-l-lg"
                                >
                                  -
                                </button>
                                <span className="w-6 text-center text-xs font-bold text-gray-900">
                                  {item.quantity}
                                </span>
                                <button
                                  onClick={() => changeItemQty(index, 1)}
                                  className="w-6 h-6 flex items-center justify-center text-xs font-bold text-gray-600 hover:bg-gray-200 rounded-r-lg"
                                >
                                  +
                                </button>
                              </div>
                              <p className="font-bold text-xs sm:text-sm text-gray-900 w-16 text-right">
                                S/ {itemTotal.toFixed(2)}
                              </p>
                              <button
                                onClick={() => removeFromCart(index)}
                                className="text-gray-400 hover:text-panda-red transition-colors ml-1"
                                title="Eliminar ítem"
                              >
                                <i className="ph ph-trash text-base"></i>
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Resumen y Cobro */}
                  <div className="p-4 border-t border-gray-100 bg-gray-50 space-y-3">
                    <div className="space-y-1.5 text-xs text-gray-600">
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span className="font-semibold text-gray-900">
                          S/ {cartSubtotal.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>I.G.V. (18% Incluido)</span>
                        <span className="font-semibold text-gray-900">S/ {cartIgv.toFixed(2)}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-gray-200 flex justify-between items-baseline">
                      <span className="text-sm font-bold text-gray-900">Total a Cobrar</span>
                      <span className="text-2xl font-black text-panda-blue">
                        S/ {cartTotal.toFixed(2)}
                      </span>
                    </div>

                    {/* Métodos de Pago */}
                    <div>
                      <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                        Método de Pago
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'efectivo', label: 'Efectivo', icon: 'ph-money' },
                          { id: 'tarjeta', label: 'Tarjeta POS', icon: 'ph-credit-card' },
                          { id: 'digital', label: 'Yape / Plin', icon: 'ph-device-mobile' }
                        ].map((m) => (
                          <button
                            key={m.id}
                            onClick={() => setPaymentMethod(m.id)}
                            className={`pay-method-btn py-2 rounded-xl text-xs flex flex-col items-center justify-center gap-1 transition-all ${
                              paymentMethod === m.id
                                ? 'active border-2 border-panda-blue bg-blue-50 text-panda-blue font-bold'
                                : 'border border-gray-200 text-gray-600 font-semibold hover:bg-gray-100'
                            }`}
                          >
                            <i className={`ph ${m.icon} text-lg`}></i> {m.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Botón Principal Cobrar */}
                    <button
                      onClick={processPayment}
                      className="w-full bg-panda-blue hover:bg-panda-blueHover text-white py-3 rounded-xl font-bold text-sm shadow-md shadow-panda-blue/20 active:scale-[0.98] transition-all flex justify-center items-center gap-2"
                    >
                      <i className="ph ph-check-bold text-base"></i>
                      <span>Confirmar Cobro e Imprimir</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =================================================== */}
          {/* VISTA 3: GESTIÓN DE SOCIOS (CRM DE MOSTRADOR) */}
          {/* =================================================== */}
          {activeView === 'crm' && (
            <div id="view-crm" className="rec-view space-y-6 block animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 sm:hidden">Socios Registrados</h2>
                  <p className="text-xs sm:text-sm text-gray-500">
                    Gestión de membresías, estado de pagos y datos de contacto de socios.
                  </p>
                </div>
                <button
                  onClick={openNuevoSocioModal}
                  className="w-full sm:w-auto bg-panda-blue hover:bg-panda-blueHover text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center shadow-md shadow-panda-blue/20"
                >
                  <i className="ph ph-user-plus font-bold mr-2"></i> Nuevo Socio
                </button>
              </div>

              {/* Buscador y Filtros */}
              <div className="bg-white p-3 sm:p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <i className="ph ph-magnifying-glass absolute left-3.5 top-3 text-gray-400 text-lg"></i>
                  <input
                    type="text"
                    value={crmSearchQuery}
                    onChange={(e) => setCrmSearchQuery(e.target.value)}
                    placeholder="Buscar por DNI, nombres o plan..."
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg pl-10 pr-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                  />
                </div>
                <div className="flex gap-2 overflow-x-auto no-scrollbar">
                  {[
                    { id: 'todos', label: 'Todos' },
                    { id: 'Activo', label: 'Activos' },
                    { id: 'Vencido', label: 'Vencidos' }
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setCrmStatusFilter(f.id)}
                      className={`crm-status-filter px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                        crmStatusFilter === f.id
                          ? 'bg-panda-blue text-white shadow-sm'
                          : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tabla de Socios */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left border-collapse min-w-[650px]">
                    <thead>
                      <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                        <th className="p-4 font-semibold">Socio / DNI</th>
                        <th className="p-4 font-semibold">Plan Actual</th>
                        <th className="p-4 font-semibold">Fecha Vencimiento</th>
                        <th className="p-4 font-semibold">Estado</th>
                        <th className="p-4 font-semibold text-right">Acciones de Mostrador</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm divide-y divide-gray-100">
                      {filteredCrmSocios.map((socio) => {
                        const isVencido = socio.estado === 'Vencido';
                        const isPro = socio.plan.toLowerCase().includes('pro');
                        const precioPlan = socio.precioPlan || (isPro ? 149.0 : 99.0);
                        return (
                          <tr
                            key={socio.dni}
                            className={`hover:bg-gray-50 transition-colors crm-row ${
                              isVencido ? 'bg-red-50/40' : ''
                            }`}
                          >
                            <td className="p-4">
                              <div className="flex items-center">
                                {socio.dni === '74581290' || socio.dni === '45678912' ? (
                                  <img
                                    src={socio.foto}
                                    alt={socio.nombre}
                                    className={`w-10 h-10 rounded-full object-cover flex-shrink-0 border ${
                                      isVencido ? 'border-red-200' : 'border-gray-200'
                                    }`}
                                  />
                                ) : (
                                  <div className="w-10 h-10 rounded-full bg-blue-50 text-panda-blue flex items-center justify-center font-bold text-sm border border-blue-100 flex-shrink-0">
                                    {getInitials(socio.nombre)}
                                  </div>
                                )}
                                <div className="ml-3">
                                  <p className="font-bold text-gray-900">{socio.nombre}</p>
                                  <p className="text-xs text-gray-500">
                                    DNI: {socio.dni} • {socio.telefono}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="p-4 font-medium text-gray-900">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                  isPro
                                    ? 'bg-blue-100 text-panda-blue'
                                    : 'bg-purple-100 text-purple-700'
                                }`}
                              >
                                {socio.plan}
                              </span>
                            </td>
                            <td
                              className={`p-4 ${
                                isVencido ? 'text-panda-red font-bold' : 'text-gray-600'
                              }`}
                            >
                              {socio.vencimiento}
                            </td>
                            <td className="p-4">
                              {isVencido ? (
                                <span className="px-2.5 py-1 bg-red-100 text-panda-red rounded-full text-xs font-bold">
                                  Vencido
                                </span>
                              ) : (
                                <span className="px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                                  Activo
                                </span>
                              )}
                            </td>
                            <td className="p-4 text-right space-x-1">
                              {isVencido ? (
                                <button
                                  onClick={() =>
                                    openCobroSocioPOS(
                                      socio.nombre,
                                      `${socio.plan} (1 Mes)`,
                                      precioPlan
                                    )
                                  }
                                  className="bg-panda-blue hover:bg-panda-blueHover text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm"
                                  title="Renovar ahora en POS"
                                >
                                  Renovar Plan
                                </button>
                              ) : (
                                <>
                                  <button
                                    onClick={() =>
                                      openCobroSocioPOS(
                                        socio.nombre,
                                        `${socio.plan} (1 Mes)`,
                                        precioPlan
                                      )
                                    }
                                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                                    title="Cobro en POS"
                                  >
                                    Cobrar POS
                                  </button>
                                  <button
                                    onClick={() =>
                                      showToast(
                                        'Socio Congelado',
                                        `Se aplicó congelamiento temporal a ${socio.nombre}.`
                                      )
                                    }
                                    className="p-1.5 text-gray-400 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-colors"
                                    title="Congelar días"
                                  >
                                    <i className="ph ph-snowflake text-lg"></i>
                                  </button>
                                </>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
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
      {nuevoSocioModalOpen && (
        <div
          id="modal-nuevo-socio"
          className="fixed inset-0 z-50 animate-fade-in bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] border border-gray-100">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center text-xl font-bold flex-shrink-0">
                  <i className="ph ph-user-plus"></i>
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-base sm:text-lg">Nuevo Socio</h3>
                  <p className="text-xs text-gray-500">
                    Registra los datos personales y asigna su membresía
                  </p>
                </div>
              </div>
              <button
                onClick={closeNuevoSocioModal}
                className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg"
              >
                <i className="ph ph-x text-xl"></i>
              </button>
            </div>

            <div className="p-6 overflow-y-auto no-scrollbar">
              <form className="space-y-5" onSubmit={handleNuevoSocioSubmit}>
                {/* Fila superior: Foto + DNI, Nombres y Apellidos */}
                <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start">
                  <div className="w-full sm:w-1/3 flex flex-col items-center gap-2">
                    <div
                      className="w-28 h-28 rounded-full bg-gray-50 border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 relative overflow-hidden group hover:border-panda-blue transition-colors cursor-pointer"
                      onClick={() =>
                        showToast('Cámara Web', 'Simulando captura de foto de socio...')
                      }
                    >
                      <i className="ph ph-camera text-3xl mb-1 text-gray-400 group-hover:text-panda-blue"></i>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 group-hover:text-panda-blue">
                        Tomar Foto
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-400 text-center">
                      Foto para verificación en torniquete
                    </p>
                  </div>

                  {/* DNI, Nombres y Apellidos al lado de la foto */}
                  <div className="w-full sm:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        DNI / Documento *
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          type="text"
                          required
                          maxLength={8}
                          placeholder="8 dígitos"
                          value={nuevoSocioForm.dni}
                          onChange={(e) =>
                            setNuevoSocioForm((prev) => ({
                              ...prev,
                              dni: e.target.value.replace(/\D/g, '')
                            }))
                          }
                          className="flex-1 bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                        />
                        <button
                          type="button"
                          disabled={consultandoDni}
                          onClick={handleConsultarDniSocio}
                          className="h-11 whitespace-nowrap bg-panda-blue hover:bg-panda-blueHover disabled:opacity-60 text-white px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all shadow-md shadow-panda-blue/20"
                        >
                          {consultandoDni ? 'Consultando...' : 'Consultar DNI'}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Nombres*
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ej: Diego"
                        value={nuevoSocioForm.nombre}
                        onChange={(e) =>
                          setNuevoSocioForm((prev) => ({ ...prev, nombre: e.target.value }))
                        }
                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Apellidos*
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ej: Salazar Rivera"
                        value={nuevoSocioForm.apellido}
                        onChange={(e) =>
                          setNuevoSocioForm((prev) => ({ ...prev, apellido: e.target.value }))
                        }
                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* Fila completa: Teléfono y Correo Electrónico */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Teléfono *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="987 654 321"
                      value={nuevoSocioForm.telefono}
                      onChange={(e) =>
                        setNuevoSocioForm((prev) => ({ ...prev, telefono: e.target.value }))
                      }
                      className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Correo Electrónico
                    </label>
                    <input
                      type="email"
                      placeholder="diego.salazar@correo.com"
                      value={nuevoSocioForm.email}
                      onChange={(e) =>
                        setNuevoSocioForm((prev) => ({ ...prev, email: e.target.value }))
                      }
                      className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Selección de Plan Inicial */}
                <div className="border-t border-gray-100 pt-4">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2.5">
                    Plan o Membresía Inicial
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label
                      className={`p-3 rounded-xl flex items-center cursor-pointer transition-all ${
                        nuevoSocioForm.plan === 'Plan Pro Panda'
                          ? 'border-2 border-panda-blue bg-blue-50/50'
                          : 'border border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="plan-inicial"
                        value="Plan Pro Panda"
                        checked={nuevoSocioForm.plan === 'Plan Pro Panda'}
                        onChange={(e) =>
                          setNuevoSocioForm((prev) => ({ ...prev, plan: e.target.value }))
                        }
                        className="text-panda-blue focus:ring-panda-blue mr-3"
                      />
                      <div>
                        <p className="text-sm font-bold text-gray-900">Plan Pro Panda</p>
                        <p className="text-xs text-gray-500">S/ 149.00 / mes • Acceso Total</p>
                      </div>
                    </label>

                    <label
                      className={`p-3 rounded-xl flex items-center cursor-pointer transition-all ${
                        nuevoSocioForm.plan === 'Membresía Activa'
                          ? 'border-2 border-panda-blue bg-blue-50/50'
                          : 'border border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="plan-inicial"
                        value="Membresía Activa"
                        checked={nuevoSocioForm.plan === 'Membresía Activa'}
                        onChange={(e) =>
                          setNuevoSocioForm((prev) => ({ ...prev, plan: e.target.value }))
                        }
                        className="text-panda-blue focus:ring-panda-blue mr-3"
                      />
                      <div>
                        <p className="text-sm font-bold text-gray-900">Membresía Activa</p>
                        <p className="text-xs text-gray-500">S/ 99.00 / mes • Sala Musculación</p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Acciones */}
                <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={closeNuevoSocioModal}
                    className="px-4 py-2.5 rounded-lg text-xs sm:text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={guardandoSocio}
                    className="bg-panda-blue hover:bg-panda-blueHover disabled:opacity-60 text-white px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all shadow-md shadow-panda-blue/20"
                  >
                    {guardandoSocio ? 'Registrando...' : 'Registrar y Pasar a Caja'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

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

