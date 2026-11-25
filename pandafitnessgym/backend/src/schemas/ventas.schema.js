import { z } from 'zod';

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

const optionalIsoDate = z
    .union([z.literal(''), z.string().regex(isoDateRegex, 'La fecha debe tener formato YYYY-MM-DD.')])
    .optional()
    .transform((v) => (v && v.trim() ? v.trim() : undefined));

export const ventasAdminQuerySchema = z.object({
    desde: optionalIsoDate,
    hasta: optionalIsoDate,
    metodoPago: z
        .enum(['todos', 'efectivo', 'tarjeta', 'digital'])
        .optional()
        .default('todos'),
    vendedorId: z
        .union([z.literal(''), z.literal('todos'), z.coerce.number().int().positive()])
        .optional()
        .transform((v) => (typeof v === 'number' ? v : undefined))
});

export const ventasRecepcionQuerySchema = z.object({
    rango: z.enum(['hoy', '7dias', '30dias']).optional().default('hoy'),
    metodoPago: z
        .enum(['todos', 'efectivo', 'tarjeta', 'digital'])
        .optional()
        .default('todos')
});
