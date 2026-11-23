import { Router } from 'express';
import { getPlanes, getConfiguracion, enviarContacto } from '../controllers/public.controller.js';
import { validateRequest } from '../middleware/validate.middleware.js';
import { contactoSchema } from '../schemas/public.schema.js';

const router = Router();

router.get('/planes', getPlanes);
router.get('/configuracion', getConfiguracion);
router.post('/contacto', validateRequest({ body: contactoSchema }), enviarContacto);

export default router;
