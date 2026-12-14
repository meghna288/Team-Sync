
import mongoose from "mongoose";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";

// Create a project
export const createProject = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({ message: "Project title is required" });
    }

    const project = await Project.create({
      title: title.trim(),
      description,
      owner: req.user._id,
      members: [req.user._id],
    });

    const populatedProject = await Project.findById(project._id)
      .populate("owner", "name email")
      .populate("members", "name email");

    res.status(201).json(populatedProject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all projects of the logged-in user
export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({ members: req.user._id })
      .populate("owner", "name email")
      .populate("members", "name email")
      .sort({ createdAt: -1 });

    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get one project
export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("owner", "name email")
      .populate("members", "name email");

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const isMember = project.members.some(
      (member) => member._id.toString() === req.user._id.toString()
    );

    if (!isMember) {
      return res.status(403).json({
        message: "You are not a member of this project",
      });
    }

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Edit a project (owner only)
export const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Only the owner can edit this project",
      });
    }

    if (req.body.title !== undefined) {
      if (!req.body.title.trim()) {
        return res.status(400).json({
          message: "Project title is required",
        });
      }
      project.title = req.body.title.trim();
    }

    if (req.body.description !== undefined) {
      project.description = req.body.description;
    }

    await project.save();

    const updated = await Project.findById(project._id)
      .populate("owner", "name email")
      .populate("members", "name email");

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete a project and its tasks (owner only)
export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Only the owner can delete this project",
      });
    }

    await Task.deleteMany({ project: project._id });
    await project.deleteOne();

    res.json({ message: "Project deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add a member by email (owner only)
export const addMember = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        message: "Please enter the member's email",
      });
    }

    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Only the owner can add members",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "No user found with this email",
      });
    }

    const alreadyMember = project.members.some(
      (id) => id.toString() === user._id.toString()
    );

    if (alreadyMember) {
      return res.status(400).json({
        message: "User is already a member",
      });
    }

    project.members.push(user._id);
    await project.save();

    // Notify the newly added member
    try {
      await Notification.create({
        recipient: user._id,
        sender: req.user._id,
        project: project._id,
        type: "project_member_added",
        message: `You were added to the project: ${project.title}`,
      });
    } catch (notificationError) {
      console.error("Notification Error:", notificationError.message);
    }

    const updated = await Project.findById(project._id)
      .populate("owner", "name email")
      .populate("members", "name email");

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Remove a member (owner only)
export const removeMember = async (req, res) => {
  try {
    const { id, userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        message: "Invalid member ID",
      });
    }

    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Only the owner can remove members",
      });
    }

    if (project.owner.toString() === userId) {
      return res.status(400).json({
        message: "The owner cannot be removed",
      });
    }

    const isMember = project.members.some(
      (member) => member.toString() === userId
    );

    if (!isMember) {
      return res.status(404).json({
        message: "Member not found in this project",
      });
    }

    project.members = project.members.filter(
      (member) => member.toString() !== userId
    );

    await project.save();

    // Unassign tasks belonging to the removed member
    await Task.updateMany(
      { project: project._id, assignedTo: userId },
      { $unset: { assignedTo: "" } }
    );

    const updated = await Project.findById(project._id)
      .populate("owner", "name email")
      .populate("members", "name email");

    res.json({
      message: "Member removed successfully",
      project: updated,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all unique team members across the logged-in user's projects
export const getTeamMembers = async (req, res) => {
  try {
    const projects = await Project.find({
      members: req.user._id,
    })
      .populate("members", "name email")
      .select("title members");

    const membersMap = new Map();

    projects.forEach((project) => {
      project.members.forEach((member) => {
        const memberId = member._id.toString();

        if (!membersMap.has(memberId)) {
          membersMap.set(memberId, {
            _id: member._id,
            name: member.name,
            email: member.email,
            projects: [],
          });
        }

        membersMap.get(memberId).projects.push({
          _id: project._id,
          title: project.title,
        });
      });
    });

    res.json(Array.from(membersMap.values()));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
