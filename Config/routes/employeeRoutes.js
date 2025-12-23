const express = require("express");
const router = express.Router();
const {authenticate,authorizeRoles} = require("../middleware/authMiddleware")
const upload = require("../middleware/uploadMiddleware.js");
const { addEmployee, getEmployees,getEmployeesAdmin } = require("../controllers/adminController.js");
const { getEmployeesForSuperAdmin, toggleApprove,rejectEmployee } = require("../controllers/superadminemployeeController.js");
const authMiddleware  = require("../middleware/superadminloginMiddleware");
const { adminAuthenticate } = require("../middleware/adminAuthenticate.js");
const superadminAdminMiddleware = require("../middleware/superadminAdminMiddleware.js");
const {superAddEmployee}=require("../controllers/superAddEmployee.js");

router.post("/add-employee",adminAuthenticate, upload.fields([   
  { name: "addressProof", maxCount: 1 },
  { name: "educationCertificate", maxCount: 1 },
  { name: "OtherDocuments", maxCount: 10 },
    { name: "localAddressProof",maxCount:1} 
]), addEmployee);

router.post("/add-employee-super",authenticate, upload.fields([   
  { name: "addressProof", maxCount: 1 },
  { name: "educationCertificate", maxCount: 1 },
  { name: "OtherDocuments", maxCount: 10 },
  { name: "localAddressProof",maxCount:1}     
]), superAddEmployee);


// CHANGE :- puting the middleware in the /employees

router.get("/superadmin/employees",authMiddleware(["superadmin"]) ,getEmployeesForSuperAdmin);    
router.put("/superadmin/employees/toggle/:id",authenticate, authorizeRoles('superadmin'), toggleApprove,);   
router.get("/employees",authenticate,getEmployees); 


router.get("/employeesAdmin",adminAuthenticate,getEmployeesAdmin);   
// router.put('/employees/:id/reject', authenticate, authorizeRoles('superadmin'), rejectEmployee);   


module.exports = router;
