import { Router } from "express";
import createAccount from "../controllers/auth/createAccount.js";

const router = Router();

// Postman me hit karne ke liye route
router.post("/create-account", createAccount);

export default router;
