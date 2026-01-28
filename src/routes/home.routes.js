import { Router } from 'express';
import * as homeController from '../controllers/home.controller.js';
import ensureAuthenticated from '../middleware/auth.js';

const router = Router();

router.use(ensureAuthenticated);

router.get('/', homeController.homeGet);

export default router;
