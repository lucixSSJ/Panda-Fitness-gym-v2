import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from './AppError.js';

export function generateToken(payload, expiresIn = env.JWT_EXPIRES_IN) {
    return jwt.sign(payload, env.JWT_SECRET, {
        algorithm: 'HS256',
        expiresIn
    });
}

export function verifyJwt(token) {
    if (!token || typeof token !== 'string') {
        throw new AppError('Token inválido.', 401, 'AUTH_INVALID_TOKEN');
    }

    try {
        return jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            throw new AppError(
                'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.',
                401,
                'AUTH_TOKEN_EXPIRED'
            );
        }
        throw new AppError(
            'Sesión inválida. Por favor, inicia sesión nuevamente.',
            401,
            'AUTH_INVALID_TOKEN'
        );
    }
}
