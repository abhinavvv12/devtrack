
const request = require("supertest");
const app = require("../src/app");
const Project = require("../src/models/Project");
const Issue = require("../src/models/Issue");

describe("Issues API", () => {
  let ownerToken;
  let memberToken;
  let memberId;
  let projectId;
  let issueId;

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
      "Issue Owner",
      "issueowner@example.com"
    );

    const member = await registerUser(
      "Issue Member",
      "issuemember@example.com"
    );

    ownerToken = owner.token;
    memberToken = member.token;
    memberId = member.user._id || member.user.id;

    const projectResponse = await request(app)
      .post("/api/projects")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        name: "Issue Testing Project",
        description: "Testing issue management",
      });

    projectId = projectResponse.body.project._id;

    await Project.findByIdAndUpdate(projectId, {
      $addToSet: { members: memberId },
    });
  });

  const createIssue = async (token = ownerToken, data = {}) => {
    return request(app)
      .post(`/api/projects/${projectId}/issues`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Login API returns an error",
        description: "The login endpoint returns an unexpected error.",
        severity: "high",
        ...data,
      });
  };

  describe("POST /api/projects/:projectId/issues", () => {
    test("should report a new issue successfully", async () => {
      const response = await createIssue();

      expect(response.statusCode).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.issue.title).toBe(
        "Login API returns an error"
      );
      expect(response.body.issue.status).toBe("open");
      expect(response.body.issue.severity).toBe("high");
    });

    test("should allow a project member to report an issue", async () => {
      const response = await createIssue(memberToken);

      expect(response.statusCode).toBe(201);
      expect(response.body.success).toBe(true);
    });

    test("should reject an issue without a title", async () => {
      const response = await createIssue(ownerToken, {
        title: "",
      });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test("should reject an issue without a description", async () => {
      const response = await createIssue(ownerToken, {
        description: "",
      });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test("should reject an invalid issue status", async () => {
      const response = await createIssue(ownerToken, {
        status: "invalid-status",
      });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test("should reject an invalid severity", async () => {
      const response = await createIssue(ownerToken, {
        severity: "urgent",
      });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test("should allow assigning an issue to a project member", async () => {
      const response = await createIssue(ownerToken, {
        assignedTo: memberId,
      });

      expect(response.statusCode).toBe(201);
      expect(response.body.issue.assignedTo).toBe(memberId);
    });
  });

  describe("GET /api/projects/:projectId/issues", () => {
    test("should return all issues in a project", async () => {
      await createIssue();

      const response = await request(app)
        .get(`/api/projects/${projectId}/issues`)
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(1);
      expect(response.body.issues[0].title).toBe(
        "Login API returns an error"
      );
    });
  });

  describe("PUT /api/projects/:projectId/issues/:issueId", () => {
    beforeEach(async () => {
      const response = await createIssue();
      issueId = response.body.issue._id;
    });

    test("should update issue details successfully", async () => {
      const response = await request(app)
        .put(`/api/projects/${projectId}/issues/${issueId}`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          title: "Updated login bug",
          status: "in-progress",
          severity: "critical",
        });

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.issue.title).toBe("Updated login bug");
      expect(response.body.issue.status).toBe("in-progress");
      expect(response.body.issue.severity).toBe("critical");
    });

    test("should allow a project member to update an issue", async () => {
      const response = await request(app)
        .put(`/api/projects/${projectId}/issues/${issueId}`)
        .set("Authorization", `Bearer ${memberToken}`)
        .send({
          status: "resolved",
        });

      expect(response.statusCode).toBe(200);
      expect(response.body.issue.status).toBe("resolved");
    });
  });

  describe("DELETE /api/projects/:projectId/issues/:issueId", () => {
    beforeEach(async () => {
      const response = await createIssue();
      issueId = response.body.issue._id;
    });

    test("should delete an issue as project owner", async () => {
      const response = await request(app)
        .delete(`/api/projects/${projectId}/issues/${issueId}`)
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);

      const deletedIssue = await Issue.findById(issueId);
      expect(deletedIssue).toBeNull();
    });

    test("should reject issue deletion by a regular member", async () => {
      const response = await request(app)
        .delete(`/api/projects/${projectId}/issues/${issueId}`)
        .set("Authorization", `Bearer ${memberToken}`);

      expect(response.statusCode).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});
