// routes/adminRoutes.js (or whichever router you manage admin endpoints)
const express = require("express");
const router = express.Router();
const { authenticate, authorizeRoles } = require("../middleware/authMiddleware");
const { getAdminRequests, getAdminRequestById } = require("../controllers/adminRequestsController");
                                
const superadminAdminMiddleware=require("../middleware/superadminAdminMiddleware");
const { adminAuthenticate } = require("../middleware/adminAuthenticate");

// list all requests submitted by the logged-in admin
router.get("/requests",adminAuthenticate, getAdminRequests);

// view a specific request details
router.get("/requests/:id", authenticate, authorizeRoles("admin"), getAdminRequestById);

module.exports = router;