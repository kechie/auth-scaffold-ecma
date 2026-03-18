// file: src/routes/v1/users.js
import express from 'express';
const router = express.Router();
import * as userController from '../../controllers/v1/userController.js';

router.get('/:id', userController.getUser);
router.put('/:id', userController.updateUser);

export default router;
