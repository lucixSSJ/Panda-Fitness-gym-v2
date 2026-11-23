export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_REGEX = /^9\d{8}$/;

export function validateEmail(email) {
  const value = String(email || '').trim();
  if (!value) {
    return { valid: false, message: 'El correo electrónico es obligatorio.' };
  }
  if (!EMAIL_REGEX.test(value)) {
    return { valid: false, message: 'Ingresa un correo electrónico válido (ej: usuario@dominio.com).' };
  }
  return { valid: true, message: 'Correo electrónico válido.' };
}

export function getPasswordChecks(password) {
  const value = String(password || '');
  return {
    minLength: value.length >= 8,
    hasUpper: /[A-Z]/.test(value),
    hasLower: /[a-z]/.test(value),
    hasNumber: /[0-9]/.test(value),
    hasSymbol: /[^A-Za-z0-9\s]/.test(value),
    noEdgeSpaces: value.length > 0 && value === value.trim()
  };
}

export function validatePassword(password, { required = true } = {}) {
  const value = String(password || '');

  if (!value) {
    if (!required) return { valid: true, message: '' };
    return { valid: false, message: 'La contraseña es obligatoria.' };
  }

  const checks = getPasswordChecks(value);

  if (!checks.noEdgeSpaces) {
    return {
      valid: false,
      message: 'La contraseña no puede tener espacios en blanco al principio ni al final.'
    };
  }
  if (!checks.minLength) {
    return { valid: false, message: 'La contraseña debe tener al menos 8 caracteres.' };
  }
  if (!checks.hasUpper) {
    return { valid: false, message: 'La contraseña debe incluir al menos una letra mayúscula.' };
  }
  if (!checks.hasLower) {
    return { valid: false, message: 'La contraseña debe incluir al menos una letra minúscula.' };
  }
  if (!checks.hasNumber) {
    return { valid: false, message: 'La contraseña debe incluir al menos un número.' };
  }
  if (!checks.hasSymbol) {
    return { valid: false, message: 'La contraseña debe incluir al menos un símbolo especial.' };
  }

  return { valid: true, message: 'Contraseña segura.' };
}

export function validatePhone(phone) {
  const value = String(phone || '');
  if (!value) {
    return { valid: false, message: 'El teléfono es obligatorio.' };
  }
  if (!/^\d+$/.test(value)) {
    return { valid: false, message: 'El teléfono solo debe contener números.' };
  }
  if (!value.startsWith('9')) {
    return { valid: false, message: 'El teléfono debe empezar con el número 9.' };
  }
  if (value.length !== 9) {
    return {
      valid: false,
      message: `El teléfono debe tener exactamente 9 dígitos (${value.length}/9).`
    };
  }
  return { valid: true, message: 'Teléfono válido.' };
}
