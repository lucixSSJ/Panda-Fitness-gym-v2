import { Router } from 'express';
import { getPlanes, getConfiguracion, enviarContacto } from '../controllers/public.controller.js';

const router = Router();

router.get('/planes', getPlanes);
router.get('/configuracion', getConfiguracion);
router.post('/contacto', enviarContacto);

export default router;

