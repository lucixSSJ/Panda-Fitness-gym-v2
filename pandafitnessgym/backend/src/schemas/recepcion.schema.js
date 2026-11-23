import { z } from 'zod';

export const createSocioSchema = z.object({
    dni: z.string().trim().min(1, 'El DNI del socio es obligatorio.'),
    nombre: z.string().trim().min(1, 'El nombre del socio es obligatorio.'),
    apellido: z
        .string()
        .optional()
        .transform((v) => (v && v.trim() ? v.trim() : 'Socio')),
    telefono: z
        .string()
        .optional()
        .nullable()
        .transform((v) => (v && v.trim() ? v.trim() : null)),
    email: z
        .string()
        .optional()
        .nullable()
        .transform((v) => (v && v.trim() ? v.trim().toLowerCase() : null)),
    plan: z.string().trim().optional().default('Plan Pro Panda')
});

export const registrarAsistenciaSchema = z
    .object({
        dni: z.string().trim().min(1).optional(),
        usuario_id: z.coerce.number().int().positive().optional()
    })
    .refine((data) => Boolean(data.dni || data.usuario_id), {
        message: 'Debes proporcionar un DNI o usuario_id para registrar asistencia.'
    });

const posItemSchema = z.object({
    id: z.union([z.number(), z.string()]).optional(),
    producto_id: z.coerce.number().int().positive().optional(),
    name: z.string().trim().optional(),
    cartName: z.string().trim().optional(),
    title: z.string().trim().optional(),
    price: z.coerce.number().min(0, 'Precio de ítem inválido.'),
    quantity: z.coerce.number().int().positive('La cantidad debe ser mayor a 0.').default(1),
    category: z.string().trim().default('producto')
});

export const cobroPosSchema = z.object({
    clienteNombre: z.string().trim().optional(),
    clienteDni: z.string().trim().optional(),
    metodoPago: z.string().trim().min(1).default('efectivo'),
    items: z.array(posItemSchema).min(1, 'El carrito está vacío.')
});

export const cerrarCajaSchema = z.object({
    montoFinalCalculado: z.coerce.number().min(0, 'Monto calculado inválido.'),
    montoFinalReal: z.coerce.number().min(0, 'Monto real inválido.'),
    observaciones: z.string().trim().optional()
});
