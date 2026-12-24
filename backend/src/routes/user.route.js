import { Router } from "express";
import * as authController from "../controllers/user.controller.js";

const router = Router();

router.route("/register").post(authController.registerUser);
router.route("/login").post(authController.loginUser)
router.route("/logout").post(authController.logoutUser);

// Get - /get-me
router.route("/get-me").get(authController.getMe);

// Get - /refresh-token
router.route("/refresh-token").get(authController.refreshToken);

export default router;