import { z } from 'zod';

export const createSocioSchema = z.object({
    dni: z
        .string()
        .trim()
        .regex(/^\d{8}$/, 'El DNI debe tener exactamente 8 dígitos numéricos.'),
    nombre: z.string().trim().min(1, 'El nombre del socio es obligatorio.'),
    apellido: z.string().trim().min(1, 'El apellido del socio es obligatorio.'),
    telefono: z
        .string()
        .trim()
        .regex(
            /^9\d{8}$/,
            'El teléfono es obligatorio, debe empezar con 9 y tener exactamente 9 dígitos.'
        ),
    email: z
        .union([z.literal(''), z.string().trim().email('Ingresa un correo electrónico válido.')])
        .optional()
        .nullable()
        .transform((v) => (v && v.trim() ? v.trim().toLowerCase() : null)),
    plan_id: z.coerce.number().int().positive('Selecciona un plan válido.').optional(),
    plan: z.string().trim().optional(),
    metodoPago: z.string().trim().min(1).default('efectivo')
});

export const cobrarMembresiaSchema = z.object({
    socio_id: z.coerce.number().int().positive('Debes seleccionar un socio válido.'),
    plan_id: z.coerce.number().int().positive('Debes seleccionar un plan válido.'),
    metodoPago: z.string().trim().min(1).default('efectivo')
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
    cliente_id: z.coerce.number().int().positive().optional().nullable(),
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
