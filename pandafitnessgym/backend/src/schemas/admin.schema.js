import { z } from 'zod';

const numericIdParam = z.object({
    id: z.coerce.number().int().positive('ID inválido.')
});

export const dniParamSchema = z.object({
    dni: z
        .string()
        .trim()
        .regex(/^\d{8}$/, 'El DNI debe tener exactamente 8 dígitos numéricos.')
});

export const idParamSchema = numericIdParam;

const activoSchema = z
    .union([z.boolean(), z.number(), z.string()])
    .optional()
    .transform((val) => {
        if (val === undefined) return undefined;
        if (val === false || val === 'false' || val === 0 || val === '0' || val === 'Inactivo') {
            return 0;
        }
        return 1;
    });

const booleanFlagSchema = z
    .union([z.boolean(), z.number(), z.string()])
    .optional()
    .transform((val) => val === true || val === 'true' || val === 1 || val === '1');

export const createPlanSchema = z.object({
    nombre: z.string().trim().min(1, 'El nombre del plan es requerido.'),
    duracion_dias: z.coerce
        .number()
        .int('La duración debe ser un número entero.')
        .positive('La duración debe ser un número entero mayor a 0 días.'),
    precio: z.coerce
        .number()
        .min(0, 'El precio debe ser un número válido mayor o igual a 0.'),
    descripcion: z
        .string()
        .optional()
        .transform((v) => (v ? v.trim() : '')),
    activo: activoSchema.transform((v) => (v === undefined ? 1 : v))
});

export const updatePlanSchema = z.object({
    nombre: z.string().trim().min(1, 'El nombre del plan no puede estar vacío.').optional(),
    duracion_dias: z.coerce
        .number()
        .int('La duración debe ser un número entero.')
        .positive('La duración debe ser un número entero mayor a 0 días.')
        .optional(),
    precio: z.coerce
        .number()
        .min(0, 'El precio debe ser un número válido mayor o igual a 0.')
        .optional(),
    descripcion: z
        .string()
        .optional()
        .transform((v) => (v !== undefined ? v.trim() : undefined)),
    activo: activoSchema
});

const strongPasswordSchema = z
    .string()
    .refine((val) => val === val.trim(), {
        message: 'La contraseña no puede tener espacios en blanco al principio ni al final.'
    })
    .min(8, 'La contraseña debe tener al menos 8 caracteres.')
    .regex(/[A-Z]/, 'La contraseña debe incluir al menos una letra mayúscula.')
    .regex(/[a-z]/, 'La contraseña debe incluir al menos una letra minúscula.')
    .regex(/[0-9]/, 'La contraseña debe incluir al menos un número.')
    .regex(/[^A-Za-z0-9\s]/, 'La contraseña debe incluir al menos un símbolo especial.');

const peruPhoneSchema = z
    .string()
    .trim()
    .regex(/^9\d{8}$/, 'El teléfono es obligatorio, debe empezar con 9 y tener exactamente 9 dígitos.');

export const createPersonalSchema = z
    .object({
        dni: z
            .string()
            .trim()
            .regex(/^\d{8}$/, 'El DNI debe tener exactamente 8 dígitos numéricos.'),
        nombre: z.string().trim().min(1, 'El nombre es obligatorio.'),
        apellido: z.string().trim().min(1, 'El apellido es obligatorio.'),
        email: z.string().trim().email('Ingresa un correo electrónico válido.'),
        password: strongPasswordSchema.optional(),
        password_hash: strongPasswordSchema.optional(),
        telefono: peruPhoneSchema,
        rol: z.string().trim().optional(),
        rol_id: z.coerce.number().int().min(1).max(4).optional(),
        activo: activoSchema.transform((v) => (v === undefined ? 1 : v))
    })
    .refine((data) => Boolean(data.password || data.password_hash), {
        message: 'La contraseña es obligatoria.',
        path: ['password']
    });

export const updatePersonalSchema = z.object({
    dni: z
        .string()
        .trim()
        .regex(/^\d{8}$/, 'El DNI debe tener exactamente 8 dígitos numéricos.'),
    nombre: z.string().trim().min(1, 'El nombre es obligatorio.'),
    apellido: z.string().trim().min(1, 'El apellido es obligatorio.'),
    email: z.string().trim().email('Ingresa un correo electrónico válido.'),
    password: z.union([z.literal(''), strongPasswordSchema]).optional(),
    password_hash: z.union([z.literal(''), strongPasswordSchema]).optional(),
    telefono: peruPhoneSchema,
    rol: z.string().trim().optional(),
    rol_id: z.coerce.number().int().min(1).max(4).optional(),
    activo: activoSchema.transform((v) => (v === undefined ? 1 : v))
});

export const togglePersonalEstadoSchema = z.object({
    activo: activoSchema.refine((v) => v !== undefined, {
        message: 'El estado activo es obligatorio.'
    })
});

export const createProductoSchema = z.object({
    categoria_id: z.coerce.number().int().positive('Debes seleccionar una categoría válida.'),
    nombre: z.string().trim().min(1, 'El nombre del producto es requerido.'),
    precio_venta: z.coerce
        .number()
        .min(0, 'El precio debe ser un número válido mayor o igual a 0.'),
    stock_actual: z.coerce
        .number()
        .int()
        .min(0, 'El stock no puede ser negativo.')
        .default(0),
    activo: activoSchema.transform((v) => (v === undefined ? 1 : v))
});

export const updateProductoSchema = z.object({
    categoria_id: z.coerce.number().int().positive().optional(),
    nombre: z.string().trim().min(1, 'El nombre del producto no puede estar vacío.').optional(),
    precio_venta: z.coerce.number().min(0, 'El precio debe ser un número válido.').optional(),
    stock_actual: z.coerce.number().int().min(0, 'El stock no puede ser negativo.').optional(),
    activo: activoSchema,
    eliminar_imagen: booleanFlagSchema
});

export const categoriaBodySchema = z.object({
    nombre: z.string().trim().min(1, 'El nombre de la categoría es requerido.')
});
