// file: src/routes/v2/auth.js
import express from 'express';
const router = express.Router();
import * as authController from '../../controllers/v2/authController.js';
import { body, validationResult } from 'express-validator';

router.post('/login', authController.login);
if (process.env.NODE_ENV !== 'production') {
  router.post(
    '/register',
    [
      body('username').isLength({ min: 3 }).trim().escape(),
      body('email').isEmail().normalizeEmail(),
      body('password').isLength({ min: 6 })
    ],
    (req, res, next) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      next();
    },
    authController.register);
}

export default router;

//if (process.env.NODE_ENV !== 'production') {
//  router.post('/register', authController.register);
//}
