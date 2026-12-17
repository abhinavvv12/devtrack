
const request = require("supertest");
const app = require("../src/app");
const Project = require("../src/models/Project");
const Task = require("../src/models/Task");

describe("Tasks API", () => {
  let ownerToken;
  let ownerId;
  let memberToken;
  let memberId;
  let projectId;
  let taskId;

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
      "Task Owner",
      "taskowner@example.com"
    );

    const member = await registerUser(
      "Task Member",
      "taskmember@example.com"
    );

    ownerToken = owner.token;
    ownerId = owner.user._id || owner.user.id;

    memberToken = member.token;
    memberId = member.user._id || member.user.id;

    const projectResponse = await request(app)
      .post("/api/projects")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        name: "Task Testing Project",
        description: "Testing task management",
      });

    projectId = projectResponse.body.project._id;

    await Project.findByIdAndUpdate(projectId, {
      $addToSet: { members: memberId },
    });
  });

  const createTask = async (token = ownerToken, data = {}) => {
    return request(app)
      .post(`/api/projects/${projectId}/tasks`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Build Authentication API",
        description: "Create authentication endpoints",
        priority: "high",
        ...data,
      });
  };

  describe("POST /api/projects/:projectId/tasks", () => {
    test("should create a task successfully", async () => {
      const response = await createTask();

      expect(response.statusCode).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.task.title).toBe(
        "Build Authentication API"
      );
      expect(response.body.task.status).toBe("todo");
      expect(response.body.task.priority).toBe("high");

      taskId = response.body.task._id;
    });

    test("should allow a project member to create a task", async () => {
      const response = await createTask(memberToken);

      expect(response.statusCode).toBe(201);
      expect(response.body.success).toBe(true);
    });

    test("should reject a task without a title", async () => {
      const response = await createTask(ownerToken, {
        title: "",
      });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test("should reject an invalid task status", async () => {
      const response = await createTask(ownerToken, {
        status: "invalid-status",
      });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test("should assign a task to a project member", async () => {
      const response = await createTask(ownerToken, {
        assignedTo: memberId,
      });

      expect(response.statusCode).toBe(201);
      expect(response.body.task.assignedTo).toBe(memberId);
    });

    test("should reject assigning a task to a non-member", async () => {
      const anotherUser = await registerUser(
        "Outside User",
        "outside-task@example.com"
      );

      const response = await createTask(ownerToken, {
        assignedTo: anotherUser.user._id || anotherUser.user.id,
      });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe("GET /api/projects/:projectId/tasks", () => {
    test("should return all tasks in a project", async () => {
      await createTask();

      const response = await request(app)
        .get(`/api/projects/${projectId}/tasks`)
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(1);
      expect(response.body.tasks[0].title).toBe(
        "Build Authentication API"
      );
    });
  });

  describe("PUT /api/projects/:projectId/tasks/:taskId", () => {
    beforeEach(async () => {
      const response = await createTask();
      taskId = response.body.task._id;
    });

    test("should update task details successfully", async () => {
      const response = await request(app)
        .put(`/api/projects/${projectId}/tasks/${taskId}`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          title: "Updated Authentication API",
          status: "in-progress",
          priority: "medium",
        });

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.task.title).toBe(
        "Updated Authentication API"
      );
      expect(response.body.task.status).toBe("in-progress");
    });

    test("should allow a project member to update a task", async () => {
      const response = await request(app)
        .put(`/api/projects/${projectId}/tasks/${taskId}`)
        .set("Authorization", `Bearer ${memberToken}`)
        .send({
          status: "done",
        });

      expect(response.statusCode).toBe(200);
      expect(response.body.task.status).toBe("done");
    });
  });

  describe("DELETE /api/projects/:projectId/tasks/:taskId", () => {
    beforeEach(async () => {
      const response = await createTask();
      taskId = response.body.task._id;
    });

    test("should delete a task as project owner", async () => {
      const response = await request(app)
        .delete(`/api/projects/${projectId}/tasks/${taskId}`)
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);

      const deletedTask = await Task.findById(taskId);
      expect(deletedTask).toBeNull();
    });

    test("should reject task deletion by a regular member", async () => {
      const response = await request(app)
        .delete(`/api/projects/${projectId}/tasks/${taskId}`)
        .set("Authorization", `Bearer ${memberToken}`);

      expect(response.statusCode).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});
