import { z } from 'zod';

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const clasesQuerySchema = z.object({
    fecha: z
        .string()
        .regex(isoDateRegex, 'La fecha debe tener formato YYYY-MM-DD.')
        .optional()
});

export const reservarClaseSchema = z.object({
    clase_id: z.coerce.number().int().positive('Debes seleccionar una clase válida.'),
    fecha_clase: z
        .string()
        .regex(isoDateRegex, 'La fecha de la clase debe tener formato YYYY-MM-DD.')
});

export const reservaIdParamSchema = z.object({
    id: z.coerce.number().int().positive('ID de reserva inválido.')
});
