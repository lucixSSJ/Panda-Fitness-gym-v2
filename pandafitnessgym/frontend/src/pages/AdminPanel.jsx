import { useCallback, useEffect, useRef, useState } from 'react';
import api from '../services/api';
import { clearSession } from '../utils/auth';

const VIEW_TITLES = {
  dashboard: 'Dashboard Financiero',
  planes: 'Gestor de Planes',
  personal: 'Gestión de Personal',
  inventario: 'Control de Inventario',
  caja: 'Auditoría de Cajas',
  ajustes: 'Ajustes Técnicos'
};

const ROLE_CONFIG = {
  Administrador: {
    icon: 'ph-shield-check',
    avatarBg: 'bg-blue-50 text-panda-blue',
    badgeClass: 'bg-blue-100 text-panda-blue',
    permisos:
      'Acceso total master (Finanzas, cierres de caja, gestión de personal, inventario y ajustes técnicos).'
  },
  Recepcionista: {
    icon: 'ph-user',
    avatarBg: 'bg-purple-50 text-purple-700',
    badgeClass: 'bg-purple-100 text-purple-700',
    permisos:
      'Acceso a ventas de mostrador, cobros, registro y renovación de membresías, y cierre de turno de caja.'
  },
  Entrenador: {
    icon: 'ph-barbell',
    avatarBg: 'bg-orange-50 text-orange-700',
    badgeClass: 'bg-orange-100 text-orange-700',
    permisos:
      'Acceso a lista de miembros en sala, asesoría técnica, control de aforo y asistencia a clases.'
  }
};

const INITIAL_PLANES = [];

const INITIAL_PRODUCTOS = [
  {
    id: 1,
    nombre: 'Proteína Whey 2kg',
    sku: 'SUP-WH-001',
    proveedor: 'NutriCorp Perú',
    costo: 120.0,
    precio: 180.0,
    stock: 45,
    minStock: 10,
    estado: 'Óptimo',
    isArchived: false
  },
  {
    id: 2,
    nombre: 'Botella Agua 600ml',
    sku: 'BEB-AG-005',
    proveedor: 'Distribuidora San Luis',
    costo: 1.2,
    precio: 3.0,
    stock: 12,
    minStock: 20,
    estado: 'Stock Bajo',
    isArchived: false
  },
  {
    id: 3,
    nombre: 'Creatina Monohidratada 300g',
    sku: 'SUP-CR-002',
    proveedor: 'Universal Nutrition',
    costo: 75.0,
    precio: 115.0,
    stock: 28,
    minStock: 10,
    estado: 'Óptimo',
    isArchived: false
  },
  {
    id: 4,
    nombre: 'Bebida Isotónica 500ml',
    sku: 'BEB-GA-012',
    proveedor: 'Pepsico Bebidas',
    costo: 2.5,
    precio: 4.5,
    stock: 6,
    minStock: 15,
    estado: 'Stock Bajo',
    isArchived: false
  }
];

const INITIAL_CAJAS = [
  {
    id: 1,
    fecha: '18 Oct 2026',
    turno: 'Turno Mañana',
    responsable: 'Roberto Carlos',
    esperado: 450.0,
    real: 450.0,
    diferencia: 0.0,
    estado: 'Pendiente'
  },
  {
    id: 2,
    fecha: '17 Oct 2026',
    turno: 'Turno Tarde',
    responsable: 'Ana Lucía',
    esperado: 820.5,
    real: 815.0,
    diferencia: -5.5,
    estado: 'Faltante'
  }
];

function formatRoleName(rolStr) {
  if (!rolStr) return 'Recepcionista';
  const clean = String(rolStr).trim().toLowerCase();
  if (clean === 'administrador') return 'Administrador';
  if (clean === 'entrenador') return 'Entrenador';
  if (clean === 'recepcionista') return 'Recepcionista';
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

function mapDbUserToCard(u) {
  const rolFormatted = formatRoleName(u.rol);
  const fechaReg = u.fecha_registro
    ? new Date(u.fecha_registro).toLocaleDateString('es-PE', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })
    : 'Registrado';

  return {
    id: u.id,
    nombre: u.nombre || '',
    apellido: u.apellido || '',
    nombreCompleto: `${u.nombre || ''} ${u.apellido || ''}`.trim(),
    rol: rolFormatted,
    rol_id: u.rol_id,
    email: u.email || '',
    telefono: u.telefono || 'Sin registrar',
    dni: u.dni || '',
    estado: u.activo ? 'Activo' : 'Inactivo',
    activo: Boolean(u.activo),
    fechaRegistro: fechaReg
  };
}

export default function AdminPanel({ user, onNavigate, onLogout }) {
  const [activeView, setActiveView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setThemeState] = useState(() => {
    return localStorage.getItem('panda_theme_admin') || localStorage.getItem('panda_theme') || 'light';
  });

  // Estados de Datos
  const [planes, setPlanes] = useState([]);
  const [cargandoPlanes, setCargandoPlanes] = useState(false);
  const [guardandoPlan, setGuardandoPlan] = useState(false);
  const [togglingPlanId, setTogglingPlanId] = useState(null);
  const [personal, setPersonal] = useState([]);
  const [cargandoPersonal, setCargandoPersonal] = useState(false);
  const [filtroRolPersonal, setFiltroRolPersonal] = useState('todos');
  const [busquedaPersonal, setBusquedaPersonal] = useState('');

  const [productos, setProductos] = useState(INITIAL_PRODUCTOS);
  const [cajas, setCajas] = useState(INITIAL_CAJAS);
  const [searchTerm, setSearchTerm] = useState('');

  // Estados de Ajustes Técnicos
  const [stripeKey, setStripeKey] = useState('sk_live_51PandaFitnessKeySecret123');
  const [paypalClientId, setPaypalClientId] = useState('Acb2_PandaFit_ID_xyz987');
  const [ipTorniquete, setIpTorniquete] = useState('192.168.1.100');
  const [bloqueoAuto, setBloqueoAuto] = useState(true);
  const [recordatorioWsp, setRecordatorioWsp] = useState(true);
  const [alertaCumple, setAlertaCumple] = useState(false);

  // Estados de Modales: Planes (Conectado a la BD pandafitnessv2)
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState(null);
  const [planForm, setPlanForm] = useState({
    nombre: '',
    duracion_dias: '30',
    precio: '',
    descripcion: '',
    activo: true
  });

  // Estados de Modales: Personal (Conectado a BD y API Decolecta RENIEC)
  const [personalModalOpen, setPersonalModalOpen] = useState(false);
  const [editingPersonalId, setEditingPersonalId] = useState(null);
  const [consultandoDni, setConsultandoDni] = useState(false);
  const [guardandoPersonal, setGuardandoPersonal] = useState(false);
  const [personalForm, setPersonalForm] = useState({
    dni: '',
    nombre: '',
    apellido: '',
    email: '',
    password: '',
    telefono: '',
    rol: 'recepcionista',
    activo: true
  });

  const [detailPersonal, setDetailPersonal] = useState(null);

  // Estados de Modales: Inventario
  const [productoModalOpen, setProductoModalOpen] = useState(false);
  const [editingProductoId, setEditingProductoId] = useState(null);
  const [productoForm, setProductoForm] = useState({
    nombre: '',
    sku: '',
    proveedor: '',
    costo: '',
    precio: '',
    stock: '',
    minStock: '',
    estado: 'Auto'
  });

  const [deleteTargetProducto, setDeleteTargetProducto] = useState(null);

  // Toast
  const [toast, setToast] = useState({ visible: false, title: '', message: '', type: 'success' });
  const toastTimeoutRef = useRef(null);

  // Referencias para Chart.js
  const revenueCanvasRef = useRef(null);
  const peakCanvasRef = useRef(null);
  const revenueChartRef = useRef(null);
  const peakChartRef = useRef(null);

  const isDark = theme === 'dark';

  const triggerToast = useCallback((title, message, type = 'success') => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast({ visible: true, title, message, type });
    toastTimeoutRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3500);
  }, []);

  useEffect(() => {
    document.title = 'Admin Panel | Panda Fitness Gym';
  }, []);

  // Cargar personal exclusivamente desde la base de datos pandafitnessv2
  const cargarPersonalDesdeBD = useCallback(async () => {
    setCargandoPersonal(true);
    try {
      const res = await api.get('/admin/personal');
      if (res.data?.personal) {
        setPersonal(res.data.personal.map(mapDbUserToCard));
      }
    } catch (error) {
      console.error('Error al obtener personal de la BD:', error);
      triggerToast(
        'Error de Base de Datos',
        error.response?.data?.mensaje || 'No se pudo cargar la lista de personal.',
        'error'
      );
    } finally {
      setCargandoPersonal(false);
    }
  }, [triggerToast]);

  useEffect(() => {
    cargarPersonalDesdeBD();
  }, [cargarPersonalDesdeBD]);

  // Cargar planes exclusivamente desde la base de datos pandafitnessv2
  const cargarPlanesDesdeBD = useCallback(async () => {
    setCargandoPlanes(true);
    try {
      const res = await api.get('/admin/planes');
      if (res.data?.planes) {
        setPlanes(res.data.planes);
      }
    } catch (error) {
      console.error('Error al obtener planes de la BD:', error);
      triggerToast(
        'Error de Base de Datos',
        error.response?.data?.mensaje || 'No se pudo cargar la lista de planes.',
        'error'
      );
    } finally {
      setCargandoPlanes(false);
    }
  }, [triggerToast]);

  useEffect(() => {
    cargarPlanesDesdeBD();
  }, [cargarPlanesDesdeBD]);

  // Aplicar tema claro / oscuro
  const applyTheme = (newTheme, notify = true) => {
    setThemeState(newTheme);
    localStorage.setItem('panda_theme_admin', newTheme);
    localStorage.setItem('panda_theme', newTheme);

    if (notify) {
      triggerToast(
        'Apariencia Actualizada',
        newTheme === 'dark'
          ? 'Modo Oscuro activado en el Administrador. 🌙'
          : 'Modo Claro activado en el Administrador. ☀️'
      );
    }
  };

  const toggleTheme = () => {
    applyTheme(isDark ? 'light' : 'dark', true);
  };

  // Inicializar y actualizar gráficos de Chart.js
  useEffect(() => {
    if (activeView !== 'dashboard') return;

    const ChartLib = window.Chart;
    if (!ChartLib) return;

    ChartLib.defaults.font.family = "'Inter', sans-serif";
    ChartLib.defaults.color = isDark ? '#A1A1AA' : '#6B7280';

    if (revenueChartRef.current) {
      revenueChartRef.current.destroy();
      revenueChartRef.current = null;
    }
    if (peakChartRef.current) {
      peakChartRef.current.destroy();
      peakChartRef.current = null;
    }

    if (revenueCanvasRef.current) {
      revenueChartRef.current = new ChartLib(revenueCanvasRef.current.getContext('2d'), {
        type: 'bar',
        data: {
          labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
          datasets: [
            {
              label: 'Ingresos Reales (S/)',
              data: [38000, 42000, 39500, 45230, 41000, 46000],
              backgroundColor: '#1F5B9B',
              borderRadius: 4
            },
            {
              label: 'Proyección',
              data: [35000, 38000, 40000, 42000, 43000, 45000],
              backgroundColor: isDark ? '#374151' : '#E5E7EB',
              borderRadius: 4
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'top',
              labels: {
                boxWidth: 12,
                padding: 15,
                color: isDark ? '#E4E4E7' : '#374151'
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              grid: { color: isDark ? '#27272A' : '#F3F4F6' },
              ticks: { color: isDark ? '#A1A1AA' : '#6B7280' }
            },
            x: {
              grid: { display: false },
              ticks: { color: isDark ? '#A1A1AA' : '#6B7280' }
            }
          }
        }
      });
    }

    if (peakCanvasRef.current) {
      peakChartRef.current = new ChartLib(peakCanvasRef.current.getContext('2d'), {
        type: 'line',
        data: {
          labels: ['6am', '9am', '12pm', '3pm', '6pm', '9pm'],
          datasets: [
            {
              label: 'Asistencia Promedio',
              data: [45, 20, 35, 15, 95, 60],
              borderColor: '#C1272D',
              backgroundColor: 'rgba(193, 39, 45, 0.1)',
              borderWidth: 2,
              fill: true,
              tension: 0.4
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: { display: false },
            x: {
              grid: { display: false },
              ticks: { color: isDark ? '#A1A1AA' : '#6B7280' }
            }
          }
        }
      });
    }

    return () => {
      if (revenueChartRef.current) {
        revenueChartRef.current.destroy();
        revenueChartRef.current = null;
      }
      if (peakChartRef.current) {
        peakChartRef.current.destroy();
        peakChartRef.current = null;
      }
    };
  }, [activeView, isDark]);

  // Cerrar modales con tecla Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (deleteTargetProducto) setDeleteTargetProducto(null);
        else if (productoModalOpen) setProductoModalOpen(false);
        else if (personalModalOpen) setPersonalModalOpen(false);
        else if (detailPersonal) setDetailPersonal(null);
        else if (planModalOpen) setPlanModalOpen(false);
        else if (sidebarOpen) setSidebarOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [deleteTargetProducto, productoModalOpen, personalModalOpen, detailPersonal, planModalOpen, sidebarOpen]);

  const handleSwitchView = (viewId) => {
    setActiveView(viewId);
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  // ==========================================
  // HANDLERS DE PLANES (Conectado a la BD pandafitnessv2)
  // ==========================================
  const openNewPlanModal = () => {
    setEditingPlanId(null);
    setPlanForm({
      nombre: '',
      duracion_dias: '30',
      precio: '',
      descripcion: '',
      activo: true
    });
    setPlanModalOpen(true);
  };

  const openEditPlanModal = (plan) => {
    setEditingPlanId(plan.id);
    setPlanForm({
      nombre: plan.nombre || '',
      duracion_dias: String(plan.duracion_dias ?? 30),
      precio: String(plan.precio ?? ''),
      descripcion: plan.descripcion || '',
      activo: Boolean(plan.activo)
    });
    setPlanModalOpen(true);
  };

  const handlePlanSubmit = async (e) => {
    e.preventDefault();
    const nombre = planForm.nombre.trim();
    const duracion_dias = parseInt(planForm.duracion_dias, 10);
    const precio = parseFloat(planForm.precio);
    const descripcion = planForm.descripcion.trim();
    const activo = Boolean(planForm.activo);

    if (!nombre) {
      triggerToast('Campo requerido', 'Por favor ingresa el nombre del plan.', 'error');
      return;
    }
    if (isNaN(duracion_dias) || duracion_dias <= 0) {
      triggerToast('Duración inválida', 'La duración debe ser un número entero mayor a 0 días.', 'error');
      return;
    }
    if (isNaN(precio) || precio < 0) {
      triggerToast('Precio inválido', 'El precio debe ser un número válido mayor o igual a 0.', 'error');
      return;
    }

    setGuardandoPlan(true);
    try {
      if (editingPlanId !== null) {
        await api.put(`/admin/planes/${editingPlanId}`, {
          nombre,
          duracion_dias,
          precio,
          descripcion,
          activo
        });
        triggerToast('¡Plan Actualizado!', `Los cambios en "${nombre}" se guardaron exitosamente en la base de datos.`);
      } else {
        await api.post('/admin/planes', {
          nombre,
          duracion_dias,
          precio,
          descripcion,
          activo
        });
        triggerToast('¡Plan Creado!', `"${nombre}" se guardó exitosamente en la base de datos.`);
      }
      setPlanModalOpen(false);
      await cargarPlanesDesdeBD();
    } catch (error) {
      console.error('Error al guardar plan en la BD:', error);
      triggerToast(
        'Error al guardar',
        error.response?.data?.mensaje || 'No se pudo guardar el plan en la base de datos.',
        'error'
      );
    } finally {
      setGuardandoPlan(false);
    }
  };

  const handleToggleActivoPlan = async (plan) => {
    const nuevoEstado = !plan.activo;
    setTogglingPlanId(plan.id);
    try {
      await api.put(`/admin/planes/${plan.id}`, {
        activo: nuevoEstado
      });
      setPlanes((prev) =>
        prev.map((p) => (p.id === plan.id ? { ...p, activo: nuevoEstado ? 1 : 0 } : p))
      );
      triggerToast(
        nuevoEstado ? 'Plan Activado' : 'Plan Desactivado',
        `El plan "${plan.nombre}" ahora está ${nuevoEstado ? 'Activo' : 'Inactivo'}.`
      );
    } catch (error) {
      console.error('Error al cambiar estado del plan:', error);
      triggerToast(
        'Error',
        error.response?.data?.mensaje || 'No se pudo cambiar el estado del plan.',
        'error'
      );
    } finally {
      setTogglingPlanId(null);
    }
  };

  // ==========================================
  // HANDLERS DE PERSONAL Y CONSULTA DNI RENIEC
  // ==========================================
  const openNewPersonalModal = () => {
    setEditingPersonalId(null);
    setPersonalForm({
      dni: '',
      nombre: '',
      apellido: '',
      email: '',
      password: '',
      telefono: '',
      rol: 'recepcionista',
      activo: true
    });
    setPersonalModalOpen(true);
  };

  const openEditPersonalModal = (staff) => {
    setDetailPersonal(null);
    setEditingPersonalId(staff.id);
    setPersonalForm({
      dni: staff.dni || '',
      nombre: staff.nombre || '',
      apellido: staff.apellido || '',
      email: staff.email || '',
      password: '',
      telefono: staff.telefono === 'Sin registrar' ? '' : staff.telefono || '',
      rol: String(staff.rol || 'recepcionista').toLowerCase(),
      activo: staff.estado === 'Activo'
    });
    setPersonalModalOpen(true);
  };

  const handleConsultarDni = async () => {
    const dniLimpio = personalForm.dni.trim();
    if (!/^\d{8}$/.test(dniLimpio)) {
      triggerToast(
        'DNI Inválido',
        'Por favor ingresa un número de DNI válido de 8 dígitos.',
        'error'
      );
      return;
    }

    setConsultandoDni(true);
    try {
      const res = await api.get(`/admin/dni/${dniLimpio}`);
      if (res.data?.ok) {
        const { nombres, apellidos } = res.data;
        setPersonalForm((prev) => ({
          ...prev,
          nombre: nombres || prev.nombre,
          apellido: apellidos || prev.apellido
        }));
        triggerToast(
          '¡DNI Encontrado!',
          `Datos autocompletados: ${nombres} ${apellidos}`
        );
      }
    } catch (error) {
      const msg =
        error.response?.data?.mensaje ||
        'No se pudo consultar el DNI. Verifica el token CONSULTADATOS_TOKEN en el backend.';
      triggerToast('Error al Consultar DNI', msg, 'error');
    } finally {
      setConsultandoDni(false);
    }
  };

  const handlePersonalSubmit = async (e) => {
    e.preventDefault();
    const { dni, nombre, apellido, email, password, telefono, rol, activo } = personalForm;

    if (!dni.trim() || !nombre.trim() || !apellido.trim() || !email.trim()) {
      triggerToast(
        'Campos incompletos',
        'Por favor completa DNI, nombres, apellidos y correo.',
        'error'
      );
      return;
    }

    if (editingPersonalId === null && !password.trim()) {
      triggerToast(
        'Contraseña requerida',
        'Debes asignar una contraseña para el nuevo usuario.',
        'error'
      );
      return;
    }

    setGuardandoPersonal(true);
    try {
      if (editingPersonalId !== null) {
        const res = await api.put(`/admin/personal/${editingPersonalId}`, {
          dni: dni.trim(),
          nombre: nombre.trim(),
          apellido: apellido.trim(),
          email: email.trim(),
          password: password.trim() || undefined,
          telefono: telefono.trim(),
          rol,
          activo
        });

        if (res.data?.usuario) {
          const updatedCard = mapDbUserToCard(res.data.usuario);
          setPersonal((prev) =>
            prev.map((item) => (item.id === editingPersonalId ? updatedCard : item))
          );
        } else {
          await cargarPersonalDesdeBD();
        }

        triggerToast(
          '¡Personal Actualizado!',
          `Los datos de ${nombre} ${apellido} se guardaron en la base de datos.`
        );
      } else {
        const res = await api.post('/admin/personal', {
          dni: dni.trim(),
          nombre: nombre.trim(),
          apellido: apellido.trim(),
          email: email.trim(),
          password: password.trim(),
          telefono: telefono.trim(),
          rol,
          activo: true
        });

        if (res.data?.usuario) {
          const newCard = mapDbUserToCard(res.data.usuario);
          setPersonal((prev) => [newCard, ...prev]);
        } else {
          await cargarPersonalDesdeBD();
        }

        triggerToast(
          '¡Usuario Registrado!',
          `${nombre} ${apellido} fue guardado en la base de datos.`
        );
      }

      setPersonalModalOpen(false);
    } catch (error) {
      const msg =
        error.response?.data?.mensaje ||
        'No se pudo guardar el usuario en la base de datos.';
      triggerToast('Error al Guardar', msg, 'error');
    } finally {
      setGuardandoPersonal(false);
    }
  };

  // Filtrar los usuarios cargados de la base de datos
  const personalFiltrado = personal.filter((staff) => {
    const coincideRol =
      filtroRolPersonal === 'todos' ||
      staff.rol.toLowerCase() === filtroRolPersonal.toLowerCase();

    const term = busquedaPersonal.toLowerCase().trim();
    const coincideTexto =
      !term ||
      `${staff.nombreCompleto} ${staff.dni} ${staff.email} ${staff.rol}`
        .toLowerCase()
        .includes(term);

    return coincideRol && coincideTexto;
  });

  // ==========================================
  // HANDLERS DE INVENTARIO
  // ==========================================
  const openNewProductoModal = () => {
    setEditingProductoId(null);
    setProductoForm({
      nombre: '',
      sku: '',
      proveedor: '',
      costo: '',
      precio: '',
      stock: '',
      minStock: '',
      estado: 'Auto'
    });
    setProductoModalOpen(true);
  };

  const openEditProductoModal = (prod) => {
    setEditingProductoId(prod.id);
    setProductoForm({
      nombre: prod.nombre,
      sku: prod.sku,
      proveedor: prod.proveedor,
      costo: Number(prod.costo).toFixed(2),
      precio: Number(prod.precio).toFixed(2),
      stock: String(prod.stock),
      minStock: String(prod.minStock),
      estado: prod.isArchived ? 'Archivado' : prod.estado
    });
    setProductoModalOpen(true);
  };

  const handleProductoSubmit = (e) => {
    e.preventDefault();
    const nombre = productoForm.nombre.trim();
    const sku = productoForm.sku.trim().toUpperCase();
    const proveedor = productoForm.proveedor.trim();
    const costo = parseFloat(productoForm.costo) || 0;
    const precio = parseFloat(productoForm.precio) || 0;
    const stock = parseInt(productoForm.stock, 10) || 0;
    const minStock = parseInt(productoForm.minStock, 10) || 0;

    let estadoCalculado = productoForm.estado;
    if (estadoCalculado === 'Auto') {
      if (stock === 0) estadoCalculado = 'Agotado';
      else if (stock <= minStock) estadoCalculado = 'Stock Bajo';
      else estadoCalculado = 'Óptimo';
    }
    const isArchived = estadoCalculado === 'Archivado';

    if (editingProductoId !== null) {
      setProductos((prev) =>
        prev.map((item) =>
          item.id === editingProductoId
            ? {
                ...item,
                nombre,
                sku,
                proveedor,
                costo,
                precio,
                stock,
                minStock,
                estado: estadoCalculado,
                isArchived
              }
            : item
        )
      );
      triggerToast('¡Producto Actualizado!', `"${nombre}" fue actualizado con éxito.`);
    } else {
      const nuevoProd = {
        id: Date.now(),
        nombre,
        sku,
        proveedor,
        costo,
        precio,
        stock,
        minStock,
        estado: estadoCalculado,
        isArchived
      };
      setProductos((prev) => [nuevoProd, ...prev]);
      triggerToast('¡Producto Agregado!', `"${nombre}" fue añadido al catálogo.`);
    }

    setProductoModalOpen(false);
  };

  const toggleArchiveProducto = (prod) => {
    setProductos((prev) =>
      prev.map((item) => {
        if (item.id !== prod.id) return item;
        if (item.isArchived || item.estado === 'Archivado') {
          const nuevoEstado =
            item.stock === 0 ? 'Agotado' : item.stock <= item.minStock ? 'Stock Bajo' : 'Óptimo';
          triggerToast('Producto Restaurado', `"${item.nombre}" fue reactivado en el inventario.`);
          return { ...item, estado: nuevoEstado, isArchived: false };
        } else {
          triggerToast('Producto Archivado', `"${item.nombre}" ha sido archivado.`);
          return { ...item, estado: 'Archivado', isArchived: true };
        }
      })
    );
  };

  const confirmDeleteProducto = () => {
    if (!deleteTargetProducto) return;
    const nombre = deleteTargetProducto.nombre;
    setProductos((prev) => prev.filter((item) => item.id !== deleteTargetProducto.id));
    setDeleteTargetProducto(null);
    triggerToast('Producto Eliminado', `"${nombre}" fue eliminado del catálogo.`);
  };

  const lowStockCount = productos.filter(
    (p) =>
      !p.isArchived &&
      p.estado !== 'Archivado' &&
      (p.stock <= p.minStock || p.estado === 'Stock Bajo' || p.estado === 'Agotado')
  ).length;

  const filteredProductos = productos.filter((p) => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;
    return `${p.nombre} ${p.sku} ${p.proveedor}`.toLowerCase().includes(term);
  });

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
      {/* Backdrop para cerrar Sidebar en pantallas pequeñas */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-30 transition-opacity duration-300 lg:hidden"
        ></div>
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 flex flex-col h-full flex-shrink-0 shadow-xl lg:shadow-sm transform ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 lg:static transition-transform duration-300 ease-in-out`}
      >
        {/* Logo Area */}
        <div className="h-16 sm:h-20 flex items-center justify-between px-6 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            {!isDark ? (
              <img
                src="/imagenes/logo/photoLogoPandaFitnessParaFondoClaro.png"
                alt="Panda Fitness"
                className="h-10 sm:h-12 w-auto object-contain transition-all duration-200"
              />
            ) : (
              <img
                src="/imagenes/logo/PhotoLogoPandaFitnessParaFondoOscuro.png"
                alt="Panda Fitness"
                className="h-10 sm:h-12 w-auto object-contain transition-all duration-200"
              />
            )}
            <span className="text-panda-textMain font-black text-xl tracking-tighter uppercase">
              Admin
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
            onClick={() => handleSwitchView('dashboard')}
            className={`nav-btn w-full flex items-center px-3 py-2.5 rounded-lg transition-colors group ${
              activeView === 'dashboard'
                ? 'bg-blue-50 text-panda-blue font-semibold'
                : 'text-gray-600 hover:bg-gray-50 hover:text-panda-textMain font-medium'
            }`}
          >
            <i
              className={`ph ph-squares-four text-xl mr-3 ${
                activeView === 'dashboard'
                  ? 'text-panda-blue'
                  : 'text-gray-400 group-hover:text-panda-blue'
              }`}
            ></i>
            <span>Dashboard</span>
          </button>

          <div className="pt-4 pb-2">
            <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Gestión Core
            </p>
          </div>

          <button
            onClick={() => handleSwitchView('planes')}
            className={`nav-btn w-full flex items-center px-3 py-2.5 rounded-lg transition-colors group ${
              activeView === 'planes'
                ? 'bg-blue-50 text-panda-blue font-semibold'
                : 'text-gray-600 hover:bg-gray-50 hover:text-panda-textMain font-medium'
            }`}
          >
            <i
              className={`ph ph-ticket text-xl mr-3 ${
                activeView === 'planes'
                  ? 'text-panda-blue'
                  : 'text-gray-400 group-hover:text-panda-blue'
              }`}
            ></i>
            <span>Planes &amp; Membresías</span>
          </button>

          <button
            onClick={() => handleSwitchView('personal')}
            className={`nav-btn w-full flex items-center px-3 py-2.5 rounded-lg transition-colors group ${
              activeView === 'personal'
                ? 'bg-blue-50 text-panda-blue font-semibold'
                : 'text-gray-600 hover:bg-gray-50 hover:text-panda-textMain font-medium'
            }`}
          >
            <i
              className={`ph ph-users text-xl mr-3 ${
                activeView === 'personal'
                  ? 'text-panda-blue'
                  : 'text-gray-400 group-hover:text-panda-blue'
              }`}
            ></i>
            <span>Personal y Permisos</span>
          </button>

          <button
            onClick={() => handleSwitchView('inventario')}
            className={`nav-btn w-full flex items-center px-3 py-2.5 rounded-lg transition-colors group ${
              activeView === 'inventario'
                ? 'bg-blue-50 text-panda-blue font-semibold'
                : 'text-gray-600 hover:bg-gray-50 hover:text-panda-textMain font-medium'
            }`}
          >
            <i
              className={`ph ph-package text-xl mr-3 ${
                activeView === 'inventario'
                  ? 'text-panda-blue'
                  : 'text-gray-400 group-hover:text-panda-blue'
              }`}
            ></i>
            <span>Control de Inventario</span>
          </button>

          <div className="pt-4 pb-2">
            <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Finanzas &amp; Sistema
            </p>
          </div>

          <button
            onClick={() => handleSwitchView('caja')}
            className={`nav-btn w-full flex items-center px-3 py-2.5 rounded-lg transition-colors group ${
              activeView === 'caja'
                ? 'bg-blue-50 text-panda-blue font-semibold'
                : 'text-gray-600 hover:bg-gray-50 hover:text-panda-textMain font-medium'
            }`}
          >
            <i
              className={`ph ph-wallet text-xl mr-3 ${
                activeView === 'caja'
                  ? 'text-panda-blue'
                  : 'text-gray-400 group-hover:text-panda-blue'
              }`}
            ></i>
            <span>Cierre de Caja</span>
          </button>

          <button
            onClick={() => handleSwitchView('ajustes')}
            className={`nav-btn w-full flex items-center px-3 py-2.5 rounded-lg transition-colors group ${
              activeView === 'ajustes'
                ? 'bg-blue-50 text-panda-blue font-semibold'
                : 'text-gray-600 hover:bg-gray-50 hover:text-panda-textMain font-medium'
            }`}
          >
            <i
              className={`ph ph-gear text-xl mr-3 ${
                activeView === 'ajustes'
                  ? 'text-panda-blue'
                  : 'text-gray-400 group-hover:text-panda-blue'
              }`}
            ></i>
            <span>Ajustes Técnicos</span>
          </button>
        </nav>

        {/* User Profile (Bottom) */}
        <div className="p-4 border-t border-gray-100 flex-shrink-0 bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center min-w-0">
              <div className="w-9 h-9 rounded-full bg-panda-blue text-white flex items-center justify-center font-bold text-sm shadow-sm flex-shrink-0">
                {adminInitials}
              </div>
              <div className="ml-3 truncate">
                <p className="text-sm font-medium text-gray-900 truncate">{adminDisplayName}</p>
                <p className="text-xs text-gray-500 truncate">Master Access</p>
              </div>
            </div>
            <button
              onClick={handleLogoutClick}
              title="Cerrar Sesión"
              className="p-2 text-gray-400 hover:text-panda-red hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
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
              className="lg:hidden p-2 -ml-1 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-panda-blue/20 transition-colors"
              aria-label="Abrir menú de navegación"
            >
              <i className="ph ph-list text-2xl"></i>
            </button>
            <h1 className="text-lg sm:text-2xl font-bold text-gray-900 truncate">
              {VIEW_TITLES[activeView]}
            </h1>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4 flex-shrink-0">
            {/* Botón Modo Oscuro / Claro */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors flex items-center justify-center focus:outline-none"
              title="Cambiar Tema (Claro / Oscuro)"
            >
              <i
                className={
                  isDark
                    ? 'ph-fill ph-moon text-xl sm:text-2xl text-blue-400'
                    : 'ph ph-sun text-xl sm:text-2xl text-amber-500'
                }
              ></i>
            </button>

            {/* Botón de notificaciones */}
            <div className="relative">
              <button
                onClick={() =>
                  triggerToast('Notificaciones al día', 'No tienes alertas críticas pendientes.')
                }
                className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors focus:outline-none"
                aria-label="Notificaciones"
              >
                <i className="ph ph-bell text-xl sm:text-2xl"></i>
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-panda-red rounded-full border-2 border-white"></span>
              </button>
            </div>

            {/* Botón exportar responsivo */}
            <button
              onClick={() =>
                triggerToast('Reporte Generado', 'El reporte financiero se descargó correctamente.')
              }
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center shadow-sm"
            >
              <i className="ph ph-download-simple sm:mr-2 text-base"></i>
              <span className="hidden sm:inline">Exportar Reporte</span>
            </button>
          </div>
        </header>

        {/* Contenedor de Vistas con Scroll */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 no-scrollbar bg-gray-50 relative">
          {/* VISTA 1: DASHBOARD */}
          {activeView === 'dashboard' && (
            <div className="admin-view space-y-6 block animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
                <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs sm:text-sm font-medium text-gray-500">Ingresos Mensuales</p>
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                        S/ 45,230.00
                      </h3>
                    </div>
                    <div className="p-2 bg-green-50 rounded-lg text-green-600">
                      <i className="ph ph-trend-up text-xl sm:text-2xl"></i>
                    </div>
                  </div>
                  <p className="text-xs text-green-600 mt-3 sm:mt-4 font-medium flex items-center">
                    <i className="ph ph-arrow-up-right mr-1"></i>+12.5% vs mes anterior
                  </p>
                </div>

                <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs sm:text-sm font-medium text-gray-500">Miembros Activos</p>
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">542</h3>
                    </div>
                    <div className="p-2 bg-blue-50 rounded-lg text-panda-blue">
                      <i className="ph ph-users text-xl sm:text-2xl"></i>
                    </div>
                  </div>
                  <p className="text-xs text-green-600 mt-3 sm:mt-4 font-medium flex items-center">
                    <i className="ph ph-arrow-up-right mr-1"></i>+18 nuevas inscripciones
                  </p>
                </div>

                <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs sm:text-sm font-medium text-gray-500">
                        Tasa de Deserción (Churn)
                      </p>
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">3.2%</h3>
                    </div>
                    <div className="p-2 bg-red-50 rounded-lg text-panda-red">
                      <i className="ph ph-warning-circle text-xl sm:text-2xl"></i>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-3 sm:mt-4">Objetivo: Mantener &lt; 5%</p>
                </div>

                <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs sm:text-sm font-medium text-gray-500">Ventas Inventario</p>
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                        S/ 3,450.00
                      </h3>
                    </div>
                    <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
                      <i className="ph ph-shopping-bag text-xl sm:text-2xl"></i>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-3 sm:mt-4">Suplementos y Accesorios</p>
                </div>
              </div>

              {/* Gráficos Responsivos */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6 lg:col-span-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
                    <h3 className="text-base sm:text-lg font-bold text-gray-900">
                      Ingresos Brutos vs Proyección
                    </h3>
                    <span className="text-xs text-gray-400 font-medium">Primer Semestre 2026</span>
                  </div>
                  <div className="h-64 sm:h-72 w-full">
                    <canvas ref={revenueCanvasRef}></canvas>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6">
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-4">
                    Horas Pico de Asistencia
                  </h3>
                  <div className="h-64 sm:h-72 w-full flex justify-center items-center">
                    <canvas ref={peakCanvasRef}></canvas>
                  </div>
                  <p className="text-xs text-center text-gray-500 mt-2 bg-gray-50 py-1.5 px-2 rounded-md">
                    <i className="ph ph-clock mr-1 text-panda-blue"></i>Pico máximo entre 18:00 y 20:00
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* VISTA 2: GESTOR DE PLANES (Conectado a BD pandafitnessv2) */}
          {activeView === 'planes' && (
            <div className="admin-view space-y-6 block animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 sm:hidden">
                    Planes &amp; Membresías
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500">
                    Catálogo de membresías y configuración de acceso al gimnasio registrado en la base de datos.
                  </p>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={cargarPlanesDesdeBD}
                    disabled={cargandoPlanes}
                    className="p-2.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition-colors shadow-sm"
                    title="Recargar planes desde la base de datos"
                  >
                    <i className={`ph ph-arrows-clockwise text-base ${cargandoPlanes ? 'animate-spin text-panda-blue' : ''}`}></i>
                  </button>
                  <button
                    onClick={openNewPlanModal}
                    className="flex-1 sm:flex-initial bg-panda-blue hover:bg-panda-blueHover text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center shadow-md shadow-panda-blue/20"
                  >
                    <i className="ph ph-plus font-bold mr-2"></i> Nuevo Plan
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left border-collapse min-w-[680px]">
                    <thead>
                      <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                        <th className="p-4 font-semibold">Nombre del plan</th>
                        <th className="p-4 font-semibold">Duración</th>
                        <th className="p-4 font-semibold">Precio</th>
                        <th className="p-4 font-semibold">Descripción</th>
                        <th className="p-4 font-semibold">Estado</th>
                        <th className="p-4 font-semibold text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm divide-y divide-gray-100">
                      {cargandoPlanes && planes.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="p-8 text-center text-gray-500">
                            <div className="flex items-center justify-center gap-2">
                              <i className="ph ph-spinner animate-spin text-xl text-panda-blue"></i>
                              <span>Cargando planes desde la base de datos...</span>
                            </div>
                          </td>
                        </tr>
                      ) : planes.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="p-8 text-center text-gray-500">
                            <div className="flex flex-col items-center justify-center gap-2">
                              <i className="ph ph-ticket text-3xl text-gray-300"></i>
                              <span>No hay planes registrados en la base de datos.</span>
                              <button
                                onClick={openNewPlanModal}
                                className="mt-1 text-xs font-semibold text-panda-blue hover:underline"
                              >
                                + Crear el primer plan
                              </button>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        planes.map((plan) => {
                          const duracionTexto =
                            Number(plan.duracion_dias) === 1
                              ? '1 Día'
                              : `${plan.duracion_dias || 30} Días`;
                          const isActivo = Boolean(plan.activo);

                          return (
                            <tr
                              key={plan.id}
                              className={`hover:bg-gray-50 transition-colors ${
                                !isActivo ? 'bg-gray-50/40 opacity-75' : ''
                              }`}
                            >
                              <td className="p-4 font-medium text-gray-900">{plan.nombre}</td>
                              <td className="p-4 text-gray-600">{duracionTexto}</td>
                              <td className="p-4 text-gray-900 font-semibold">
                                S/ {Number(plan.precio || 0).toFixed(2)}
                              </td>
                              <td className="p-4 text-gray-500 text-xs max-w-xs">
                                {plan.descripcion ? (
                                  <span>{plan.descripcion}</span>
                                ) : (
                                  <span className="text-gray-400 italic">Sin descripción</span>
                                )}
                              </td>
                              <td className="p-4">
                                {isActivo ? (
                                  <span className="inline-flex items-center px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5"></span>
                                    Activo
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center px-2.5 py-1 bg-gray-200 text-gray-600 rounded-full text-xs font-semibold">
                                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400 mr-1.5"></span>
                                    Inactivo
                                  </span>
                                )}
                              </td>
                              <td className="p-4 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  {/* Opción Activo/Inactivo */}
                                  <button
                                    onClick={() => handleToggleActivoPlan(plan)}
                                    disabled={togglingPlanId === plan.id}
                                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors border ${
                                      isActivo
                                        ? 'text-amber-700 bg-amber-50 hover:bg-amber-100 border-amber-200'
                                        : 'text-green-700 bg-green-50 hover:bg-green-100 border-green-200'
                                    }`}
                                    title={isActivo ? 'Desactivar plan' : 'Activar plan'}
                                  >
                                    {togglingPlanId === plan.id ? (
                                      <i className="ph ph-spinner animate-spin text-sm"></i>
                                    ) : (
                                      <i
                                        className={`ph ${
                                          isActivo ? 'ph-power' : 'ph-check-circle'
                                        } text-sm`}
                                      ></i>
                                    )}
                                    <span>{isActivo ? 'Desactivar' : 'Activar'}</span>
                                  </button>

                                  {/* Opción Editar */}
                                  <button
                                    onClick={() => openEditPlanModal(plan)}
                                    className="px-2.5 py-1.5 text-panda-blue bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-semibold"
                                    title="Editar plan"
                                  >
                                    <i className="ph ph-pencil-simple text-sm"></i>
                                    <span>Editar</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VISTA 3: PERSONAL Y PERMISOS (Conectado a pandafitnessv2) */}
          {activeView === 'personal' && (
            <div className="admin-view space-y-6 block animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 sm:hidden">Personal y Permisos</h2>
                  <p className="text-xs sm:text-sm text-gray-500">
                    Usuarios del personal registrados en la base de datos (Administradores,
                    Recepcionistas y Entrenadores).
                  </p>
                </div>
                <button
                  onClick={openNewPersonalModal}
                  className="w-full sm:w-auto bg-panda-blue hover:bg-panda-blueHover text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center shadow-md shadow-panda-blue/20"
                >
                  <i className="ph ph-user-plus font-bold mr-2"></i> Añadir Usuario
                </button>
              </div>

              {/* Barra de Filtro y Búsqueda de Personal en BD */}
              <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                <div className="relative flex-1 max-w-md">
                  <i className="ph ph-magnifying-glass absolute left-3 top-2.5 text-gray-400 text-lg"></i>
                  <input
                    type="text"
                    value={busquedaPersonal}
                    onChange={(e) => setBusquedaPersonal(e.target.value)}
                    placeholder="Buscar por nombre, apellido, DNI o correo..."
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg pl-10 p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {['todos', 'Administrador', 'Recepcionista', 'Entrenador'].map((rolFiltro) => {
                    const activo = filtroRolPersonal === rolFiltro;
                    return (
                      <button
                        key={rolFiltro}
                        onClick={() => setFiltroRolPersonal(rolFiltro)}
                        className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                          activo
                            ? 'bg-panda-blue text-white shadow-sm'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {rolFiltro === 'todos' ? 'Todos' : rolFiltro}
                      </button>
                    );
                  })}
                </div>
              </div>

              {cargandoPersonal ? (
                <div className="bg-white rounded-xl p-10 text-center border border-gray-100 shadow-sm">
                  <p className="text-sm text-gray-500">
                    Cargando personal desde la base de datos...
                  </p>
                </div>
              ) : personalFiltrado.length === 0 ? (
                <div className="bg-white rounded-xl p-10 text-center border border-gray-100 shadow-sm">
                  <i className="ph ph-users text-4xl text-gray-400 mb-2"></i>
                  <p className="text-base font-bold text-gray-800">
                    No se encontraron usuarios en la base de datos
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Intenta con otro filtro o añade un nuevo usuario con el botón &quot;Añadir
                    Usuario&quot;.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {personalFiltrado.map((staff) => {
                    const cfg = ROLE_CONFIG[staff.rol] || ROLE_CONFIG.Recepcionista;
                    const estadoBadgeClass =
                      staff.estado === 'Activo'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-200 text-gray-600';

                    return (
                      <div
                        key={staff.id}
                        className={`personal-card bg-white border border-gray-200 rounded-xl p-5 sm:p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${
                          staff.estado === 'Inactivo' ? 'opacity-60' : ''
                        }`}
                      >
                        <div>
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center min-w-0">
                              <div
                                className={`w-11 h-11 rounded-full ${cfg.avatarBg} flex items-center justify-center font-bold text-lg flex-shrink-0`}
                              >
                                <i className={`ph ${cfg.icon}`}></i>
                              </div>
                              <div className="ml-3 min-w-0">
                                <h4 className="font-bold text-gray-900 truncate">
                                  {staff.nombreCompleto}
                                </h4>
                                <span
                                  className={`px-2 py-0.5 ${cfg.badgeClass} rounded text-[10px] font-bold uppercase tracking-wider`}
                                >
                                  {staff.rol}
                                </span>
                              </div>
                            </div>
                            <span
                              className={`px-2 py-0.5 ${estadoBadgeClass} rounded-full text-[10px] font-semibold`}
                            >
                              {staff.estado}
                            </span>
                          </div>
                          <div className="text-xs sm:text-sm text-gray-500 space-y-1.5 mb-5 bg-gray-50 p-3 rounded-lg border border-gray-100">
                            <p>
                              <strong className="text-gray-700">DNI:</strong>{' '}
                              <span className="font-mono">{staff.dni}</span>
                            </p>
                            <p className="truncate">
                              <strong className="text-gray-700">Email:</strong>{' '}
                              <span>{staff.email}</span>
                            </p>
                            <p>
                              <strong className="text-gray-700">Teléfono:</strong>{' '}
                              <span>{staff.telefono}</span>
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2 pt-2 border-t border-gray-100">
                          <button
                            onClick={() => setDetailPersonal(staff)}
                            className="flex-1 bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 py-2 rounded-lg text-xs font-semibold flex items-center justify-center transition-colors"
                            title="Ver detalles completos"
                          >
                            <i className="ph ph-eye mr-1.5 text-base"></i> Ver Más
                          </button>
                          <button
                            onClick={() => openEditPersonalModal(staff)}
                            className="flex-1 bg-blue-50 hover:bg-blue-100 text-panda-blue border border-blue-100 py-2 rounded-lg text-xs font-semibold flex items-center justify-center transition-colors"
                            title="Editar información"
                          >
                            <i className="ph ph-pencil-simple mr-1.5 text-base"></i> Editar
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* VISTA 4: INVENTARIO AVANZADO */}
          {activeView === 'inventario' && (
            <div className="admin-view space-y-6 block animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 sm:hidden">
                    Control de Inventario
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500">
                    Supervisión de stock, costos de compra, precios de venta y reposición de
                    suplementos y bebidas.
                  </p>
                </div>
                <button
                  onClick={openNewProductoModal}
                  className="w-full sm:w-auto bg-panda-blue hover:bg-panda-blueHover text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center shadow-md shadow-panda-blue/20"
                >
                  <i className="ph ph-plus font-bold mr-2"></i> Nuevo Producto
                </button>
              </div>

              <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                <div className="relative flex-1 max-w-md">
                  <i className="ph ph-magnifying-glass absolute left-3 top-2.5 text-gray-400 text-lg"></i>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buscar producto, código o proveedor..."
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg pl-10 p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                  />
                </div>
                {lowStockCount > 0 ? (
                  <div className="flex items-center justify-center sm:justify-start text-xs sm:text-sm font-medium text-orange-600 bg-orange-50 border border-orange-100 px-3.5 py-2.5 rounded-lg">
                    <i className="ph ph-warning mr-2 text-base flex-shrink-0"></i>
                    <span>
                      {lowStockCount} Producto{lowStockCount > 1 ? 's' : ''} con stock bajo
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center sm:justify-start text-xs sm:text-sm font-medium text-green-600 bg-green-50 border border-green-100 px-3.5 py-2.5 rounded-lg">
                    <i className="ph ph-check-circle mr-2 text-base flex-shrink-0"></i>
                    <span>Stock en niveles óptimos</span>
                  </div>
                )}
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead>
                      <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                        <th className="p-4 font-semibold">Producto / SKU</th>
                        <th className="p-4 font-semibold">Proveedor</th>
                        <th className="p-4 font-semibold">Costo Compra</th>
                        <th className="p-4 font-semibold">Precio Venta</th>
                        <th className="p-4 font-semibold">Stock / Barra</th>
                        <th className="p-4 font-semibold">Estado</th>
                        <th className="p-4 font-semibold text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm divide-y divide-gray-100">
                      {filteredProductos.map((prod) => {
                        const maxReference = Math.max(prod.minStock * 2, prod.stock, 20);
                        const percent = Math.min(
                          100,
                          Math.max(5, Math.round((prod.stock / maxReference) * 100))
                        );

                        let barColor = 'bg-green-500';
                        let stockTextColor = 'text-gray-700';
                        let rowClasses = 'hover:bg-gray-50 transition-colors';
                        let badge = (
                          <span className="px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                            Óptimo
                          </span>
                        );

                        if (prod.isArchived || prod.estado === 'Archivado') {
                          barColor = 'bg-gray-400';
                          rowClasses += ' opacity-60 is-archived bg-gray-50/50';
                          badge = (
                            <span className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
                              Archivado
                            </span>
                          );
                        } else if (prod.stock === 0 || prod.estado === 'Agotado') {
                          barColor = 'bg-red-500';
                          stockTextColor = 'text-panda-red';
                          rowClasses += ' bg-red-50/20';
                          badge = (
                            <span className="px-2.5 py-1 bg-red-100 text-panda-red rounded-full text-xs font-medium">
                              Agotado
                            </span>
                          );
                        } else if (prod.stock <= prod.minStock || prod.estado === 'Stock Bajo') {
                          barColor = 'bg-orange-500';
                          stockTextColor = 'text-orange-600';
                          rowClasses += ' bg-orange-50/30';
                          badge = (
                            <span className="px-2.5 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">
                              Stock Bajo
                            </span>
                          );
                        }

                        const isArchived = prod.isArchived || prod.estado === 'Archivado';

                        return (
                          <tr key={prod.id} className={rowClasses}>
                            <td className="p-4">
                              <p className="font-bold text-gray-900">{prod.nombre}</p>
                              <p className="text-xs text-gray-400">SKU: {prod.sku}</p>
                            </td>
                            <td className="p-4 text-gray-600">{prod.proveedor}</td>
                            <td className="p-4 text-gray-600">
                              S/ {Number(prod.costo).toFixed(2)}
                            </td>
                            <td className="p-4 font-medium text-gray-900">
                              S/ {Number(prod.precio).toFixed(2)}
                            </td>
                            <td className="p-4">
                              <div className="flex items-center justify-between mb-1">
                                <span className={`text-xs font-bold ${stockTextColor}`}>
                                  {prod.stock} uds
                                </span>
                                <span className="text-[10px] text-gray-400">
                                  Min: {prod.minStock}
                                </span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-1.5">
                                <div
                                  className={`${barColor} h-1.5 rounded-full`}
                                  style={{ width: `${percent}%` }}
                                ></div>
                              </div>
                            </td>
                            <td className="p-4">{badge}</td>
                            <td className="p-4 text-right">
                              <div className="flex items-center justify-end space-x-1">
                                <button
                                  onClick={() => openEditProductoModal(prod)}
                                  className="p-1.5 text-gray-400 hover:text-panda-blue hover:bg-blue-50 rounded-lg transition-colors"
                                  title="Editar producto"
                                >
                                  <i className="ph ph-pencil-simple text-lg"></i>
                                </button>
                                <button
                                  onClick={() => toggleArchiveProducto(prod)}
                                  className={`p-1.5 rounded-lg transition-colors ${
                                    isArchived
                                      ? 'text-blue-500 hover:text-blue-700 hover:bg-blue-50'
                                      : 'text-gray-400 hover:text-amber-600 hover:bg-amber-50'
                                  }`}
                                  title={isArchived ? 'Restaurar producto' : 'Archivar producto'}
                                >
                                  <i
                                    className={`ph ${
                                      isArchived ? 'ph-arrow-counter-clockwise' : 'ph-archive'
                                    } text-lg`}
                                  ></i>
                                </button>
                                <button
                                  onClick={() => setDeleteTargetProducto(prod)}
                                  className="p-1.5 text-gray-400 hover:text-panda-red hover:bg-red-50 rounded-lg transition-colors"
                                  title="Eliminar producto"
                                >
                                  <i className="ph ph-trash text-lg"></i>
                                </button>
                              </div>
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

          {/* VISTA 5: CIERRE DE CAJA MAESTRO */}
          {activeView === 'caja' && (
            <div className="admin-view space-y-6 block animate-fade-in">
              <div className="bg-panda-blue text-white rounded-xl p-5 sm:p-6 shadow-md shadow-panda-blue/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold">
                    Cierres de Caja Pendientes de Auditoría
                  </h2>
                  <p className="text-blue-100 text-xs sm:text-sm mt-1">
                    Revisa las diferencias declaradas por los recepcionistas antes de aprobar.
                  </p>
                </div>
                <i className="ph ph-shield-check text-4xl sm:text-5xl opacity-80 self-end sm:self-auto flex-shrink-0"></i>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left border-collapse min-w-[620px]">
                    <thead>
                      <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                        <th className="p-4 font-semibold">Fecha y Turno</th>
                        <th className="p-4 font-semibold">Responsable</th>
                        <th className="p-4 font-semibold">Sistema (Esperado)</th>
                        <th className="p-4 font-semibold">Caja (Real)</th>
                        <th className="p-4 font-semibold">Diferencia</th>
                        <th className="p-4 font-semibold text-right">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm divide-y divide-gray-100">
                      {cajas.map((c) => (
                        <tr
                          key={c.id}
                          className={`hover:bg-gray-50 transition-colors ${
                            c.diferencia < 0 ? 'bg-red-50/20' : ''
                          }`}
                        >
                          <td className="p-4">
                            <p className="font-bold text-gray-900">{c.fecha}</p>
                            <p className="text-xs text-gray-500">{c.turno}</p>
                          </td>
                          <td className="p-4 text-gray-600">{c.responsable}</td>
                          <td className="p-4 text-gray-600">S/ {c.esperado.toFixed(2)}</td>
                          <td className="p-4 font-medium text-gray-900">S/ {c.real.toFixed(2)}</td>
                          <td className="p-4">
                            {c.diferencia === 0 ? (
                              <span className="text-green-600 font-bold">S/ 0.00</span>
                            ) : (
                              <span className="text-panda-red font-bold">
                                - S/ {Math.abs(c.diferencia).toFixed(2)}
                              </span>
                            )}
                          </td>
                          <td className="p-4 text-right">
                            {c.diferencia === 0 ? (
                              <button
                                onClick={() => {
                                  setCajas((prev) => prev.filter((item) => item.id !== c.id));
                                  triggerToast(
                                    'Cierre Aprobado',
                                    `Se aprobó el cierre de caja de ${c.responsable}.`
                                  );
                                }}
                                className="bg-green-100 hover:bg-green-200 text-green-700 px-3 py-1.5 rounded text-xs font-bold transition-colors"
                              >
                                Aprobar
                              </button>
                            ) : (
                              <button
                                onClick={() =>
                                  triggerToast(
                                    'Auditoría en Revisión',
                                    `Se notificó a ${c.responsable} por la diferencia de S/ ${Math.abs(
                                      c.diferencia
                                    ).toFixed(2)}.`
                                  )
                                }
                                className="bg-panda-red hover:bg-panda-redHover text-white px-3 py-1.5 rounded text-xs font-bold transition-colors"
                              >
                                Revisar
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VISTA 6: AJUSTES TÉCNICOS */}
          {activeView === 'ajustes' && (
            <div className="admin-view space-y-6 block animate-fade-in">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                {/* Tarjeta Tema y Apariencia */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 sm:p-6 lg:col-span-2">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
                    <div className="flex items-center">
                      <div
                        className={
                          isDark
                            ? 'w-10 h-10 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center text-xl mr-3'
                            : 'w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center text-xl mr-3'
                        }
                      >
                        <i className={isDark ? 'ph-fill ph-moon text-2xl' : 'ph ph-sun text-2xl'}></i>
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-bold text-gray-900">
                          Tema y Apariencia del Sistema
                        </h3>
                        <p className="text-xs text-gray-500">
                          Alterna la interfaz entre Modo Claro y Modo Oscuro
                        </p>
                      </div>
                    </div>
                    <span
                      className={
                        isDark
                          ? 'px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30'
                          : 'px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200'
                      }
                    >
                      {isDark ? 'Modo Oscuro' : 'Modo Claro'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      onClick={() => applyTheme('light', true)}
                      className={
                        !isDark
                          ? 'flex-1 sm:flex-initial px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border border-gray-200 transition-all bg-panda-blue text-white shadow-sm'
                          : 'flex-1 sm:flex-initial px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 border border-gray-700 text-gray-400 hover:text-white transition-all'
                      }
                    >
                      <i className="ph ph-sun text-lg"></i>
                      <span>Modo Claro</span>
                    </button>
                    <button
                      onClick={() => applyTheme('dark', true)}
                      className={
                        isDark
                          ? 'flex-1 sm:flex-initial px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border border-blue-500/30 transition-all bg-panda-blue text-white shadow-sm'
                          : 'flex-1 sm:flex-initial px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all'
                      }
                    >
                      <i className="ph ph-moon text-lg"></i>
                      <span>Modo Oscuro</span>
                    </button>
                  </div>
                </div>

                {/* Tarjeta APIs Pagos */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 sm:p-6">
                  <div className="flex items-center mb-5">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 text-panda-blue flex items-center justify-center text-xl mr-3">
                      <i className="ph ph-credit-card"></i>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-gray-900">
                      Pasarelas de Pago
                    </h3>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                        Stripe API Key (Producción)
                      </label>
                      <input
                        type="password"
                        value={stripeKey}
                        onChange={(e) => setStripeKey(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs sm:text-sm text-gray-700 font-mono focus:border-panda-blue outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                        PayPal Client ID
                      </label>
                      <input
                        type="text"
                        value={paypalClientId}
                        onChange={(e) => setPaypalClientId(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs sm:text-sm text-gray-700 font-mono focus:border-panda-blue outline-none transition-colors"
                      />
                    </div>
                    <button
                      onClick={() =>
                        triggerToast(
                          'Credenciales Guardadas',
                          'Las llaves de Stripe y PayPal se actualizaron correctamente.'
                        )
                      }
                      className="w-full mt-2 bg-gray-900 hover:bg-black text-white py-2.5 rounded-lg text-sm font-semibold transition-colors"
                    >
                      Guardar Credenciales
                    </button>
                  </div>
                </div>

                {/* Tarjeta Hardware Torniquetes */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 sm:p-6">
                  <div className="flex items-center mb-5">
                    <div className="w-10 h-10 rounded-lg bg-gray-100 text-gray-600 flex items-center justify-center text-xl mr-3">
                      <i className="ph ph-door"></i>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-gray-900">
                      Hardware &amp; Torniquetes
                    </h3>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                        IP Torniquete Principal (Entrada)
                      </label>
                      <div className="flex">
                        <input
                          type="text"
                          value={ipTorniquete}
                          onChange={(e) => setIpTorniquete(e.target.value)}
                          className="flex-1 min-w-0 bg-gray-50 border border-gray-200 rounded-l-lg p-2.5 text-xs sm:text-sm text-gray-700 font-mono focus:border-panda-blue outline-none"
                        />
                        <button
                          onClick={() =>
                            triggerToast(
                              'Ping Exitoso',
                              `Torniquete en ${ipTorniquete} respondió en 4ms.`
                            )
                          }
                          className="bg-gray-200 px-4 rounded-r-lg border-y border-r border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-300 transition-colors"
                        >
                          Ping
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3.5 bg-gray-50 rounded-lg border border-gray-100">
                      <div>
                        <p className="text-sm font-bold text-gray-900">Bloqueo Automático</p>
                        <p className="text-xs text-gray-500">Si miembro debe pago</p>
                      </div>
                      <div className="relative inline-block w-10 mr-1 align-middle select-none transition duration-200 ease-in">
                        <input
                          type="checkbox"
                          id="toggle1"
                          checked={bloqueoAuto}
                          onChange={(e) => setBloqueoAuto(e.target.checked)}
                          className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 appearance-none cursor-pointer"
                        />
                        <label
                          htmlFor="toggle1"
                          className="toggle-label block overflow-hidden h-5 rounded-full bg-gray-300 cursor-pointer"
                        ></label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tarjeta Notificaciones */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 sm:p-6 lg:col-span-2">
                  <div className="flex items-center mb-5">
                    <div className="w-10 h-10 rounded-lg bg-green-50 text-green-600 flex items-center justify-center text-xl mr-3">
                      <i className="ph ph-whatsapp-logo"></i>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-gray-900">
                      Automatización WhatsApp / Email
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div className="pr-2">
                        <p className="text-sm font-bold text-gray-900">
                          Recordatorio de Cobro (WSP)
                        </p>
                        <p className="text-xs text-gray-500">Enviar 3 días antes de vencimiento</p>
                      </div>
                      <div className="relative inline-block w-10 flex-shrink-0 align-middle select-none">
                        <input
                          type="checkbox"
                          id="toggle2"
                          checked={recordatorioWsp}
                          onChange={(e) => setRecordatorioWsp(e.target.checked)}
                          className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 appearance-none cursor-pointer"
                        />
                        <label
                          htmlFor="toggle2"
                          className="toggle-label block overflow-hidden h-5 rounded-full bg-gray-300 cursor-pointer"
                        ></label>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div className="pr-2">
                        <p className="text-sm font-bold text-gray-900">Alerta Cumpleaños (Email)</p>
                        <p className="text-xs text-gray-500">Con cupón del 10% en tienda</p>
                      </div>
                      <div className="relative inline-block w-10 flex-shrink-0 align-middle select-none">
                        <input
                          type="checkbox"
                          id="toggle3"
                          checked={alertaCumple}
                          onChange={(e) => setAlertaCumple(e.target.checked)}
                          className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 appearance-none cursor-pointer"
                        />
                        <label
                          htmlFor="toggle3"
                          className="toggle-label block overflow-hidden h-5 rounded-full bg-gray-300 cursor-pointer"
                        ></label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Modal Formulario de Nuevo / Editar Plan (Conectado a BD pandafitnessv2) */}
      {planModalOpen && (
        <div
          id="modal-nuevo-plan"
          onClick={(e) => {
            if (e.target === e.currentTarget && !guardandoPlan) setPlanModalOpen(false);
          }}
          className="fixed inset-0 z-50 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-100 flex flex-col max-h-[90vh] transform transition-all">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white flex-shrink-0">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-panda-blue flex items-center justify-center text-xl font-bold flex-shrink-0">
                  <i className="ph ph-ticket"></i>
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-gray-900">
                    {editingPlanId !== null ? 'Editar Plan' : 'Crear Nuevo Plan'}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {editingPlanId !== null
                      ? `Modificando en base de datos: ${planForm.nombre}`
                      : 'Configura y guarda el plan en la base de datos'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={guardandoPlan}
                onClick={() => setPlanModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-50"
                aria-label="Cerrar modal"
              >
                <i className="ph ph-x text-xl"></i>
              </button>
            </div>

            <form onSubmit={handlePlanSubmit} className="overflow-y-auto p-6 space-y-4 no-scrollbar">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Nombre del Plan <span className="text-panda-red">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={planForm.nombre}
                  onChange={(e) => setPlanForm({ ...planForm, nombre: e.target.value })}
                  placeholder="Ej. Plan Pro Panda Anual"
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    Duración (en días) <span className="text-panda-red">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      step="1"
                      required
                      value={planForm.duracion_dias}
                      onChange={(e) => setPlanForm({ ...planForm, duracion_dias: e.target.value })}
                      placeholder="Ej. 30"
                      className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg pr-14 p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                    />
                    <span className="absolute right-3.5 top-2.5 text-xs font-semibold text-gray-400 select-none pointer-events-none">
                      Días
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    Precio (S/) <span className="text-panda-red">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs font-bold text-gray-400">
                      S/
                    </span>
                    <input
                      type="number"
                      step="0.50"
                      min="0"
                      required
                      value={planForm.precio}
                      onChange={(e) => setPlanForm({ ...planForm, precio: e.target.value })}
                      placeholder="129.00"
                      className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg pl-8 p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Descripción <span className="text-gray-400 font-normal lowercase">(opcional)</span>
                </label>
                <textarea
                  rows="3"
                  value={planForm.descripcion}
                  onChange={(e) => setPlanForm({ ...planForm, descripcion: e.target.value })}
                  placeholder="Ej. Acceso Total 24/7 con todas las áreas incluidas, sala de musculación y clases grupales."
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all resize-none"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Estado del Plan
                </label>
                <select
                  value={planForm.activo ? '1' : '0'}
                  onChange={(e) => setPlanForm({ ...planForm, activo: e.target.value === '1' })}
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all cursor-pointer"
                >
                  <option value="1">Activo (Visible y disponible para venta/asignación)</option>
                  <option value="0">Inactivo (Desactivado / Pausado)</option>
                </select>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  disabled={guardandoPlan}
                  onClick={() => setPlanModalOpen(false)}
                  className="px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardandoPlan}
                  className="bg-panda-blue hover:bg-panda-blueHover disabled:opacity-60 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center shadow-md shadow-panda-blue/20"
                >
                  {guardandoPlan ? (
                    <>
                      <i className="ph ph-spinner animate-spin font-bold mr-2"></i>
                      <span>Guardando...</span>
                    </>
                  ) : (
                    <>
                      <i className="ph ph-check font-bold mr-2"></i>
                      <span>
                        {editingPlanId !== null ? 'Guardar Cambios' : 'Confirmar y Guardar'}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Formulario Añadir / Editar Personal (Con botón Consultar DNI Decolecta y guardado en BD) */}
      {personalModalOpen && (
        <div
          id="modal-personal"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPersonalModalOpen(false);
          }}
          className="fixed inset-0 z-50 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-100 flex flex-col max-h-[90vh] transform transition-all">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white flex-shrink-0">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center text-xl font-bold flex-shrink-0">
                  <i className="ph ph-user-plus"></i>
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-gray-900">
                    {editingPersonalId !== null ? 'Editar Usuario' : 'Añadir Nuevo Usuario'}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {editingPersonalId !== null
                      ? `Modificando datos de: ${personalForm.nombre} ${personalForm.apellido}`
                      : 'Consulta RENIEC por DNI y registra al personal en la base de datos'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPersonalModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                aria-label="Cerrar modal"
              >
                <i className="ph ph-x text-xl"></i>
              </button>
            </div>

            <form
              onSubmit={handlePersonalSubmit}
              className="overflow-y-auto p-6 space-y-4 no-scrollbar"
            >
              {/* Fila 1: DNI / Documento * + Botón Consultar DNI (Diseño idéntico a la imagen) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  DNI / Documento <span className="text-panda-red">*</span>
                </label>
                <div className="flex items-stretch gap-3">
                  <input
                    type="text"
                    required
                    maxLength={8}
                    value={personalForm.dni}
                    onChange={(e) => {
                      const soloNumeros = e.target.value.replace(/\D/g, '').slice(0, 8);
                      setPersonalForm({ ...personalForm, dni: soloNumeros });
                    }}
                    placeholder="8 dígitos"
                    className="flex-1 bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={handleConsultarDni}
                    disabled={consultandoDni}
                    className="bg-panda-blue hover:bg-panda-blueHover text-white font-bold text-sm px-5 py-2.5 rounded-xl shadow-md shadow-panda-blue/20 transition-all flex items-center justify-center whitespace-nowrap disabled:opacity-60"
                  >
                    {consultandoDni ? 'Consultando...' : 'Consultar DNI'}
                  </button>
                </div>
              </div>

              {/* Fila 2: Nombres* y Apellidos* autocompletados desde Decolecta */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Nombres<span className="text-panda-red">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={personalForm.nombre}
                    onChange={(e) => setPersonalForm({ ...personalForm, nombre: e.target.value })}
                    placeholder="Ej: Diego"
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Apellidos<span className="text-panda-red">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={personalForm.apellido}
                    onChange={(e) => setPersonalForm({ ...personalForm, apellido: e.target.value })}
                    placeholder="Ej: Salazar Rivera"
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                  />
                </div>
              </div>

              {/* Fila 3: Email y Contraseña */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Email <span className="text-panda-red">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={personalForm.email}
                    onChange={(e) => setPersonalForm({ ...personalForm, email: e.target.value })}
                    placeholder="usuario@pandafitness.com"
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Contraseña{' '}
                    {editingPersonalId === null ? (
                      <span className="text-panda-red">*</span>
                    ) : (
                      <span className="text-gray-400 font-normal">(opcional)</span>
                    )}
                  </label>
                  <input
                    type="password"
                    required={editingPersonalId === null}
                    value={personalForm.password}
                    onChange={(e) => setPersonalForm({ ...personalForm, password: e.target.value })}
                    placeholder={editingPersonalId === null ? '••••••••' : 'Dejar vacío para mantener'}
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                  />
                </div>
              </div>

              {/* Fila 4: Teléfono y Rol (Recepcionista, Entrenador) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Teléfono
                  </label>
                  <input
                    type="text"
                    maxLength={15}
                    value={personalForm.telefono}
                    onChange={(e) => setPersonalForm({ ...personalForm, telefono: e.target.value })}
                    placeholder="Ej: 987654321"
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Rol <span className="text-panda-red">*</span>
                  </label>
                  <select
                    required
                    value={personalForm.rol}
                    onChange={(e) => setPersonalForm({ ...personalForm, rol: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all cursor-pointer"
                  >
                    <option value="recepcionista">Recepcionista</option>
                    <option value="entrenador">Entrenador</option>
                    {editingPersonalId !== null && personalForm.rol === 'administrador' && (
                      <option value="administrador">Administrador</option>
                    )}
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setPersonalModalOpen(false)}
                  className="px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardandoPersonal}
                  className="bg-panda-blue hover:bg-panda-blueHover text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center shadow-md shadow-panda-blue/20 disabled:opacity-60"
                >
                  <i className="ph ph-check font-bold mr-2"></i>
                  <span>
                    {guardandoPersonal
                      ? 'Guardando...'
                      : editingPersonalId !== null
                      ? 'Guardar Cambios'
                      : 'Guardar Usuario'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Ver Más: Detalle del Personal */}
      {detailPersonal && (
        <div
          id="modal-detalle-personal"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailPersonal(null);
          }}
          className="fixed inset-0 z-50 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
        >
          {(() => {
            const cfg = ROLE_CONFIG[detailPersonal.rol] || ROLE_CONFIG.Recepcionista;
            const estadoClass =
              detailPersonal.estado === 'Activo'
                ? 'bg-green-100 text-green-700'
                : 'bg-gray-200 text-gray-600';

            return (
              <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-100 flex flex-col max-h-[90vh] transform transition-all">
                <div className="px-6 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white flex items-center justify-between flex-shrink-0">
                  <div className="flex items-center space-x-4 min-w-0">
                    <div
                      className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-2xl flex-shrink-0 ${cfg.avatarBg} shadow-sm`}
                    >
                      <i className={`ph ${cfg.icon}`}></i>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center space-x-2">
                        <h3 className="text-lg font-bold text-gray-900 truncate">
                          {detailPersonal.nombreCompleto}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${estadoClass}`}
                        >
                          {detailPersonal.estado}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2 mt-1">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${cfg.badgeClass}`}
                        >
                          {detailPersonal.rol}
                        </span>
                        <span className="text-xs text-gray-400">
                          Registro: {detailPersonal.fechaRegistro}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDetailPersonal(null)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                    aria-label="Cerrar modal"
                  >
                    <i className="ph ph-x text-xl"></i>
                  </button>
                </div>

                <div className="overflow-y-auto p-6 space-y-4 no-scrollbar">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100">
                      <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                        DNI / Documento
                      </p>
                      <p className="text-sm font-bold text-gray-900 mt-0.5 font-mono">
                        {detailPersonal.dni || 'No registrado'}
                      </p>
                    </div>
                    <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100">
                      <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                        ID en Base de Datos
                      </p>
                      <p className="text-sm font-bold text-gray-900 mt-0.5">
                        #{detailPersonal.id}
                      </p>
                    </div>
                    <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100">
                      <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                        Correo Electrónico
                      </p>
                      <p className="text-sm font-semibold text-gray-800 mt-0.5 truncate">
                        {detailPersonal.email}
                      </p>
                    </div>
                    <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100">
                      <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                        Teléfono / WhatsApp
                      </p>
                      <p className="text-sm font-semibold text-gray-800 mt-0.5">
                        {detailPersonal.telefono}
                      </p>
                    </div>
                  </div>

                  <div className="bg-blue-50/60 p-3.5 rounded-xl border border-blue-100">
                    <div className="flex items-center space-x-2 text-panda-blue mb-1">
                      <i className="ph ph-shield-check text-base"></i>
                      <p className="text-xs font-bold uppercase tracking-wider">
                        Permisos en el Sistema
                      </p>
                    </div>
                    <p className="text-xs text-gray-600">{cfg.permisos}</p>
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setDetailPersonal(null)}
                    className="px-4 py-2 rounded-lg text-xs sm:text-sm font-medium text-gray-600 hover:bg-gray-200 transition-colors"
                  >
                    Cerrar
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditPersonalModal(detailPersonal)}
                    className="bg-panda-blue hover:bg-panda-blueHover text-white px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center shadow-md shadow-panda-blue/20"
                  >
                    <i className="ph ph-pencil-simple font-bold mr-1.5"></i> Editar Información
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Modal Formulario de Nuevo / Editar Producto */}
      {productoModalOpen && (
        <div
          id="modal-producto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setProductoModalOpen(false);
          }}
          className="fixed inset-0 z-50 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-100 flex flex-col max-h-[90vh] transform transition-all">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white flex-shrink-0">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-panda-blue flex items-center justify-center text-xl font-bold flex-shrink-0">
                  <i className="ph ph-package"></i>
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-gray-900">
                    {editingProductoId !== null ? 'Editar Producto' : 'Agregar Nuevo Producto'}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {editingProductoId !== null
                      ? `Modificando: ${productoForm.nombre}`
                      : 'Registra un nuevo ítem o suplemento en el catálogo'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setProductoModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                aria-label="Cerrar modal"
              >
                <i className="ph ph-x text-xl"></i>
              </button>
            </div>

            <form
              onSubmit={handleProductoSubmit}
              className="overflow-y-auto p-6 space-y-4 no-scrollbar"
            >
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Nombre del Producto <span className="text-panda-red">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={productoForm.nombre}
                  onChange={(e) => setProductoForm({ ...productoForm, nombre: e.target.value })}
                  placeholder="Ej. Proteína Whey 2kg, BCAA 500g"
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    Código / SKU <span className="text-panda-red">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={productoForm.sku}
                    onChange={(e) => setProductoForm({ ...productoForm, sku: e.target.value })}
                    placeholder="Ej. SUP-WH-001"
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    Proveedor <span className="text-panda-red">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={productoForm.proveedor}
                    onChange={(e) => setProductoForm({ ...productoForm, proveedor: e.target.value })}
                    placeholder="Ej. NutriCorp Perú"
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    Costo de Compra (S/) <span className="text-panda-red">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs font-bold text-gray-400">
                      S/
                    </span>
                    <input
                      type="number"
                      step="0.10"
                      min="0"
                      required
                      value={productoForm.costo}
                      onChange={(e) => setProductoForm({ ...productoForm, costo: e.target.value })}
                      placeholder="120.00"
                      className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg pl-8 p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    Precio de Venta (S/) <span className="text-panda-red">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs font-bold text-gray-400">
                      S/
                    </span>
                    <input
                      type="number"
                      step="0.10"
                      min="0"
                      required
                      value={productoForm.precio}
                      onChange={(e) => setProductoForm({ ...productoForm, precio: e.target.value })}
                      placeholder="180.00"
                      className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg pl-8 p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    Stock Actual <span className="text-panda-red">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={productoForm.stock}
                    onChange={(e) => setProductoForm({ ...productoForm, stock: e.target.value })}
                    placeholder="45"
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    Stock Mínimo <span className="text-panda-red">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={productoForm.minStock}
                    onChange={(e) => setProductoForm({ ...productoForm, minStock: e.target.value })}
                    placeholder="10"
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    Estado
                  </label>
                  <select
                    value={productoForm.estado}
                    onChange={(e) => setProductoForm({ ...productoForm, estado: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-panda-blue/20 focus:border-panda-blue outline-none transition-all cursor-pointer"
                  >
                    <option value="Auto">Automático</option>
                    <option value="Óptimo">Óptimo</option>
                    <option value="Stock Bajo">Stock Bajo</option>
                    <option value="Agotado">Agotado</option>
                    <option value="Archivado">Archivado</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setProductoModalOpen(false)}
                  className="px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-panda-blue hover:bg-panda-blueHover text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center shadow-md shadow-panda-blue/20"
                >
                  <i className="ph ph-check font-bold mr-2"></i>
                  <span>
                    {editingProductoId !== null ? 'Guardar Cambios' : 'Guardar Producto'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Confirmación para Eliminar Producto */}
      {deleteTargetProducto && (
        <div
          id="modal-eliminar-producto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeleteTargetProducto(null);
          }}
          className="fixed inset-0 z-50 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-100 flex flex-col transform transition-all">
            <div className="p-6 text-center">
              <div className="w-14 h-14 rounded-full bg-red-100 text-panda-red flex items-center justify-center text-3xl mx-auto mb-4">
                <i className="ph ph-trash"></i>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">¿Eliminar Producto?</h3>
              <p className="text-sm text-gray-500 mb-6">
                ¿Estás seguro de que deseas eliminar permanentemente{' '}
                <strong className="text-gray-900 font-semibold">
                  {deleteTargetProducto.nombre}
                </strong>{' '}
                del inventario? Esta acción no se puede deshacer.
              </p>
              <div className="flex items-center justify-center space-x-3">
                <button
                  type="button"
                  onClick={() => setDeleteTargetProducto(null)}
                  className="flex-1 px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 border border-gray-200 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={confirmDeleteProducto}
                  className="flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold bg-panda-red hover:bg-panda-redHover text-white shadow-md shadow-panda-red/20 transition-all flex items-center justify-center"
                >
                  <i className="ph ph-trash mr-1.5 font-bold"></i> Eliminar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast de Notificación flotante */}
      <div
        className={`fixed bottom-6 right-6 z-50 flex items-center px-4 py-3 bg-gray-900 text-white rounded-xl shadow-2xl space-x-3 transition-all duration-300 transform border border-gray-800 ${
          toast.visible
            ? 'translate-y-0 opacity-100'
            : 'translate-y-20 opacity-0 pointer-events-none'
        }`}
      >
        <div
          className={`p-1.5 rounded-lg flex-shrink-0 ${
            toast.type === 'error'
              ? 'bg-red-500/20 text-red-400'
              : 'bg-green-500/20 text-green-400'
          }`}
        >
          <i
            className={`ph ${
              toast.type === 'error' ? 'ph-warning-circle' : 'ph-check-circle'
            } text-xl`}
          ></i>
        </div>
        <div>
          <p className="text-sm font-bold text-white">{toast.title}</p>
          <p className="text-xs text-gray-300">{toast.message}</p>
        </div>
      </div>
    </div>
  );
}
