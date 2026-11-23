import { z } from 'zod';

export const contactoSchema = z.object({
    nombre: z.string().trim().min(1, 'El nombre es obligatorio.'),
    email: z.string().trim().email('Ingresa un correo electrónico válido.'),
    telefono: z.string().trim().min(1, 'El teléfono es obligatorio.'),
    mensaje: z.string().trim().min(1, 'El mensaje es obligatorio.')
});
