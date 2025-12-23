
const express = require("express");
const router = express.Router();


const { authenticate, authorizeRoles } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");


const { addTask, getTasksByProject ,getPendingTasks} = require("../controllers/taskController");
const { getEmployeesByProject } = require("../controllers/projectController");
const { adminAuthenticate } = require("../middleware/adminAuthenticate");
const { default: getStatus } = require("../controllers/getStatus");


router.post(
  "/add-task",
  adminAuthenticate,
  authorizeRoles("admin"),
  upload.single("file"),
  addTask
);

router.get(
  "/:projectId",
  adminAuthenticate,
  getTasksByProject
);

router.get("/pending/:projectId",adminAuthenticate,getPendingTasks);

router.get(
  "/status/:projectId",
  adminAuthenticate,
  getStatus,
)

router.get(
  "/project/:projectId/employees",
  adminAuthenticate,
  authorizeRoles("admin"),
  getEmployeesByProject
);

module.exports = router;
