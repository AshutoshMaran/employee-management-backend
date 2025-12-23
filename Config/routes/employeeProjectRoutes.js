const express = require("express");
const router = express.Router();
const { authenticate, authorizeRoles } = require("../middleware/authMiddleware");
const { getProjectsByEmployee } = require("../controllers/employeeProjectController");
const { employeeAuthenticate } = require("../middleware/employeeAuthenticate");

router.get(
  "/my-projects",
  employeeAuthenticate,
  authorizeRoles("employee"),
  getProjectsByEmployee
);

router.get(
  "/:empId",
  authenticate,
  authorizeRoles("admin", "superadmin"),
  getProjectsByEmployee
);

module.exports = router;
