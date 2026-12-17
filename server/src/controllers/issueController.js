
const mongoose = require("mongoose");
const Issue = require("../models/Issue");
const Project = require("../models/Project");
const User = require("../models/User");

// Create issue
const createIssue = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const {
      title,
      description,
      assignedTo,
      status,
      severity,
    } = req.body || {};

    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const project = await Project.findOne({
      _id: projectId,
      members: req.user.id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 150
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid issue title is required",
      });
    }

    if (
      typeof description !== "string" ||
      !description.trim() ||
      description.length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid issue description is required",
      });
    }

    if (
      status !== undefined &&
      !["open", "in-progress", "resolved", "closed"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid issue status",
      });
    }

    if (
      severity !== undefined &&
      !["low", "medium", "high", "critical"].includes(severity)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid issue severity",
      });
    }

    let assigneeId = null;

    if (assignedTo) {
      if (!mongoose.isValidObjectId(assignedTo)) {
        return res.status(400).json({
          success: false,
          message: "Invalid assignee ID",
        });
      }

      const isMember = project.members.some(
        (memberId) => memberId.toString() === assignedTo
      );

      if (!isMember) {
        return res.status(400).json({
          success: false,
          message: "Assignee must be a project member",
        });
      }

      const userExists = await User.exists({ _id: assignedTo });

      if (!userExists) {
        return res.status(400).json({
          success: false,
          message: "Assignee not found",
        });
      }

      assigneeId = assignedTo;
    }

    const issue = await Issue.create({
      title: title.trim(),
      description: description.trim(),
      project: projectId,
      reportedBy: req.user.id,
      assignedTo: assigneeId,
      status: status || "open",
      severity: severity || "medium",
    });

    return res.status(201).json({
      success: true,
      message: "Issue reported successfully",
      issue,
    });
  } catch (error) {
    next(error);
  }
};

// Get all issues in a project
const getIssues = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const project = await Project.exists({
      _id: projectId,
      members: req.user.id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    const issues = await Issue.find({ project: projectId })
      .populate("reportedBy", "name email")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: issues.length,
      issues,
    });
  } catch (error) {
    next(error);
  }
};

// Update issue
const updateIssue = async (req, res, next) => {
  try {
    const { projectId, issueId } = req.params;
    const {
      title,
      description,
      assignedTo,
      status,
      severity,
    } = req.body || {};

    if (
      !mongoose.isValidObjectId(projectId) ||
      !mongoose.isValidObjectId(issueId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid project or issue ID",
      });
    }

    const project = await Project.findOne({
      _id: projectId,
      members: req.user.id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    const issue = await Issue.findOne({
      _id: issueId,
      project: projectId,
    });

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found",
      });
    }

    if (title !== undefined) {
      if (
        typeof title !== "string" ||
        !title.trim() ||
        title.trim().length > 150
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid issue title",
        });
      }

      issue.title = title.trim();
    }

    if (description !== undefined) {
      if (
        typeof description !== "string" ||
        !description.trim() ||
        description.length > 2000
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid issue description",
        });
      }

      issue.description = description.trim();
    }

    if (status !== undefined) {
      if (!["open", "in-progress", "resolved", "closed"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid issue status",
        });
      }

      issue.status = status;
    }

    if (severity !== undefined) {
      if (!["low", "medium", "high", "critical"].includes(severity)) {
        return res.status(400).json({
          success: false,
          message: "Invalid issue severity",
        });
      }

      issue.severity = severity;
    }

    if (assignedTo !== undefined) {
      if (assignedTo === null || assignedTo === "") {
        issue.assignedTo = null;
      } else {
        if (!mongoose.isValidObjectId(assignedTo)) {
          return res.status(400).json({
            success: false,
            message: "Invalid assignee ID",
          });
        }

        const isMember = project.members.some(
          (memberId) => memberId.toString() === assignedTo
        );

        if (!isMember) {
          return res.status(400).json({
            success: false,
            message: "Assignee must be a project member",
          });
        }

        const userExists = await User.exists({ _id: assignedTo });

        if (!userExists) {
          return res.status(400).json({
            success: false,
            message: "Assignee not found",
          });
        }

        issue.assignedTo = assignedTo;
      }
    }

    await issue.save();

    return res.status(200).json({
      success: true,
      message: "Issue updated successfully",
      issue,
    });
  } catch (error) {
    next(error);
  }
};

// Delete issue (project owner only)
const deleteIssue = async (req, res, next) => {
  try {
    const { projectId, issueId } = req.params;

    if (
      !mongoose.isValidObjectId(projectId) ||
      !mongoose.isValidObjectId(issueId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid project or issue ID",
      });
    }

    const project = await Project.exists({
      _id: projectId,
      owner: req.user.id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "You are not allowed to delete this issue",
      });
    }

    const issue = await Issue.findOneAndDelete({
      _id: issueId,
      project: projectId,
    });

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Issue deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createIssue,
  getIssues,
  updateIssue,
  deleteIssue,
};
