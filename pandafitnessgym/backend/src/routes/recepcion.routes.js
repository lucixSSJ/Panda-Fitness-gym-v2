import { Router } from 'express';
import {
    consultarDniRecepcion,
    getResumenRecepcion,
    getSociosRecepcion,
    createSocioRecepcion,
    registrarAsistenciaRecepcion,
    getCatalogoPosRecepcion,
    registrarCobroPosRecepcion,
    cerrarCajaRecepcion
} from '../controllers/recepcion.controller.js';
import {
    verifyToken,
    authorizeRoles,
    authorizeRoleIds,
    authorizePermissions,
    ROLES
} from '../middleware/auth.middleware.js';

const router = Router();

// Todas las rutas de /api/recepcion requieren autenticación y exclusivamente rol_id = 3 (Recepcionista)
router.use(verifyToken);
router.use(authorizeRoleIds(3));
router.use(authorizeRoles(ROLES.RECEPCIONISTA));

router.get('/dni/:dni', authorizePermissions('socios:write'), consultarDniRecepcion);
router.get('/resumen', authorizePermissions('asistencias:read'), getResumenRecepcion);
router.get('/socios', authorizePermissions('socios:read'), getSociosRecepcion);
router.post('/socios', authorizePermissions('socios:write'), createSocioRecepcion);
router.post('/asistencias', authorizePermissions('asistencias:write'), registrarAsistenciaRecepcion);
router.get('/catalogo', authorizePermissions('ventas:pos'), getCatalogoPosRecepcion);
router.post('/pos/cobrar', authorizePermissions('ventas:pos'), registrarCobroPosRecepcion);
router.post('/caja/cerrar', authorizePermissions('caja:close'), cerrarCajaRecepcion);

export default router;

