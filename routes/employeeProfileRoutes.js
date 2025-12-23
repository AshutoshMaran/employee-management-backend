const express = require("express");
const router = express.Router();
const { getProfile } = require("../controllers/employeeProfileController");
const { authenticate, authorizeRoles } = require("../middleware/authMiddleware");
const {requestProfileUpdate}=require("../controllers/employeeProfileController");
const upload = require("../middleware/uploadMiddleware");
const { employeeAuthenticate } = require("../middleware/employeeAuthenticate");

router.get("/profileUser",employeeAuthenticate, getProfile);
router.post("/request-update",requestProfileUpdate)

module.exports = router; 


