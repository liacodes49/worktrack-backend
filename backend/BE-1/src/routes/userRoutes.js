
import express from "express";

import {
    createUser,
    getUsers,
    getUserById,
    updateUser,
    deactivateUser
} from "../controllers/userControllers.js";

import { authenticateUser } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(authenticateUser);

// Admin-only employee management
router.post("/", authorizeRoles("ADMIN", "SUPER_ADMIN"), createUser);
router.get("/", authorizeRoles("ADMIN", "SUPER_ADMIN", "MANAGER"), getUsers);
router.get("/:id", authorizeRoles("ADMIN", "SUPER_ADMIN", "MANAGER"), getUserById);
router.patch("/:id", authorizeRoles("ADMIN", "SUPER_ADMIN"), updateUser);
router.patch("/:id/deactivate", authorizeRoles("ADMIN", "SUPER_ADMIN"), deactivateUser);

export default router;
