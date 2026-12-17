
const express = require("express");
const router = express.Router({ mergeParams: true });

const { protect } = require("../middleware/authMiddleware");

const {
  createIssue,
  getIssues,
  updateIssue,
  deleteIssue,
} = require("../controllers/issueController");

router.use(protect);

router.route("/")
  .post(createIssue)
  .get(getIssues);

router.route("/:issueId")
  .put(updateIssue)
  .delete(deleteIssue);

module.exports = router;
