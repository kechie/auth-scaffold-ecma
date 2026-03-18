// file: src/routes/v1/auth.js
import express from 'express';
const router = express.Router();
import * as authController from '../../controllers/v1/authController.js';

router.post('/login', authController.login);
//router.post('/register', authController.register);
if (process.env.NODE_ENV !== 'production') {
  router.post('/register', authController.register);
}

export default router;
