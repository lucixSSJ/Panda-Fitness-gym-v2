export const ROLES = {
  ADMINISTRADOR: 'administrador',
  ENTRENADOR: 'entrenador',
  RECEPCIONISTA: 'recepcionista',
  SOCIO: 'socio'
};

export const ROLE_IDS = {
  1: ROLES.ADMINISTRADOR,
  2: ROLES.ENTRENADOR,
  3: ROLES.RECEPCIONISTA,
  4: ROLES.SOCIO
};

export const ROLE_ROUTES = {
  [ROLES.ADMINISTRADOR]: '/admin',
  [ROLES.ENTRENADOR]: '/entrenador',
  [ROLES.RECEPCIONISTA]: '/recepcion',
  [ROLES.SOCIO]: '/socio'
};

export const ROLE_PERMISSIONS = {
  [ROLES.ADMINISTRADOR]: [
    'dashboard:read',
    'planes:read',
    'planes:write',
    'personal:read',
    'personal:write',
    'inventario:read',
    'inventario:write',
    'caja:read',
    'caja:audit',
    'ajustes:read',
    'ajustes:write',
    'socios:read',
    'socios:write',
    'asistencias:read',
    'asistencias:write'
  ],
  [ROLES.RECEPCIONISTA]: [
    'caja:open',
    'caja:close',
    'ventas:pos',
    'socios:read',
    'socios:write',
    'membresias:assign',
    'pagos:create',
    'asistencias:read',
    'asistencias:write',
    'inventario:read'
  ],
  [ROLES.ENTRENADOR]: [
    'asistencias:read',
    'aforo:read',
    'socios:read',
    'rutinas:read',
    'rutinas:write'
  ],
  [ROLES.SOCIO]: [
    'perfil:read',
    'membresia:read',
    'rutinas:read',
    'asistencias:own',
    'clases:read',
    'reservas:write',
    'pagos:read'
  ]
};

export function normalizeRole(user) {
  if (!user) return null;
  if (user.rol) return String(user.rol).toLowerCase();
  if (user.rol_id && ROLE_IDS[user.rol_id]) return ROLE_IDS[user.rol_id];
  return null;
}

export function getRouteForUser(user) {
  const role = normalizeRole(user);
  return ROLE_ROUTES[role] || '/';
}

export function saveSession(token, user) {
  if (token) {
    localStorage.setItem('panda_token', token);
  }
  if (user) {
    localStorage.setItem('panda_user', JSON.stringify(user));
  }
}

export function getSessionUser() {
  try {
    const raw = localStorage.getItem('panda_user');
    const token = localStorage.getItem('panda_token');
    if (!raw || !token) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem('panda_token');
  localStorage.removeItem('panda_user');
}

export function hasRole(user, allowedRoles = []) {
  const role = normalizeRole(user);
  if (!role) return false;
  return allowedRoles.map((r) => String(r).toLowerCase()).includes(role);
}

export function hasRoleId(user, allowedRoleIds = []) {
  if (!user || user.rol_id === undefined || user.rol_id === null) return false;
  const numericRolId = Number(user.rol_id);
  return allowedRoleIds.map((id) => Number(id)).includes(numericRolId);
}

export function hasPermission(user, permission) {
  const role = normalizeRole(user);
  if (!role) return false;
  const perms = user?.permisos || ROLE_PERMISSIONS[role] || [];
  return perms.includes(permission);
}

