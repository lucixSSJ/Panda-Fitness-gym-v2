export function getAforoEstilo(porcentaje) {
  if (porcentaje >= 90) {
    return {
      label: porcentaje >= 100 ? 'Aforo Completo' : 'Crítico (Casi Lleno)',
      pillClass: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100',
      pingClass: 'bg-red-400',
      dotClass: 'bg-red-500',
      badgeClass: 'bg-red-100 text-red-700',
      libresClass: 'text-red-600'
    };
  }
  if (porcentaje >= 70) {
    return {
      label: 'Moderado - Alto',
      pillClass: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100',
      pingClass: 'bg-amber-400',
      dotClass: 'bg-amber-500',
      badgeClass: 'bg-amber-100 text-amber-700',
      libresClass: 'text-amber-600'
    };
  }
  return {
    label: 'Normal',
    pillClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
    pingClass: 'bg-emerald-400',
    dotClass: 'bg-emerald-500',
    badgeClass: 'bg-emerald-100 text-emerald-700',
    libresClass: 'text-emerald-600'
  };
}

export function formatRoleName(rolStr) {
  if (!rolStr) return 'Recepcionista';
  const clean = String(rolStr).trim().toLowerCase();
  if (clean === 'administrador') return 'Administrador';
  if (clean === 'entrenador') return 'Entrenador';
  if (clean === 'recepcionista') return 'Recepcionista';
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

export function mapDbUserToCard(u) {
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

