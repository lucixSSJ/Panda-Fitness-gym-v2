export const TRAINER_VIEW_TITLES = {
  buscar: 'Alumnos en Sala',
  rutinas: 'Biblioteca & Rutinas',
  agenda: 'Agenda & Clases',
  turno: 'Mi Turno'
};

export const MUSCLE_GROUPS = [
  { key: 'todos', label: 'Todos' },
  { key: 'pecho', label: 'Pecho' },
  { key: 'espalda', label: 'Espalda' },
  { key: 'piernas', label: 'Piernas' },
  { key: 'hombros', label: 'Hombros' },
  { key: 'brazos', label: 'Brazos' },
  { key: 'core', label: 'Core / Cardio' }
];

export const GROUP_VISUAL_CONFIG = {
  pecho: { bg: 'bg-red-50 text-panda-red border-red-100', icon: 'ph-barbell' },
  piernas: { bg: 'bg-blue-50 text-panda-blue border-blue-100', icon: 'ph-arrows-down-up' },
  espalda: { bg: 'bg-purple-50 text-purple-700 border-purple-100', icon: 'ph-arrows-in-cardinal' },
  hombros: { bg: 'bg-orange-50 text-orange-700 border-orange-100', icon: 'ph-arrow-up' },
  brazos: { bg: 'bg-green-50 text-green-700 border-green-100', icon: 'ph-hand-fist' },
  core: { bg: 'bg-teal-50 text-teal-700 border-teal-100', icon: 'ph-timer' }
};

export const INITIAL_CLASES_AGENDA = [
  {
    id: 1,
    horario: '07:00 AM - 08:00 AM',
    estado: 'Finalizada',
    titulo: 'Entrenamiento Funcional',
    sala: 'Sala de Clases A',
    detalle: '12/15 Asistentes marcados',
    destacada: false,
    tipo: 'grupal'
  },
  {
    id: 2,
    horario: '18:00 PM - 19:00 PM',
    estado: 'Próxima Clase',
    titulo: 'CrossFit WOD de Fuerza & Potencia',
    sala: 'Sala Principal',
    inscritos: 18,
    cupos: 20,
    destacada: true,
    tipo: 'grupal'
  },
  {
    id: 3,
    horario: '20:00 PM - 21:00 PM',
    estado: 'Personalizado',
    titulo: 'Sesión 1 a 1: Evaluación Técnica',
    sala: 'Zona Musculación / Racks',
    detalle: 'Enfoque: Pecho pesado & tríceps',
    destacada: false,
    tipo: 'personalizado'
  }
];

export const INITIAL_PASE_LISTA = [
  { id: 1, nombre: 'Ana Lucía Ríos', iniciales: 'AR', plan: 'Membresía Activa', presente: true, avatarBg: 'bg-purple-50 text-purple-700 border-purple-100' },
  { id: 2, nombre: 'Carlos Mendoza', iniciales: 'CM', plan: 'Plan Pro Panda', presente: true, avatarBg: 'bg-blue-50 text-panda-blue border-blue-100' },
  { id: 3, nombre: 'Marta Ruiz', iniciales: 'MR', plan: 'Membresía Activa', presente: false, avatarBg: 'bg-orange-50 text-orange-700 border-orange-100' }
];
