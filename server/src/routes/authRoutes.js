import { Router } from "express";
import createAccount from "../controllers/auth/createAccount.js";
import login from "../controllers/auth/login.js";
import logoutUser from "../controllers/auth/logout.js";
import isAuthenticated from "../middlewares/auth.js";

const router = Router();

// Auth routes
router.post("/create-account", createAccount); // Register
router.post("/login", login); // Login
router.post("/logout", isAuthenticated, logoutUser); // Logout

export default router;
