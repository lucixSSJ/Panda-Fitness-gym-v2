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
    getInventarioAdmin,
    createProductoAdmin,
    updateProductoAdmin,
    deleteProductoAdmin,
    getCategoriasAdmin,
    createCategoriaAdmin,
    updateCategoriaAdmin,
    deleteCategoriaAdmin,
    getSesionesCajaAdmin
} from '../controllers/admin.controller.js';
import {
    verifyToken,
    authorizeRoles,
    authorizeRoleIds,
    authorizePermissions,
    ROLES
} from '../middleware/auth.middleware.js';

const router = Router();

// Todas las rutas de /api/admin requieren autenticación y rol de Administrador (rol_id = 1)
router.use(verifyToken);
router.use(authorizeRoleIds(1));
router.use(authorizeRoles(ROLES.ADMINISTRADOR));

router.get('/dni/:dni', authorizePermissions('personal:write'), consultarDni);

router.get('/dashboard', authorizePermissions('dashboard:read'), getDashboardStats);

router.get('/planes', authorizePermissions('planes:read'), getPlanesAdmin);
router.post('/planes', authorizePermissions('planes:write'), createPlanAdmin);
router.put('/planes/:id', authorizePermissions('planes:write'), updatePlanAdmin);

router.get('/personal', authorizePermissions('personal:read'), getPersonalAdmin);
router.post('/personal', authorizePermissions('personal:write'), createPersonalAdmin);
router.put('/personal/:id', authorizePermissions('personal:write'), updatePersonalAdmin);

router.get('/inventario', authorizePermissions('inventario:read'), getInventarioAdmin);
router.post('/productos', authorizePermissions('inventario:write'), createProductoAdmin);
router.put('/productos/:id', authorizePermissions('inventario:write'), updateProductoAdmin);
router.delete('/productos/:id', authorizePermissions('inventario:write'), deleteProductoAdmin);

router.get('/categorias', authorizePermissions('inventario:read'), getCategoriasAdmin);
router.post('/categorias', authorizePermissions('inventario:write'), createCategoriaAdmin);
router.put('/categorias/:id', authorizePermissions('inventario:write'), updateCategoriaAdmin);
router.delete('/categorias/:id', authorizePermissions('inventario:write'), deleteCategoriaAdmin);
router.get('/caja', authorizePermissions('caja:read'), getSesionesCajaAdmin);

export default router;
