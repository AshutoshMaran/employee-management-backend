
// routes/employeeTaskRoutes.js
const express = require("express");
const router = express.Router();
const { employeeAuthenticate } = require("../middleware/employeeAuthenticate");


const {
  getTasksByEmployee,
  updateTaskByEmployee,
  getPendingTasksEmployee
} = require("../controllers/employeeTaskController");
const upload = require("../middleware/uploadMiddleware");

 

router.get("/project/:projectId",employeeAuthenticate, getTasksByEmployee);

router.get("/alltasks",employeeAuthenticate, getTasksByEmployee);

router.get("/pending",employeeAuthenticate,getPendingTasksEmployee);


router.put(
  "/update/:taskId",
  employeeAuthenticate,
  upload.single("file"),
  updateTaskByEmployee
);

module.exports = router;
