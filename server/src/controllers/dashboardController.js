
const Project = require("../models/Project");
const Task = require("../models/Task");
const Issue = require("../models/Issue");

const getDashboardStats = async (req, res, next) => {
  try {
    // Only projects the logged-in user belongs to
    const projects = await Project.find({
      members: req.user.id,
    })
      .select("_id name status")
      .lean();

    const projectIds = projects.map((project) => project._id);

    // Empty project list: return zero statistics
    if (projectIds.length === 0) {
      return res.status(200).json({
        success: true,
        stats: {
          totalProjects: 0,
          totalTasks: 0,
          tasksByStatus: {
            todo: 0,
            inProgress: 0,
            done: 0,
          },
          totalIssues: 0,
          issuesByStatus: {
            open: 0,
            inProgress: 0,
            resolved: 0,
            closed: 0,
          },
          issuesBySeverity: {
            low: 0,
            medium: 0,
            high: 0,
            critical: 0,
          },
        },
        recentTasks: [],
        recentIssues: [],
      });
    }

    const [
      totalTasks,
      todoTasks,
      inProgressTasks,
      doneTasks,
      totalIssues,
      openIssues,
      inProgressIssues,
      resolvedIssues,
      closedIssues,
      lowIssues,
      mediumIssues,
      highIssues,
      criticalIssues,
      recentTasks,
      recentIssues,
    ] = await Promise.all([
      Task.countDocuments({ project: { $in: projectIds } }),
      Task.countDocuments({
        project: { $in: projectIds },
        status: "todo",
      }),
      Task.countDocuments({
        project: { $in: projectIds },
        status: "in-progress",
      }),
      Task.countDocuments({
        project: { $in: projectIds },
        status: "done",
      }),

      Issue.countDocuments({ project: { $in: projectIds } }),
      Issue.countDocuments({
        project: { $in: projectIds },
        status: "open",
      }),
      Issue.countDocuments({
        project: { $in: projectIds },
        status: "in-progress",
      }),
      Issue.countDocuments({
        project: { $in: projectIds },
        status: "resolved",
      }),
      Issue.countDocuments({
        project: { $in: projectIds },
        status: "closed",
      }),

      Issue.countDocuments({
        project: { $in: projectIds },
        severity: "low",
      }),
      Issue.countDocuments({
        project: { $in: projectIds },
        severity: "medium",
      }),
      Issue.countDocuments({
        project: { $in: projectIds },
        severity: "high",
      }),
      Issue.countDocuments({
        project: { $in: projectIds },
        severity: "critical",
      }),

      Task.find({ project: { $in: projectIds } })
        .populate("project", "name")
        .populate("assignedTo", "name email")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),

      Issue.find({ project: { $in: projectIds } })
        .populate("project", "name")
        .populate("reportedBy", "name email")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalProjects: projects.length,
        totalTasks,
        tasksByStatus: {
          todo: todoTasks,
          inProgress: inProgressTasks,
          done: doneTasks,
        },
        totalIssues,
        issuesByStatus: {
          open: openIssues,
          inProgress: inProgressIssues,
          resolved: resolvedIssues,
          closed: closedIssues,
        },
        issuesBySeverity: {
          low: lowIssues,
          medium: mediumIssues,
          high: highIssues,
          critical: criticalIssues,
        },
      },
      recentTasks,
      recentIssues,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
