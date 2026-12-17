
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addProjectMember,
  removeProjectMember,
} = require("../controllers/projectController");

// All project routes require authentication.
router.use(protect);

router.route("/")
  .post(createProject)
  .get(getProjects);

// Team member routes
router.post("/:id/members", addProjectMember);
router.delete("/:id/members/:userId", removeProjectMember);

// Project CRUD routes
router.route("/:id")
  .get(getProjectById)
  .put(updateProject)
  .delete(deleteProject);

module.exports = router;
