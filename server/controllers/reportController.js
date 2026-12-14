
import Project from "../models/Project.js";
import Task from "../models/Task.js";

export const getReportStats = async (req, res) => {
  try {
    // Get projects where logged-in user is a member
    const projects = await Project.find({
      members: req.user._id,
    }).select("_id title");

    const projectIds = projects.map((project) => project._id);

    const base = {
      project: { $in: projectIds },
    };

    // Get task statistics
    const [
      totalTasks,
      todo,
      inProgress,
      done,
      lowPriority,
      mediumPriority,
      highPriority,
      overdue,
      teamPerformance,
    ] = await Promise.all([
      Task.countDocuments(base),

      Task.countDocuments({
        ...base,
        status: "todo",
      }),

      Task.countDocuments({
        ...base,
        status: "in-progress",
      }),

      Task.countDocuments({
        ...base,
        status: "done",
      }),

      Task.countDocuments({
        ...base,
        priority: "low",
      }),

      Task.countDocuments({
        ...base,
        priority: "medium",
      }),

      Task.countDocuments({
        ...base,
        priority: "high",
      }),

      Task.countDocuments({
        ...base,
        status: { $ne: "done" },
        dueDate: { $lt: new Date() },
      }),

      Task.aggregate([
        {
          $match: {
            ...base,
            status: "done",
            assignedTo: { $ne: null },
          },
        },
        {
          $group: {
            _id: "$assignedTo",
            completedTasks: { $sum: 1 },
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "_id",
            foreignField: "_id",
            as: "member",
          },
        },
        {
          $unwind: "$member",
        },
        {
          $project: {
            _id: 0,
            name: "$member.name",
            completedTasks: 1,
          },
        },
        {
          $sort: {
            completedTasks: -1,
          },
        },
      ]),
    ]);

    res.json({
      totalProjects: projects.length,
      totalTasks,
      statusStats: {
        todo,
        inProgress,
        done,
      },
      priorityStats: {
        low: lowPriority,
        medium: mediumPriority,
        high: highPriority,
      },
      overdue,
      pending: totalTasks - done,
      teamPerformance,
    });
  } catch (error) {
    console.error("Report Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};
