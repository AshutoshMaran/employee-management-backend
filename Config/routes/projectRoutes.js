// const express = require("express");
// const { addProject, getAllProjects,syncSuperadminToAdmin,getProjectsByAdmin,  assignEmployeesToProject,
//  } = require("../controllers/projectController");

// const router = express.Router();

// // POST /api/projects -> Superadmin adds a new project
// router.post("/superadminaddproject", addProject);

// // GET /api/projects -> List all projects
// router.get("/getallproject", getAllProjects);

// // router.post("/admin/add-employee", addEmployeeByAdmin);

// // Superadmin syncs project/employee data to Admin
// router.get("/superadmin-sync/:projectId", syncSuperadminToAdmin);
 

// router.get("/admin/projects/:adminId", getProjectsByAdmin);


// // Admin assigns employees to project
// router.post("/admin/assign-employees", assignEmployeesToProject);

// module.exports = router;                                












const express = require("express");
const {
  addProject,
  getAllProjects,

  syncSuperadminToAdmin,
  getProjectsByAdmin,
  assignEmployeesToProject,
  getEmployeesForSelector,
  getRoles,
  updateProjectStatus,
  assignAdminsToProject
} = require("../controllers/projectController");


const {
  authenticate,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const {adminAuthenticate}=require("../middleware/adminAuthenticate");

const router = express.Router();

// Superadmin adds a new project
router.post("/superadminaddproject", addProject);

// List all projects
router.get("/getallproject",authenticate,getAllProjects);

// Get projects by admin
router.get("/admin/projects",adminAuthenticate, getProjectsByAdmin);
router.put("/admin/update-project-status",adminAuthenticate, updateProjectStatus);


// Admin assigns employees to project
router.post("/admin/assign-employees",adminAuthenticate,assignEmployeesToProject);

//SuperAdmin assigns employees to project
router.post("/SuperAdmin/assign-employees",authenticate,assignEmployeesToProject);

//SuperAdmin assigns admin to project 
router.post("/SuperAdmin/assign-admins",authenticate,assignAdminsToProject)


// Superadmin assigns employees to project
router.post("/superadmin/assign-employees", assignEmployeesToProject);


// Roles dropdown for frontend (new)
router.get("/employees/roles",getRoles)

module.exports = router;
