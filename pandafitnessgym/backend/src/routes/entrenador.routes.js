import { Router } from 'express';
import {
    getResumenEntrenador,
    getAlumnosEntrenador,
    getFichaAlumno,
    guardarAntropometria,
    guardarNotaAlumno,
    getEjercicios,
    createEjercicio,
    asignarRutina,
    getNovedadesSala,
    crearNovedadSala,
    getAgendaClasesEntrenador,
    getListaAsistenciaClaseEntrenador,
    guardarAsistenciaClaseEntrenador
} from '../controllers/entrenador.controller.js';
import {
    verifyToken,
    authorizeRoles,
    authorizePermissions,
    ROLES
} from '../middleware/auth.middleware.js';
import { validateRequest } from '../middleware/validate.middleware.js';
import { idParamSchema } from '../schemas/admin.schema.js';
import {
    antropometriaSchema,
    notaAlumnoSchema,
    createEjercicioSchema,
    asignarRutinaSchema,
    novedadSalaSchema
} from '../schemas/entrenador.schema.js';
import { fechaQuerySchema, guardarAsistenciaClaseSchema } from '../schemas/clases.schema.js';

const router = Router();

router.use(verifyToken);
router.use(authorizeRoles(ROLES.ENTRENADOR));

router.get('/resumen', authorizePermissions('aforo:read'), getResumenEntrenador);
router.get('/alumnos', authorizePermissions('socios:read'), getAlumnosEntrenador);
router.get(
    '/alumnos/:id/ficha',
    authorizePermissions('socios:read'),
    validateRequest({ params: idParamSchema }),
    getFichaAlumno
);
router.post(
    '/alumnos/:id/antropometria',
    authorizePermissions('rutinas:write'),
    validateRequest({ params: idParamSchema, body: antropometriaSchema }),
    guardarAntropometria
);
router.post(
    '/alumnos/:id/notas',
    authorizePermissions('rutinas:write'),
    validateRequest({ params: idParamSchema, body: notaAlumnoSchema }),
    guardarNotaAlumno
);
router.get('/ejercicios', authorizePermissions('rutinas:read'), getEjercicios);
router.post(
    '/ejercicios',
    authorizePermissions('rutinas:write'),
    validateRequest({ body: createEjercicioSchema }),
    createEjercicio
);
router.post(
    '/rutinas',
    authorizePermissions('rutinas:write'),
    validateRequest({ body: asignarRutinaSchema }),
    asignarRutina
);
router.get('/novedades', authorizePermissions('asistencias:read'), getNovedadesSala);
router.post(
    '/novedades',
    authorizePermissions('rutinas:write'),
    validateRequest({ body: novedadSalaSchema }),
    crearNovedadSala
);

router.get(
    '/clases',
    authorizePermissions('clases:read'),
    validateRequest({ query: fechaQuerySchema }),
    getAgendaClasesEntrenador
);
router.get(
    '/clases/:id/lista',
    authorizePermissions('clases:read'),
    validateRequest({ params: idParamSchema, query: fechaQuerySchema }),
    getListaAsistenciaClaseEntrenador
);
router.put(
    '/clases/:id/asistencia',
    authorizePermissions('asistencias:write'),
    validateRequest({ params: idParamSchema, body: guardarAsistenciaClaseSchema }),
    guardarAsistenciaClaseEntrenador
);

export default router;
