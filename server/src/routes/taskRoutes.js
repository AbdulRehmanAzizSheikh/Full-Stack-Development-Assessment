import { Router } from "express";
import {
    createTask,
    getAllTasks,
    getTaskById,
    updateTask,
    deleteTask,
    getTasksByTeam,
} from "../controllers/task/taskController.js";
import isAuthenticated from "../middlewares/auth.js";

const router = Router();

// Task Routes (Sari routes authenticated hain)
router.post("/", isAuthenticated, createTask); // Create
router.get("/", isAuthenticated, getAllTasks); // Get All with Filters
router.get("/team/:teamId", isAuthenticated, getTasksByTeam); // Get by Team
router.get("/:id", isAuthenticated, getTaskById); // Get Single
router.put("/:id", isAuthenticated, updateTask); // Update
router.delete("/:id", isAuthenticated, deleteTask); // Delete

export default router;
