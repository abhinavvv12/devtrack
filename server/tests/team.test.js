
const request = require("supertest");
const bcrypt = require("bcryptjs");
const app = require("../src/app");
const User = require("../src/models/User");
const Project = require("../src/models/Project");
const Task = require("../src/models/Task");
const Issue = require("../src/models/Issue");

describe("Project Team Management API", () => {
  let ownerToken;
  let ownerId;
  let memberId;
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
      "Team Owner",
      "teamowner@example.com"
    );

    const member = await registerUser(
      "Team Member",
      "teammember@example.com"
    );

    ownerToken = owner.token;
    ownerId = owner.user._id || owner.user.id;
    memberId = member.user._id || member.user.id;

    const projectResponse = await request(app)
      .post("/api/projects")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        name: "Team Testing Project",
        description: "Testing team management",
      });

    projectId = projectResponse.body.project._id;
  });

  describe("POST /api/projects/:id/members", () => {
    test("should add an existing registered user", async () => {
      const response = await request(app)
        .post(`/api/projects/${projectId}/members`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          email: "teammember@example.com",
        });

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);

      const memberIds = response.body.members.map((member) =>
        String(member._id)
      );

      expect(memberIds).toContain(String(memberId));
    });

    test("should reject an unregistered email", async () => {
      const response = await request(app)
        .post(`/api/projects/${projectId}/members`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          email: "unknown@example.com",
        });

      expect(response.statusCode).toBe(404);
      expect(response.body.success).toBe(false);
    });

    test("should reject duplicate members", async () => {
      await Project.findByIdAndUpdate(projectId, {
        $addToSet: { members: memberId },
      });

      const response = await request(app)
        .post(`/api/projects/${projectId}/members`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          email: "teammember@example.com",
        });

      expect(response.statusCode).toBe(409);
      expect(response.body.success).toBe(false);
    });

    test("should reject adding a member by a non-owner", async () => {
      const member = await registerUser(
        "Another User",
        "anotheruser@example.com"
      );

      const response = await request(app)
        .post(`/api/projects/${projectId}/members`)
        .set("Authorization", `Bearer ${member.token}`)
        .send({
          email: "teammember@example.com",
        });

      expect(response.statusCode).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe("DELETE /api/projects/:id/members/:userId", () => {
    beforeEach(async () => {
      await Project.findByIdAndUpdate(projectId, {
        $addToSet: { members: memberId },
      });
    });

    test("should remove an existing team member", async () => {
      const response = await request(app)
        .delete(`/api/projects/${projectId}/members/${memberId}`)
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);

      const project = await Project.findById(projectId);

      expect(
        project.members.some(
          (id) => String(id) === String(memberId)
        )
      ).toBe(false);
    });

    test("should prevent removing the project owner", async () => {
      const response = await request(app)
        .delete(`/api/projects/${projectId}/members/${ownerId}`)
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test("should clear task and issue assignments when a member is removed", async () => {
      const task = await Task.create({
        title: "Assigned Task",
        description: "Task for removal test",
        project: projectId,
        assignedTo: memberId,
        createdBy: ownerId,
      });

      const issue = await Issue.create({
        title: "Assigned Issue",
        description: "Issue for removal test",
        project: projectId,
        reportedBy: ownerId,
        assignedTo: memberId,
      });

      const response = await request(app)
        .delete(`/api/projects/${projectId}/members/${memberId}`)
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(200);

      const updatedTask = await Task.findById(task._id);
      const updatedIssue = await Issue.findById(issue._id);

      expect(updatedTask.assignedTo).toBeNull();
      expect(updatedIssue.assignedTo).toBeNull();
    });

    test("should reject removing a user who is not a project member", async () => {
      const anotherUser = await registerUser(
        "Outside User",
        "outside@example.com"
      );

      const response = await request(app)
        .delete(
          `/api/projects/${projectId}/members/${anotherUser.user._id || anotherUser.user.id}`
        )
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});
