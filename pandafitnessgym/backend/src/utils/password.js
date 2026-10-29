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
 * Verifica si una contraseña en texto plano coincide con el password_hash almacenado.
 * Soporta hashes encriptados ($scrypt$...) y contraseñas iniciales del script SQL (ej. 'hash_aqui').
 * @param {string} plainPassword
 * @param {string} storedHash
 * @returns {boolean}
 */
export function verifyPassword(plainPassword, storedHash) {
    if (!plainPassword || !storedHash) return false;

    if (storedHash.startsWith('$scrypt$')) {
        const parts = storedHash.split('$');
        if (parts.length !== 4) return false;
        const [, , salt, keyHex] = parts;
        const keyBuffer = Buffer.from(keyHex, 'hex');
        const derivedBuffer = crypto.scryptSync(String(plainPassword), salt, 64);

        if (keyBuffer.length !== derivedBuffer.length) return false;
        return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
    }

    // Compatibilidad con el usuario inicial del script SQL ('hash_aqui')
    return storedHash === String(plainPassword);
}

