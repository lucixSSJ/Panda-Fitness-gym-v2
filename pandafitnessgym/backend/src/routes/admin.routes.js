import { Router } from 'express';
import {
    consultarDni,
    getDashboardStats,
    getPlanesAdmin,
    createPlanAdmin,
    updatePlanAdmin,
    getPersonalAdmin,
    createPersonalAdmin,
    updatePersonalAdmin,
    togglePersonalEstadoAdmin,
    getInventarioAdmin,
    createProductoAdmin,
    updateProductoAdmin,
    deleteProductoAdmin,
    getCategoriasAdmin,
    createCategoriaAdmin,
    updateCategoriaAdmin,
    deleteCategoriaAdmin,
    getSesionesCajaAdmin,
    getVentasAdmin,
    getClasesAdmin,
    createClaseAdmin,
    updateClaseAdmin,
    toggleClaseEstadoAdmin
} from '../controllers/admin.controller.js';
import {
    verifyToken,
    authorizeRoles,
    authorizePermissions,
    ROLES
} from '../middleware/auth.middleware.js';
import { validateRequest } from '../middleware/validate.middleware.js';
import { uploadProductImage } from '../middleware/upload.middleware.js';
import {
    dniParamSchema,
    idParamSchema,
    createPlanSchema,
    updatePlanSchema,
    createPersonalSchema,
    updatePersonalSchema,
    togglePersonalEstadoSchema,
    createProductoSchema,
    updateProductoSchema,
    categoriaBodySchema
} from '../schemas/admin.schema.js';
import { ventasAdminQuerySchema } from '../schemas/ventas.schema.js';
import {
    createClaseSchema,
    updateClaseSchema,
    toggleClaseEstadoSchema
} from '../schemas/clases.schema.js';

const router = Router();

router.use(verifyToken);
router.use(authorizeRoles(ROLES.ADMINISTRADOR));

router.get(
    '/dni/:dni',
    authorizePermissions('personal:write'),
    validateRequest({ params: dniParamSchema }),
    consultarDni
);

router.get('/dashboard', authorizePermissions('dashboard:read'), getDashboardStats);

router.get('/planes', authorizePermissions('planes:read'), getPlanesAdmin);
router.post(
    '/planes',
    authorizePermissions('planes:write'),
    validateRequest({ body: createPlanSchema }),
    createPlanAdmin
);
router.put(
    '/planes/:id',
    authorizePermissions('planes:write'),
    validateRequest({ params: idParamSchema, body: updatePlanSchema }),
    updatePlanAdmin
);

router.get('/personal', authorizePermissions('personal:read'), getPersonalAdmin);
router.post(
    '/personal',
    authorizePermissions('personal:write'),
    validateRequest({ body: createPersonalSchema }),
    createPersonalAdmin
);
router.put(
    '/personal/:id',
    authorizePermissions('personal:write'),
    validateRequest({ params: idParamSchema, body: updatePersonalSchema }),
    updatePersonalAdmin
);
router.patch(
    '/personal/:id/estado',
    authorizePermissions('personal:write'),
    validateRequest({ params: idParamSchema, body: togglePersonalEstadoSchema }),
    togglePersonalEstadoAdmin
);

router.get('/inventario', authorizePermissions('inventario:read'), getInventarioAdmin);
router.post(
    '/productos',
    authorizePermissions('inventario:write'),
    uploadProductImage,
    validateRequest({ body: createProductoSchema }),
    createProductoAdmin
);
router.put(
    '/productos/:id',
    authorizePermissions('inventario:write'),
    uploadProductImage,
    validateRequest({ params: idParamSchema, body: updateProductoSchema }),
    updateProductoAdmin
);
router.delete(
    '/productos/:id',
    authorizePermissions('inventario:write'),
    validateRequest({ params: idParamSchema }),
    deleteProductoAdmin
);

router.get('/categorias', authorizePermissions('inventario:read'), getCategoriasAdmin);
router.post(
    '/categorias',
    authorizePermissions('inventario:write'),
    validateRequest({ body: categoriaBodySchema }),
    createCategoriaAdmin
);
router.put(
    '/categorias/:id',
    authorizePermissions('inventario:write'),
    validateRequest({ params: idParamSchema, body: categoriaBodySchema }),
    updateCategoriaAdmin
);
router.delete(
    '/categorias/:id',
    authorizePermissions('inventario:write'),
    validateRequest({ params: idParamSchema }),
    deleteCategoriaAdmin
);

router.get('/caja', authorizePermissions('caja:read'), getSesionesCajaAdmin);
router.get(
    '/ventas',
    authorizePermissions('caja:read'),
    validateRequest({ query: ventasAdminQuerySchema }),
    getVentasAdmin
);

router.get('/clases', authorizePermissions('clases:read'), getClasesAdmin);
router.post(
    '/clases',
    authorizePermissions('clases:write'),
    validateRequest({ body: createClaseSchema }),
    createClaseAdmin
);
router.put(
    '/clases/:id',
    authorizePermissions('clases:write'),
    validateRequest({ params: idParamSchema, body: updateClaseSchema }),
    updateClaseAdmin
);
router.patch(
    '/clases/:id/estado',
    authorizePermissions('clases:write'),
    validateRequest({ params: idParamSchema, body: toggleClaseEstadoSchema }),
    toggleClaseEstadoAdmin
);

export default router;
