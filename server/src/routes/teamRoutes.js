import { Router } from "express";
import {
  createTeam,
  getAllTeams,
  getTeamById,
  updateTeam,
  deleteTeam,
} from "../controllers/team/teamController.js";
import isAuthenticated from "../middlewares/auth.js";
import { inviteTeamMember } from "../controllers/team/teamController.js";
import { joinTeam } from "../controllers/team/teamController.js";

const router = Router();

router.post("/", isAuthenticated, createTeam); // Create
router.get("/", isAuthenticated, getAllTeams); // Read All
router.get("/:id", isAuthenticated, getTeamById); // Read Single
router.put("/:id", isAuthenticated, updateTeam); // Update
router.delete("/:id", isAuthenticated, deleteTeam); // Delete
router.post("/invite", isAuthenticated, inviteTeamMember);
router.post("/join", isAuthenticated, joinTeam);

export default router;
