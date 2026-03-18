// file: src/routes/v2/users.js
import express from "express";
const router = express.Router();
import * as userController from "../../controllers/v2/userController.js";
import { verifyToken } from "../../middleware/authMiddleware.js";
router.get("/", verifyToken, userController.getUsers);
router.get("/:id", verifyToken, userController.getUser);
router.put("/:id", verifyToken, userController.updateUser);

export default router;
