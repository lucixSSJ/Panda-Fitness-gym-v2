import { Router } from 'express';
import {
    consultarDniRecepcion,
    getResumenRecepcion,
    getSociosRecepcion,
    createSocioRecepcion,
    registrarAsistenciaRecepcion,
    registrarSalidaRecepcion,
    getCatalogoPosRecepcion,
    cobrarMembresiaRecepcion,
    registrarCobroPosRecepcion,
    cerrarCajaRecepcion,
    getVentasRecepcion,
    getAgendaClasesRecepcion,
    getInscritosClaseRecepcion,
    inscribirSocioClaseRecepcion,
    cancelarReservaClaseRecepcion,
    getCatalogoClasesRecepcion,
    createClaseRecepcion,
    updateClaseRecepcion,
    toggleClaseEstadoRecepcion
} from '../controllers/recepcion.controller.js';
import {
    verifyToken,
    authorizeRoles,
    authorizePermissions,
    ROLES
} from '../middleware/auth.middleware.js';
import { validateRequest } from '../middleware/validate.middleware.js';
import { dniParamSchema, idParamSchema } from '../schemas/admin.schema.js';
import {
    createSocioSchema,
    cobrarMembresiaSchema,
    cobroPosSchema,
    cerrarCajaSchema
} from '../schemas/recepcion.schema.js';
import { checkInSchema, asistenciaIdParamSchema } from '../schemas/accesos.schema.js';
import { ventasRecepcionQuerySchema } from '../schemas/ventas.schema.js';
import {
    fechaQuerySchema,
    inscribirSocioClaseSchema,
    createClaseSchema,
    updateClaseSchema,
    toggleClaseEstadoSchema
} from '../schemas/clases.schema.js';

const router = Router();

router.use(verifyToken);
router.use(authorizeRoles(ROLES.RECEPCIONISTA));

router.get(
    '/dni/:dni',
    authorizePermissions('socios:write'),
    validateRequest({ params: dniParamSchema }),
    consultarDniRecepcion
);
router.get('/resumen', authorizePermissions('asistencias:read'), getResumenRecepcion);
router.get('/socios', authorizePermissions('socios:read'), getSociosRecepcion);
router.post(
    '/socios',
    authorizePermissions('socios:write'),
    validateRequest({ body: createSocioSchema }),
    createSocioRecepcion
);
router.post(
    '/asistencias',
    authorizePermissions('asistencias:write'),
    validateRequest({ body: checkInSchema }),
    registrarAsistenciaRecepcion
);
router.patch(
    '/asistencias/:id/salida',
    authorizePermissions('asistencias:write'),
    validateRequest({ params: asistenciaIdParamSchema }),
    registrarSalidaRecepcion
);
router.get('/catalogo', authorizePermissions('ventas:pos'), getCatalogoPosRecepcion);
router.post(
    '/membresias/cobrar',
    authorizePermissions('pagos:create', 'membresias:assign'),
    validateRequest({ body: cobrarMembresiaSchema }),
    cobrarMembresiaRecepcion
);
router.post(
    '/pos/cobrar',
    authorizePermissions('ventas:pos'),
    validateRequest({ body: cobroPosSchema }),
    registrarCobroPosRecepcion
);
router.get(
    '/ventas',
    authorizePermissions('ventas:pos'),
    validateRequest({ query: ventasRecepcionQuerySchema }),
    getVentasRecepcion
);
router.post(
    '/caja/cerrar',
    authorizePermissions('caja:close'),
    validateRequest({ body: cerrarCajaSchema }),
    cerrarCajaRecepcion
);

router.get(
    '/clases/catalogo',
    authorizePermissions('clases:read'),
    getCatalogoClasesRecepcion
);
router.get(
    '/clases',
    authorizePermissions('clases:read'),
    validateRequest({ query: fechaQuerySchema }),
    getAgendaClasesRecepcion
);
router.post(
    '/clases',
    authorizePermissions('clases:write'),
    validateRequest({ body: createClaseSchema }),
    createClaseRecepcion
);
router.put(
    '/clases/:id',
    authorizePermissions('clases:write'),
    validateRequest({ params: idParamSchema, body: updateClaseSchema }),
    updateClaseRecepcion
);
router.patch(
    '/clases/:id/estado',
    authorizePermissions('clases:write'),
    validateRequest({ params: idParamSchema, body: toggleClaseEstadoSchema }),
    toggleClaseEstadoRecepcion
);
router.get(
    '/clases/:id/inscritos',
    authorizePermissions('clases:read'),
    validateRequest({ params: idParamSchema, query: fechaQuerySchema }),
    getInscritosClaseRecepcion
);
router.post(
    '/clases/:id/inscribir',
    authorizePermissions('reservas:write'),
    validateRequest({ params: idParamSchema, body: inscribirSocioClaseSchema }),
    inscribirSocioClaseRecepcion
);
router.patch(
    '/reservas/:id/cancelar',
    authorizePermissions('reservas:write'),
    validateRequest({ params: idParamSchema }),
    cancelarReservaClaseRecepcion
);

export default router;
