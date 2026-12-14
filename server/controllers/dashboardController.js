import Project from "../models/Project.js";
import Task from "../models/Task.js";

export const getDashboardStats = async (req, res) => {
  try {
    const projects = await Project.find({ members: req.user._id }).select("_id");
    const projectIds = projects.map((p) => p._id);

    const base = { project: { $in: projectIds } };
    const now = new Date();
    const notDone = { $ne: "done" };

    const [
      total,
      todo,
      inProgress,
      done,
      overdue,
      highPriority,
      assignedToMe,
      upcoming,
    ] = await Promise.all([
      Task.countDocuments(base),
      Task.countDocuments({ ...base, status: "todo" }),
      Task.countDocuments({ ...base, status: "in-progress" }),
      Task.countDocuments({ ...base, status: "done" }),
      Task.countDocuments({ ...base, status: notDone, dueDate: { $lt: now } }),
      Task.countDocuments({ ...base, status: notDone, priority: "high" }),
      Task.countDocuments({ ...base, status: notDone, assignedTo: req.user._id }),
      Task.find({ ...base, status: notDone, dueDate: { $gte: now } })
        .sort({ dueDate: 1 })
        .limit(5)
        .populate("project", "title")
        .populate("assignedTo", "name"),
    ]);

    res.json({
      projects: projectIds.length,
      tasks: { total, todo, inProgress, done, overdue, highPriority, assignedToMe },
      upcoming,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};