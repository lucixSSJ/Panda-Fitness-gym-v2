import crypto from 'crypto';

/**
 * Encripta (hashea) una contraseña en texto plano usando scrypt con salt aleatorio.
 * @param {string} plainPassword
 * @returns {string} Hash con formato $scrypt$<saltHex>$<hashHex>
 */
export function hashPassword(plainPassword) {
    const salt = crypto.randomBytes(16).toString('hex');
    const derivedKey = crypto.scryptSync(String(plainPassword), salt, 64).toString('hex');
    return `$scrypt$${salt}$${derivedKey}`;
}

/**
 * Verifica una contraseña en texto plano contra un hash $scrypt$ usando comparación en tiempo constante.
 * @param {string} plainPassword
 * @param {string} storedHash
 * @returns {boolean}
 */
export function verifyPassword(plainPassword, storedHash) {
    if (!plainPassword || !storedHash || typeof storedHash !== 'string') {
        return false;
    }

    if (!storedHash.startsWith('$scrypt$')) {
        return false;
    }

    const parts = storedHash.split('$');
    if (parts.length !== 4) return false;

    const [, , salt, keyHex] = parts;
    const keyBuffer = Buffer.from(keyHex, 'hex');
    const derivedBuffer = crypto.scryptSync(String(plainPassword), salt, 64);

    if (keyBuffer.length !== derivedBuffer.length) return false;
    return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
}
