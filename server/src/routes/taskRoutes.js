
const express = require("express");
const router = express.Router({ mergeParams: true });

const { protect } = require("../middleware/authMiddleware");

const {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");

router.use(protect);

router.route("/")
  .post(createTask)
  .get(getTasks);

router.route("/:taskId")
  .put(updateTask)
  .delete(deleteTask);

module.exports = router;
