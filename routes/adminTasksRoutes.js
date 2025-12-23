const express =require("express");
const { adminAuthenticate } = require("../middleware/adminAuthenticate");
const upload = require("../middleware/uploadMiddleware");
const router= express.Router();

const {updateTasksByAdmin}= require("../controllers/updateTasksByAdmin");



router.put("/update/:taskId",adminAuthenticate,upload.single("file"),updateTasksByAdmin);


module.exports=router;