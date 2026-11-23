import { Router } from 'express';
import {
    getResumenSocio,
    getRutinaSocio,
    getClasesSocio,
    reservarClaseSocio,
    cancelarReservaSocio,
    getProgresoSocio,
    getFinanzasSocio
} from '../controllers/socio.controller.js';
import {
    verifyToken,
    authorizeRoles,
    authorizePermissions,
    ROLES
} from '../middleware/auth.middleware.js';
import { validateRequest } from '../middleware/validate.middleware.js';
import {
    clasesQuerySchema,
    reservarClaseSchema,
    reservaIdParamSchema
} from '../schemas/socio.schema.js';

const router = Router();

router.use(verifyToken);
router.use(authorizeRoles(ROLES.SOCIO));

router.get('/resumen', authorizePermissions('perfil:read'), getResumenSocio);
router.get('/rutina', authorizePermissions('rutinas:read'), getRutinaSocio);
router.get(
    '/clases',
    authorizePermissions('clases:read'),
    validateRequest({ query: clasesQuerySchema }),
    getClasesSocio
);
router.post(
    '/reservas',
    authorizePermissions('reservas:write'),
    validateRequest({ body: reservarClaseSchema }),
    reservarClaseSocio
);
router.delete(
    '/reservas/:id',
    authorizePermissions('reservas:write'),
    validateRequest({ params: reservaIdParamSchema }),
    cancelarReservaSocio
);
router.get('/progreso', authorizePermissions('asistencias:own'), getProgresoSocio);
router.get('/finanzas', authorizePermissions('membresia:read'), getFinanzasSocio);

export default router;
