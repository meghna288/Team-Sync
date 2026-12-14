import express from "express";
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
  getTeamMembers,
} from "../controllers/projectController.js";
import { protect } from "../middleware/authMiddleware.js";
import { createTask, getTasks } from "../controllers/taskController.js";

const router = express.Router();

router.use(protect);
router.get("/team", getTeamMembers);

router.route("/").get(getProjects).post(createProject);
router.route("/:id").get(getProjectById).put(updateProject).delete(deleteProject);

router.post("/:id/members", addMember);
router.delete("/:id/members/:userId", removeMember);

router.route("/:projectId/tasks").get(getTasks).post(createTask);
export default router;