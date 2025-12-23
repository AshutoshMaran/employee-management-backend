const express = require("express");
const router = express.Router();
const changeRequestController = require("../controllers/employeProfileChangeRequestController");
const upload = require("../middleware/uploadMiddleware");
const { employeeAuthenticate } = require("../middleware/employeeAuthenticate");
const { authenticate } = require("../middleware/authMiddleware");

// // Employee submits update request
router.post("/request-update", upload.single("file"), changeRequestController.requestAddByEmployeeId);

router.get('/getRequestById/:id', changeRequestController.getRequestById)

router.put("/admin-action/:requestId", changeRequestController.adminActionOnRequest);

router.put("/superadmin-action/:requestId", changeRequestController.superAdminActionOnRequest);

router.get("/requests",changeRequestController.getAllChangeRequests);

router.get('/requests/emp',employeeAuthenticate,changeRequestController.getEmployeeRequests);

module.exports = router;
