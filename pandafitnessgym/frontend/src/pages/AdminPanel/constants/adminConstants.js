export const VIEW_TITLES = {
  dashboard: 'Dashboard Financiero',
  planes: 'Gestor de Planes',
  clases: 'Clases Grupales',
  personal: 'Gestión de Personal',
  inventario: 'Control de Inventario',
  caja: 'Auditoría de Cajas',
  ajustes: 'Ajustes Técnicos'
};

export const ROLE_CONFIG = {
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

export const INITIAL_PLANES = [];

export const INITIAL_PRODUCTOS = [];

export const INITIAL_CAJAS = [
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

// Datos de prueba para boceto de Control de Aforo (sin conexión a BD)
export const INITIAL_SOCIOS_EN_SALA = [
  { id: 1, nombre: 'Carlos Mendoza', dni: '74125896', horaEntrada: '17:45', minutos: 75 },
  { id: 2, nombre: 'Lucía Fernández', dni: '71984523', horaEntrada: '17:52', minutos: 68 },
  { id: 3, nombre: 'Mateo Quispe', dni: '76543210', horaEntrada: '18:05', minutos: 55 },
  { id: 4, nombre: 'Valeria Paredes', dni: '70234561', horaEntrada: '18:12', minutos: 48 },
  { id: 5, nombre: 'Diego Salazar', dni: '73456789', horaEntrada: '18:20', minutos: 40 },
  { id: 6, nombre: 'Sofía Castro', dni: '75678912', horaEntrada: '18:25', minutos: 35 },
  { id: 7, nombre: 'Andrés Huamán', dni: '72345678', horaEntrada: '18:31', minutos: 29 },
  { id: 8, nombre: 'Camila Rojas', dni: '78912345', horaEntrada: '18:38', minutos: 22 },
  { id: 9, nombre: 'Sebastián Vargas', dni: '71239876', horaEntrada: '18:42', minutos: 18 },
  { id: 10, nombre: 'Mariana Silva', dni: '74561239', horaEntrada: '18:47', minutos: 13 },
  { id: 11, nombre: 'Jorge Flores', dni: '76123458', horaEntrada: '18:52', minutos: 8 },
  { id: 12, nombre: 'Paula Navarro', dni: '79876543', horaEntrada: '18:56', minutos: 4 }
];

