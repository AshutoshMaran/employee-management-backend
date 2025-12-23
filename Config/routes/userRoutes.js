// routes/userRoutes.js
const express = require("express");
const router = express.Router();
const loginUser = require("../controllers/authController");
const { createEmpl,getEmployeeList, getAllEmployees,deleteEmployee, getEmployeeById,submitEmployeeUpdate,approveEmployeeUpdate,rejectEmployeeUpdate   ,saveApprovedUpdates} = require("../controllers/createEmpController");
const { authenticate, authorizeRoles } = require("../middleware/authMiddleware");
// const { taskAdd, getMyTask } = require('../controllers/taskController');
// const { leaveData, getAllLeaves } = require("../controllers/leaveController");
const {projectData, getAllProjects,updateProject} = require("../controllers/projectController");
const multer = require("multer");
// const upload = require("../middleware/uploadMiddleware.js");

const superadminAdminMiddleware=require("../middleware/superadminAdminMiddleware")




// Tasks
// router.post('/create-task', authenticate, authorizeRoles("admin"), taskAdd);
// router.get('/get-task', getMyTask)
// Employees
router.post("/create-emp",  createEmpl);  
router.get("/get-employees",getAllEmployees);
router.delete("/delete-employee/:id",authenticate,authorizeRoles("admin"),deleteEmployee);
router.get("/getEmployeeById/:id",authenticate,getEmployeeById);
router.get("/getEmployeeList",superadminAdminMiddleware, getEmployeeList); //DOUBT.......................................
router.post("/login", loginUser);//login



// Upload config for employee documents
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/employeeDocs/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + file.originalname;
    cb(null, uniqueSuffix);
  },
});

const upload = multer({ storage });


// Superadmin approves employee updates
router.put("/approve-employee-update/:id", 
  authenticate,
  authorizeRoles("superadmin"),
  approveEmployeeUpdate
);

// Superadmin rejects employee updates
// router.put("/reject-employee-update/:id", 
//   authenticate,
//   authorizeRoles("superadmin"),
//   rejectEmployeeUpdate
// );

// router.put(
//   '/reject/:id',
//   authenticate,
//   authorizeRoles('superadmin'),
//   rejectEmployeeUpdate
// );

// Admin saves final approved updates
router.put("/save-approved-updates/:id", 
  authenticate,
  authorizeRoles("admin"),
  saveApprovedUpdates
);








// Leave Requests

// router.post("/leave/apply/:id", authenticate,leaveData);
// router.get("/leave/all" ,getAllLeaves);

//project-details
// router.post("/assign-project", authenticate,authorizeRoles("admin"), projectData);
// router.get("/get-projects",authenticate,authorizeRoles("admin"),getAllProjects)
// router.put("/update-project/:projectId",updateProject);
module.exports = router;
