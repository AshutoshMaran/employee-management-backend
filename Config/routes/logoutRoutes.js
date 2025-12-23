const express=require("express");
const router=express.Router();

const{logoutSuperAdmin, logoutAdmin, logoutEmployee}=require("../controllers/logoutController");
const { authenticate } = require("../middleware/authMiddleware");
const { adminAuthenticate } = require("../middleware/adminAuthenticate");
const { employeeAuthenticate } = require("../middleware/employeeAuthenticate");






router.post("/superAdmin",authenticate,logoutSuperAdmin);

router.post("/admin",adminAuthenticate,logoutAdmin);

router.post("/employee",employeeAuthenticate,logoutEmployee);


module.exports = router;