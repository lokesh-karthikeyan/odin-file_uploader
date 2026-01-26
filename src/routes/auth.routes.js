import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import * as loginValidator from '../validators/login.validator.js';
import * as signupValidator from '../validators/signup.validator.js';

const router = Router();

router.get('/signup', authController.signupGet);
router.post('/signup', signupValidator.validationRules, signupValidator.validate, authController.signupPost);
router.get('/login', authController.loginGet);
router.post('/login', loginValidator.validationRules, loginValidator.validate, authController.loginPost);
router.get('/logout', authController.logoutGet);

export default router;
