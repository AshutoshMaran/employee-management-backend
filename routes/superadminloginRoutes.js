const express = require("express");
const router = express.Router();
const { createSuperAdmin, superAdminLogin, superAdminDashboard ,rejectReason} = require("../controllers/superadminloginController");

// const authMiddleware  = require("../middleware/authMiddleware");
const authMiddleware  = require("../middleware/superadminloginMiddleware");
const { authenticate } = require("../middleware/authMiddleware");

//superadmin create
// router.post("/create", createSuperAdmin);

// SuperAdmin login
router.post("/login", superAdminLogin);


router.get("/reason/:id",authenticate,rejectReason);

// Protected route
router.get("/dashboard", authMiddleware(["superadmin"]), superAdminDashboard);

module.exports = router;

