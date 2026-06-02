import { Router } from "express";
import createAccount from "../controllers/auth/createAccount.js";
import login from "../controllers/auth/login.js";

const router = Router();

// Postman me hit karne ke liye route
router.post("/create-account", createAccount);
router.post("/login", login);

export default router;
