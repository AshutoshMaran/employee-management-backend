const express = require("express");
const router = express.Router();
const {rejectEmployeeUpdate } = require("../controllers/createEmpController");
const { authenticate, authorizeRoles } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
// router.get("/employees/table", getEmployeesForTable);
 router.put(
   '/reject/:id',
   authenticate,
   authorizeRoles('superadmin'),
   rejectEmployeeUpdate
 );
 

module.exports = router;
