
import express from "express";
import {
    loginUser,
    refreshAccessToken,
    logoutUser
} from "../controllers/authControllers.js";
import { authenticateUser } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/login", loginUser);
router.post("/refresh", refreshAccessToken);
router.post("/logout", authenticateUser, logoutUser);

export default router;
