import { z } from 'zod';

export const loginSchema = z
    .object({
        dni: z.string().trim().min(1, 'Por favor, ingresa tu DNI.'),
        password: z.string().min(1).optional(),
        password_hash: z.string().min(1).optional()
    })
    .refine((data) => Boolean(data.password || data.password_hash), {
        message: 'Por favor, ingresa tu contraseña.',
        path: ['password']
    });
