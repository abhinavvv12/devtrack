
const request = require("supertest");
const app = require("../src/app");

describe("Projects API", () => {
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

  const createProject = async (token) => {
    return request(app)
      .post("/api/projects")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "DevTrack Testing Project",
        description: "Project created for automated testing",
      });
  };

  beforeEach(async () => {
    const owner = await registerUser(
      "Project Owner",
      "owner@example.com"
    );

    ownerToken = owner.token;
    ownerId = owner.user._id || owner.user.id;

    const projectResponse = await createProject(ownerToken);

    projectId = projectResponse.body.project._id;
  });

  describe("POST /api/projects", () => {
    test("should create a new project", async () => {
      const response = await createProject(ownerToken);

      expect(response.statusCode).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.project.name).toBe(
        "DevTrack Testing Project"
      );
    });

    test("should reject project creation without a name", async () => {
      const response = await request(app)
        .post("/api/projects")
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          description: "Missing project name",
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test("should reject unauthenticated project creation", async () => {
      const response = await request(app)
        .post("/api/projects")
        .send({
          name: "Unauthorized Project",
        });

      expect(response.statusCode).toBe(401);
    });
  });

  describe("GET /api/projects", () => {
    test("should return projects belonging to the user", async () => {
      const response = await request(app)
        .get("/api/projects")
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(1);
      expect(response.body.projects[0].owner._id).toBe(ownerId);
    });
  });

  describe("GET /api/projects/:id", () => {
    test("should return a specific project", async () => {
      const response = await request(app)
        .get(`/api/projects/${projectId}`)
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.project._id).toBe(projectId);
    });

    test("should reject an invalid project ID", async () => {
      const response = await request(app)
        .get("/api/projects/invalid-id")
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe("PUT /api/projects/:id", () => {
    test("should update a project as its owner", async () => {
      const response = await request(app)
        .put(`/api/projects/${projectId}`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          name: "Updated DevTrack Project",
          description: "Updated project description",
          status: "completed",
        });

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.project.name).toBe(
        "Updated DevTrack Project"
      );
      expect(response.body.project.status).toBe("completed");
    });

    test("should reject project updates from non-owners", async () => {
      const anotherUser = await registerUser(
        "Another User",
        "another@example.com"
      );

      const response = await request(app)
        .put(`/api/projects/${projectId}`)
        .set("Authorization", `Bearer ${anotherUser.token}`)
        .send({
          name: "Unauthorized Update",
        });

      expect(response.statusCode).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe("DELETE /api/projects/:id", () => {
    test("should delete a project as its owner", async () => {
      const response = await request(app)
        .delete(`/api/projects/${projectId}`)
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);

      const checkResponse = await request(app)
        .get(`/api/projects/${projectId}`)
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(checkResponse.statusCode).toBe(404);
    });

    test("should reject project deletion from non-owners", async () => {
      const anotherUser = await registerUser(
        "Another User",
        "another@example.com"
      );

      const response = await request(app)
        .delete(`/api/projects/${projectId}`)
        .set("Authorization", `Bearer ${anotherUser.token}`);

      expect(response.statusCode).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});
