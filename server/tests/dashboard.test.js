
const request = require("supertest");
const app = require("../src/app");
const Project = require("../src/models/Project");
const Task = require("../src/models/Task");
const Issue = require("../src/models/Issue");

describe("Dashboard API", () => {
  let ownerToken;
  let ownerId;
  let projectId;

  const registerUser = async (name, email) => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name,
        email,
        password: "password123",
      });

    return {
      token: response.body.token,
      user: response.body.user,
    };
  };

  beforeEach(async () => {
    const owner = await registerUser(
      "Dashboard Owner",
      "dashboardowner@example.com"
    );

    ownerToken = owner.token;
    ownerId = owner.user._id || owner.user.id;

    const project = await Project.create({
      name: "Dashboard Testing Project",
      description: "Testing dashboard statistics",
      owner: ownerId,
      members: [ownerId],
    });

    projectId = project._id;

    await Task.create([
      {
        title: "Task One",
        project: projectId,
        createdBy: ownerId,
        status: "todo",
        priority: "low",
      },
      {
        title: "Task Two",
        project: projectId,
        createdBy: ownerId,
        status: "in-progress",
        priority: "medium",
      },
      {
        title: "Task Three",
        project: projectId,
        createdBy: ownerId,
        status: "done",
        priority: "high",
      },
    ]);

    await Issue.create([
      {
        title: "Low Severity Issue",
        description: "Testing low severity",
        project: projectId,
        reportedBy: ownerId,
        status: "open",
        severity: "low",
      },
      {
        title: "Medium Severity Issue",
        description: "Testing medium severity",
        project: projectId,
        reportedBy: ownerId,
        status: "in-progress",
        severity: "medium",
      },
      {
        title: "High Severity Issue",
        description: "Testing high severity",
        project: projectId,
        reportedBy: ownerId,
        status: "resolved",
        severity: "high",
      },
      {
        title: "Critical Severity Issue",
        description: "Testing critical severity",
        project: projectId,
        reportedBy: ownerId,
        status: "closed",
        severity: "critical",
      },
    ]);
  });

  describe("GET /api/dashboard/stats", () => {
    test("should return dashboard statistics for an authenticated user", async () => {
      const response = await request(app)
        .get("/api/dashboard/stats")
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.stats).toBeDefined();
    });

    test("should return correct project and task statistics", async () => {
      const response = await request(app)
        .get("/api/dashboard/stats")
        .set("Authorization", `Bearer ${ownerToken}`);

      const stats = response.body.stats;

      expect(stats.totalProjects).toBe(1);
      expect(stats.totalTasks).toBe(3);

      expect(stats.tasksByStatus).toEqual({
        todo: 1,
        inProgress: 1,
        done: 1,
      });
    });

    test("should return correct issue status statistics", async () => {
      const response = await request(app)
        .get("/api/dashboard/stats")
        .set("Authorization", `Bearer ${ownerToken}`);

      const stats = response.body.stats;

      expect(stats.totalIssues).toBe(4);

      expect(stats.issuesByStatus).toEqual({
        open: 1,
        inProgress: 1,
        resolved: 1,
        closed: 1,
      });
    });

    test("should return correct issue severity statistics", async () => {
      const response = await request(app)
        .get("/api/dashboard/stats")
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(response.body.stats.issuesBySeverity).toEqual({
        low: 1,
        medium: 1,
        high: 1,
        critical: 1,
      });
    });

    test("should return recent tasks and issues", async () => {
      const response = await request(app)
        .get("/api/dashboard/stats")
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(response.body.recentTasks).toHaveLength(3);
      expect(response.body.recentIssues).toHaveLength(4);

      expect(response.body.recentTasks[0].project.name).toBe(
        "Dashboard Testing Project"
      );

      expect(response.body.recentIssues[0].project.name).toBe(
        "Dashboard Testing Project"
      );
    });

    test("should return zero statistics when the user has no projects", async () => {
      const anotherUser = await registerUser(
        "New Dashboard User",
        "newdashboard@example.com"
      );

      const response = await request(app)
        .get("/api/dashboard/stats")
        .set("Authorization", `Bearer ${anotherUser.token}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.stats.totalProjects).toBe(0);
      expect(response.body.stats.totalTasks).toBe(0);
      expect(response.body.stats.totalIssues).toBe(0);
      expect(response.body.recentTasks).toEqual([]);
      expect(response.body.recentIssues).toEqual([]);
    });

    test("should reject unauthenticated dashboard requests", async () => {
      const response = await request(app)
        .get("/api/dashboard/stats");

      expect(response.statusCode).toBe(401);
    });

    test("should not include another user's projects or data", async () => {
      const anotherUser = await registerUser(
        "Private Dashboard User",
        "privatedashboard@example.com"
      );

      const otherProject = await Project.create({
        name: "Private Project",
        owner: anotherUser.user._id || anotherUser.user.id,
        members: [
          anotherUser.user._id || anotherUser.user.id,
        ],
      });

      await Task.create({
        title: "Private Task",
        project: otherProject._id,
        createdBy: anotherUser.user._id || anotherUser.user.id,
      });

      const response = await request(app)
        .get("/api/dashboard/stats")
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.stats.totalProjects).toBe(1);
      expect(response.body.stats.totalTasks).toBe(3);
      expect(response.body.stats.totalIssues).toBe(4);
    });
  });
});
