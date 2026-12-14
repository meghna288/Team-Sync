import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    text: {
      type: String,
      required: [true, "Comment text is required"],
      trim: true,
    },
  },
  { timestamps: true }
);

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: ["todo", "in-progress", "done"],
      default: "todo",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    dueDate: {
      type: Date,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    comments: [commentSchema],
  },
  { timestamps: true }
);
// Edit an existing comment
export const updateComment = async (req, res) => {
  try {
    const { text } = req.body;
    const { id, commentId } = req.params;

    if (!text || !text.trim()) {
      return res.status(400).json({
        message: "Comment text is required",
      });
    }

    if (text.trim().length > 1000) {
      return res.status(400).json({
        message: "Comment cannot exceed 1000 characters",
      });
    }

    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const project = await Project.findById(task.project);

    if (!project || !isMember(project, req.user._id)) {
      return res.status(403).json({
        message: "You are not a member of this project",
      });
    }

    const comment = task.comments.id(commentId);

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You can only edit your own comments",
      });
    }

    comment.text = text.trim();

    await task.save();

    const updated = await Task.findById(task._id)
      .populate("assignedTo", "name email")
      .populate("comments.user", "name");

    res.json(updated);
  } catch (error) {
    handleError(res, error);
  }
};

// Delete an existing comment
export const deleteComment = async (req, res) => {
  try {
    const { id, commentId } = req.params;

    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const project = await Project.findById(task.project);

    if (!project || !isMember(project, req.user._id)) {
      return res.status(403).json({
        message: "You are not a member of this project",
      });
    }

    const comment = task.comments.id(commentId);

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You can only delete your own comments",
      });
    }

    comment.deleteOne();

    await task.save();

    const updated = await Task.findById(task._id)
      .populate("assignedTo", "name email")
      .populate("comments.user", "name");

    res.json(updated);
  } catch (error) {
    handleError(res, error);
  }
};
const Task = mongoose.model("Task", taskSchema);

export default Task;