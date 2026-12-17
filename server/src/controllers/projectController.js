
const mongoose = require("mongoose");

const Project = require("../models/Project");
const Task = require("../models/Task");
const Issue = require("../models/Issue");
const User = require("../models/User");

// Create project
const createProject = async (req, res, next) => {
  try {
    const { name, description } = req.body || {};

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Project name is required",
      });
    }

    if (name.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: "Project name cannot exceed 100 characters",
      });
    }

    if (description && typeof description !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid description",
      });
    }

    const project = await Project.create({
      name: name.trim(),
      description: description?.trim() || "",
      owner: req.user.id,
      members: [req.user.id],
    });

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    next(error);
  }
};

// Get projects belonging to logged-in user
const getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({
      members: req.user.id,
    })
      .populate("owner", "name email")
      .populate("members", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    next(error);
  }
};

// Get one project
const getProjectById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const project = await Project.findOne({
      _id: id,
      members: req.user.id,
    })
      .populate("owner", "name email")
      .populate("members", "name email");

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    next(error);
  }
};

// Update project (owner only)
const updateProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const project = await Project.findOne({
      _id: id,
      owner: req.user.id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        !name.trim() ||
        name.trim().length > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid project name",
        });
      }

      project.name = name.trim();
    }

    if (description !== undefined) {
      if (
        typeof description !== "string" ||
        description.length > 1000
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid project description",
        });
      }

      project.description = description.trim();
    }

    if (status !== undefined) {
      if (!["active", "completed", "archived"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid project status",
        });
      }

      project.status = status;
    }

    await project.save();

    res.status(200).json({
      success: true,
      message: "Project updated successfully",
      project,
    });
  } catch (error) {
    next(error);
  }
};

// Delete project (owner only)
const deleteProject = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const project = await Project.findOne({
      _id: id,
      owner: req.user.id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    await Task.deleteMany({ project: id });
    await Issue.deleteMany({ project: id });
    await project.deleteOne();

    res.status(200).json({
      success: true,
      message: "Project and associated tasks and issues deleted",
    });
  } catch (error) {
    next(error);
  }
};

// Add team member (owner only)
const addProjectMember = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { email } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    if (!email || typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Valid email is required",
      });
    }

    const project = await Project.findOne({
      _id: id,
      owner: req.user.id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found or you are not the owner",
      });
    }

    const member = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "No registered user found with this email",
      });
    }

    const alreadyMember = project.members.some(
      (memberId) => memberId.equals(member._id)
    );

    if (alreadyMember) {
      return res.status(409).json({
        success: false,
        message: "User is already a project member",
      });
    }

    project.members.push(member._id);
    await project.save();

    await project.populate("members", "name email");

    res.status(200).json({
      success: true,
      message: "Team member added successfully",
      members: project.members,
    });
  } catch (error) {
    next(error);
  }
};

// Remove team member (owner only)
const removeProjectMember = async (req, res, next) => {
  try {
    const { id, userId } = req.params;

    if (
      !mongoose.isValidObjectId(id) ||
      !mongoose.isValidObjectId(userId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid project or user ID",
      });
    }

    const project = await Project.findOne({
      _id: id,
      owner: req.user.id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found or you are not the owner",
      });
    }

    if (String(project.owner) === String(userId)) {
      return res.status(400).json({
        success: false,
        message: "Project owner cannot be removed",
      });
    }

    const isMember = project.members.some(
      (memberId) => memberId.equals(userId)
    );

    if (!isMember) {
      return res.status(404).json({
        success: false,
        message: "User is not a member of this project",
      });
    }

    project.members.pull(userId);
    await project.save();

    // Clear assignments belonging to the removed member.
    await Task.updateMany(
      { project: id, assignedTo: userId },
      { $set: { assignedTo: null } }
    );

    await Issue.updateMany(
      { project: id, assignedTo: userId },
      { $set: { assignedTo: null } }
    );

    await project.populate("members", "name email");

    res.status(200).json({
      success: true,
      message: "Team member removed successfully",
      members: project.members,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addProjectMember,
  removeProjectMember,
};
