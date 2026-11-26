import { z } from 'zod';

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;
const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

const normalizeTime = (t) => (t.length === 5 ? `${t}:00` : t);

export const fechaQuerySchema = z.object({
    fecha: z.string().regex(isoDateRegex, 'La fecha debe tener formato YYYY-MM-DD.').optional()
});

const claseBaseSchema = z.object({
    nombre: z.string().trim().min(2, 'El nombre de la clase es obligatorio.').max(120),
    entrenador_id: z.union([z.literal(''), z.null(), z.coerce.number().int().positive()])
        .optional()
        .transform((v) => (v === '' || v === undefined ? null : v)),
    instructor: z.string().trim().max(120).optional().default(''),
    dia_semana: z.string().trim().min(2, 'Indica los días en que se dicta la clase.').max(60),
    hora_inicio: z.string().trim().regex(timeRegex, 'Hora de inicio inválida (HH:MM).').transform(normalizeTime),
    hora_fin: z.string().trim().regex(timeRegex, 'Hora de fin inválida (HH:MM).').transform(normalizeTime),
    sala: z.string().trim().min(2, 'La sala es obligatoria.').max(80),
    cupo_maximo: z.coerce.number().int().min(1, 'El cupo mínimo es 1.').max(200, 'El cupo máximo es 200.'),
    nivel: z.string().trim().min(2).max(40).default('Todos los niveles'),
    categoria: z.string().trim().min(2).max(50).default('funcional'),
    activo: z.boolean().optional()
});

export const createClaseSchema = claseBaseSchema
    .refine((d) => d.hora_fin > d.hora_inicio, {
        message: 'La hora de fin debe ser posterior a la hora de inicio.',
        path: ['hora_fin']
    })
    .refine((d) => Boolean(d.entrenador_id || d.instructor), {
        message: 'Selecciona un entrenador o indica un nombre de instructor.',
        path: ['entrenador_id']
    });

export const updateClaseSchema = claseBaseSchema
    .refine((d) => d.hora_fin > d.hora_inicio, {
        message: 'La hora de fin debe ser posterior a la hora de inicio.',
        path: ['hora_fin']
    })
    .refine((d) => Boolean(d.entrenador_id || d.instructor), {
        message: 'Selecciona un entrenador o indica un nombre de instructor.',
        path: ['entrenador_id']
    });

export const toggleClaseEstadoSchema = z.object({
    activo: z.boolean({ required_error: 'El estado activo es obligatorio.' })
});

export const inscribirSocioClaseSchema = z.object({
    socio_id: z.coerce.number().int().positive('Debes seleccionar un socio válido.'),
    fecha_clase: z.string().regex(isoDateRegex, 'La fecha de clase debe tener formato YYYY-MM-DD.')
});

export const guardarAsistenciaClaseSchema = z.object({
    fecha_clase: z.string().regex(isoDateRegex, 'La fecha de clase debe tener formato YYYY-MM-DD.'),
    asistencias: z
        .array(
            z.object({
                reserva_id: z.coerce.number().int().positive(),
                asistio: z.boolean()
            })
        )
        .min(1, 'Debes enviar al menos un registro de asistencia.')
});
