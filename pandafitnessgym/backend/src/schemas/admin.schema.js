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
        if (val === false || val === 0 || val === '0' || val === 'Inactivo') return 0;
        return 1;
    });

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

export const createPersonalSchema = z
    .object({
        dni: z.string().trim().min(1, 'El DNI es obligatorio.'),
        nombre: z.string().trim().min(1, 'El nombre es obligatorio.'),
        apellido: z.string().trim().min(1, 'El apellido es obligatorio.'),
        email: z.string().trim().email('Ingresa un correo electrónico válido.'),
        password: z.string().trim().min(4, 'La contraseña debe tener al menos 4 caracteres.').optional(),
        password_hash: z.string().trim().min(4).optional(),
        telefono: z
            .string()
            .optional()
            .nullable()
            .transform((v) => (v && v.trim() ? v.trim() : null)),
        rol: z.string().trim().optional(),
        rol_id: z.coerce.number().int().min(1).max(4).optional(),
        activo: activoSchema.transform((v) => (v === undefined ? 1 : v))
    })
    .refine((data) => Boolean(data.password || data.password_hash), {
        message: 'La contraseña es obligatoria.',
        path: ['password']
    });

export const updatePersonalSchema = z.object({
    dni: z.string().trim().min(1, 'El DNI es obligatorio.'),
    nombre: z.string().trim().min(1, 'El nombre es obligatorio.'),
    apellido: z.string().trim().min(1, 'El apellido es obligatorio.'),
    email: z.string().trim().email('Ingresa un correo electrónico válido.'),
    password: z.string().trim().optional(),
    password_hash: z.string().trim().optional(),
    telefono: z
        .string()
        .optional()
        .nullable()
        .transform((v) => (v && v.trim() ? v.trim() : null)),
    rol: z.string().trim().optional(),
    rol_id: z.coerce.number().int().min(1).max(4).optional(),
    activo: activoSchema.transform((v) => (v === undefined ? 1 : v))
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
    activo: activoSchema
});

export const categoriaBodySchema = z.object({
    nombre: z.string().trim().min(1, 'El nombre de la categoría es requerido.')
});
