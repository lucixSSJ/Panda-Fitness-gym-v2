import { z } from 'zod';

export const antropometriaSchema = z.object({
    peso_kg: z.coerce.number().positive('El peso debe ser mayor a 0.'),
    estatura_cm: z.coerce.number().positive('La estatura debe ser mayor a 0.'),
    cintura_cm: z.coerce.number().positive().optional().nullable(),
    pecho_cm: z.coerce.number().positive().optional().nullable()
});

export const notaAlumnoSchema = z.object({
    nota: z
        .string()
        .optional()
        .transform((v) => (v ? v.trim() : ''))
});

export const createEjercicioSchema = z.object({
    nombre: z.string().trim().min(1, 'El nombre del ejercicio es obligatorio.'),
    grupo_muscular: z
        .string()
        .trim()
        .min(1, 'El grupo muscular es obligatorio.')
        .transform((v) => v.toLowerCase()),
    equipamiento: z.string().trim().min(1, 'El equipamiento es obligatorio.')
});

export const asignarRutinaSchema = z.object({
    socio_id: z.coerce.number().int().positive('Debes seleccionar un alumno válido.'),
    nombre: z.string().trim().min(1, 'Debes indicar un nombre para la rutina.'),
    frecuencia_semanal: z.string().trim().optional().default('4 Días / sem'),
    vigencia: z.string().trim().optional().default('4 Semanas'),
    ejercicios: z.array(z.any()).optional().default([])
});

export const novedadSalaSchema = z.object({
    nota: z.string().trim().min(1, 'Escribe una novedad antes de guardar.')
});
