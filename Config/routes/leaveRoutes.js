const express = require("express");
const router = express.Router();

const { authenticate, authorizeRoles } = require("../middleware/authMiddleware");
const { submitLeave, getAllLeaves, updateLeaveStatus } = require("../controllers/leaveController");

// Employee → submit leave
router.post("/employee/leave", authenticate, authorizeRoles("employee"), submitLeave);

// Admin → get all leave requests
router.get("/leaves", authenticate, authorizeRoles("admin"), getAllLeaves);

// Admin → approve/reject leave
router.put("/leave/:id/status", authenticate, authorizeRoles("admin"), updateLeaveStatus);

module.exports = router;
