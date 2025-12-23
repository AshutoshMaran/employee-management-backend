const mongoose = require("mongoose");
const Task = require("../models/taskModel");
const Project = require("../models/projectSchema");
const Login = require('../models/loginModel');
const Admin=require("../models/adminProfileModel");





const updateTasksByAdmin = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { employeeDescription, status } = req.body;
    const employeeFile = req.file ? `uploads/tasks/${req.file.filename}` : null;
    console.log('file', req.file)
    if (!mongoose.Types.ObjectId.isValid(taskId))
      return res.status(400).json({ message: "Invalid taskId" });

    if (!employeeDescription|| !status) {
      return res.status(400).json({ message: "Description and Status are required" });
    }

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const employee = await Admin.findOne({ adminEmail: req.user.email });
    if (!employee) return res.status(404).json({ message: "Admin not found" });

  
    task.description = employeeDescription;
    task.status = status;
    if (employeeFile) task.file = employeeFile    ;
    task.updatedAt = Date.now();
    console.log("Uploaded File:", req.file);
    await task.save();
    res.status(200).json({
      message: "Task updated successfully",
      task,
    });
  } catch (error) {
    console.error("Error updating task:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};





module.exports = {updateTasksByAdmin};