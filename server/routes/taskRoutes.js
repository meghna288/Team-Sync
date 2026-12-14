
import express from "express";
import {
  getMyTasks,
  updateTask,
  deleteTask,
  addComment,
  updateComment,
  deleteComment,
} from "../controllers/taskController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

// Get tasks assigned to the logged-in user
router.get("/", getMyTasks);

// Update and delete tasks
router.route("/:id").put(updateTask).delete(deleteTask);

// Add, edit, and delete comments
router.post("/:id/comments", addComment);
router.put("/:id/comments/:commentId", updateComment);
router.delete("/:id/comments/:commentId", deleteComment);

export default router;
