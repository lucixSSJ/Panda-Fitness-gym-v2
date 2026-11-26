import { z } from 'zod';

export const checkInSchema = z
    .object({
        identificador: z.string().trim().min(1).max(100).optional(),
        dni: z.string().trim().min(1).max(20).optional(),
        usuario_id: z.coerce.number().int().positive().optional()
    })
    .refine((data) => Boolean(data.identificador || data.dni || data.usuario_id), {
        message: 'Debes proporcionar un DNI, código de socio o usuario_id para validar el acceso.'
    });

export const asistenciaIdParamSchema = z.object({
    id: z.coerce.number().int().positive('El ID de asistencia debe ser un entero positivo.')
});
