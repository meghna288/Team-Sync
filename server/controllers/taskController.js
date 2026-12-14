
import Task from "../models/Task.js";
import Project from "../models/Project.js";
import Notification from "../models/Notification.js";

const isMember = (project, userId) =>
  project.members.some((m) => m.toString() === userId.toString());

const escapeRegex = (text) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const handleError = (res, error) => {
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: error.message });
  }
  res.status(500).json({ message: error.message });
};

// Create notification without interrupting the main task action
const sendNotification = async (notificationData) => {
  try {
    await Notification.create(notificationData);
  } catch (error) {
    console.error("Notification Error:", error.message);
  }
};

// Create a task in a project
export const createTask = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { title, description, status, priority, dueDate, assignedTo } =
      req.body;

    if (!title) {
      return res.status(400).json({ message: "Task title is required" });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (!isMember(project, req.user._id)) {
      return res.status(403).json({
        message: "You are not a member of this project",
      });
    }

    if (assignedTo && !isMember(project, assignedTo)) {
      return res.status(400).json({
        message: "Assigned user must be a project member",
      });
    }

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate: dueDate || undefined,
      assignedTo: assignedTo || undefined,
      project: projectId,
    });

    // Notify the assigned user
    if (assignedTo && assignedTo.toString() !== req.user._id.toString()) {
      await sendNotification({
        recipient: assignedTo,
        sender: req.user._id,
        project: projectId,
        task: task._id,
        type: "task_assigned",
        message: `You were assigned a new task: ${task.title}`,
      });
    }

    const populated = await task.populate("assignedTo", "name email");

    res.status(201).json(populated);
  } catch (error) {
    handleError(res, error);
  }
};

// Get tasks of a project (with search and filters)
export const getTasks = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { search, status, priority, assignedTo, overdue } = req.query;

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (!isMember(project, req.user._id)) {
      return res.status(403).json({
        message: "You are not a member of this project",
      });
    }

    const filter = { project: projectId };

    if (search) {
      filter.title = {
        $regex: escapeRegex(search),
        $options: "i",
      };
    }

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignedTo) filter.assignedTo = assignedTo;

    if (overdue === "true") {
      filter.dueDate = { $lt: new Date() };
      filter.status = { $ne: "done" };
    }

    const tasks = await Task.find(filter)
      .populate("assignedTo", "name email")
      .populate("comments.user", "name")
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    handleError(res, error);
  }
};

// Update a task
export const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const project = await Project.findById(task.project);

    if (!project || !isMember(project, req.user._id)) {
      return res.status(403).json({
        message: "You are not a member of this project",
      });
    }

    const {
      title,
      description,
      status,
      priority,
      dueDate,
      assignedTo,
    } = req.body;

    // Store the previous assignee before updating
    const previousAssignee = task.assignedTo
      ? task.assignedTo.toString()
      : null;

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;

    if (dueDate !== undefined) {
      task.dueDate = dueDate || undefined;
    }

    if (assignedTo !== undefined) {
      if (!assignedTo) {
        task.assignedTo = undefined;
      } else {
        if (!isMember(project, assignedTo)) {
          return res.status(400).json({
            message: "Assigned user must be a project member",
          });
        }

        task.assignedTo = assignedTo;
      }
    }

    await task.save();

    // Notify only when the assignee changes
    const newAssignee = task.assignedTo
      ? task.assignedTo.toString()
      : null;

    if (
      newAssignee &&
      newAssignee !== previousAssignee &&
      newAssignee !== req.user._id.toString()
    ) {
      await sendNotification({
        recipient: task.assignedTo,
        sender: req.user._id,
        project: task.project,
        task: task._id,
        type: "task_assigned",
        message: `You were assigned a task: ${task.title}`,
      });
    }

    const updated = await Task.findById(task._id)
      .populate("assignedTo", "name email")
      .populate("comments.user", "name");

    res.json(updated);
  } catch (error) {
    handleError(res, error);
  }
};

// Delete a task
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const project = await Project.findById(task.project);

    if (!project || !isMember(project, req.user._id)) {
      return res.status(403).json({
        message: "You are not a member of this project",
      });
    }

    await task.deleteOne();

    res.json({ message: "Task deleted" });
  } catch (error) {
    handleError(res, error);
  }
};

// Add a comment to a task
export const addComment = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        message: "Comment text is required",
      });
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const project = await Project.findById(task.project);

    if (!project || !isMember(project, req.user._id)) {
      return res.status(403).json({
        message: "You are not a member of this project",
      });
    }

    task.comments.push({
      user: req.user._id,
      text,
    });

    await task.save();

    // Notify the assigned user about the new comment
    if (
      task.assignedTo &&
      task.assignedTo.toString() !== req.user._id.toString()
    ) {
      await sendNotification({
        recipient: task.assignedTo,
        sender: req.user._id,
        project: task.project,
        task: task._id,
        type: "task_comment",
        message: `A new comment was added to your task: ${task.title}`,
      });
    }

    const updated = await Task.findById(task._id)
      .populate("assignedTo", "name email")
      .populate("comments.user", "name");

    res.status(201).json(updated);
  } catch (error) {
    handleError(res, error);
  }
};

// Update an existing comment
export const updateComment = async (req, res) => {
  try {
    const { text } = req.body;
    const { id, commentId } = req.params;

    if (!text || !text.trim()) {
      return res.status(400).json({
        message: "Comment text is required",
      });
    }

    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    const project = await Project.findById(task.project);

    if (!project || !isMember(project, req.user._id)) {
      return res.status(403).json({
        message: "You are not a member of this project",
      });
    }

    const comment = task.comments.id(commentId);

    if (!comment) {
      return res.status(404).json({
        message: "Comment not found",
      });
    }

    // Only the comment owner can edit it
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
      return res.status(404).json({
        message: "Task not found",
      });
    }

    const project = await Project.findById(task.project);

    if (!project || !isMember(project, req.user._id)) {
      return res.status(403).json({
        message: "You are not a member of this project",
      });
    }

    const comment = task.comments.id(commentId);

    if (!comment) {
      return res.status(404).json({
        message: "Comment not found",
      });
    }

    // Only the comment owner can delete it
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

// Get tasks assigned to the logged-in user
export const getMyTasks = async (req, res) => {
  try {
    // Find projects where the user is a member
    const projects = await Project.find({
      members: req.user._id,
    }).select("_id");

    const projectIds = projects.map((project) => project._id);

    // Find tasks assigned to this user in those projects
    const tasks = await Task.find({
      assignedTo: req.user._id,
      project: { $in: projectIds },
    })
      .populate("project", "title")
      .populate("assignedTo", "name email")
      .populate("comments.user", "name")
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    handleError(res, error);
  }
};
