const mongoose = require("mongoose");
const Task = require("../models/taskModel");
const Project = require("../models/projectSchema");
const Login = require('../models/loginModel');
const Employee = require('../models/employe');

const getTasksByEmployee = async (req, res) => {
  try {
    const employeeId = req.user?.id;
    if (!employeeId) {
      return res.status(400).json({ message: "Employee ID is required" });
    }

    const projectId = req.params.projectId;
    let { date } = req.query;

 
    const selectedDate = date ? new Date(date) : new Date();
    selectedDate.setHours(0, 0, 0, 0);

 
    const start = new Date(selectedDate);
    const end = new Date(selectedDate);
    end.setDate(end.getDate() + 1); 
    end.setHours(0, 0, 0, 0);

    console.log("req.user:", req.user);


    const employee = await Employee.findOne({ email: req.user.email });
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }


    const query = {
      employees: new mongoose.Types.ObjectId(employee._id),
      createdAt: { $gte: start, $lt: end } 
    };

 
    if (projectId && mongoose.Types.ObjectId.isValid(projectId)) {
      query.projectId = new mongoose.Types.ObjectId(projectId);
    }

    const tasks = await Task.find(query)
      .populate("employees", "firstName lastName email")
      .populate("projectId", "title")
      .sort({ createdAt: 1 });

    console.log("Tasks fetched:", tasks.length);

    if (!tasks.length) {
      return res.status(200).json({ message: "No tasks found", count: 0, tasks: [] });
    }

    res.status(200).json({
      message: "Tasks fetched successfully",
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    console.error("Error fetching tasks:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};


const getAllTasksByEmployee = async (req, res) => {
  try {
    const employee = await Employee.findOne({ email: req.user.email });
    if (!employee) return res.status(404).json({ message: "Employee not found" });

    let { date } = req.query;
    let filter = { employees: new mongoose.Types.ObjectId(employee._id) };


    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);

      filter.date = { $gte: start, $lte: end };
    }

    const tasks = await Task.find(filter)
      .populate("projectId", "title description file")
      .populate("employees", "firstName lastName email")
      .sort({ createdAt: -1 });

    if (!tasks.length) {
      return res.status(200).json({
        message: date
          ? "No tasks found for selected date"
          : "No tasks found",
        count: 0,
        tasks: [],
      });
    }

    res.status(200).json({
      message: date
        ? "Tasks fetched successfully for selected date"
        : "All tasks fetched successfully",
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    console.error("Error fetching tasks:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};


const updateTaskByEmployee = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { employeeDescription, status } = req.body;
    const employeeFile = req.file ? `uploads/tasks/${req.file.filename}` : null;
// const file = req.file ? `/uploads/tasks/${req.file.filename}` : null;
    console.log('file', req.file)
    if (!mongoose.Types.ObjectId.isValid(taskId))
      return res.status(400).json({ message: "Invalid taskId" });

    if (!employeeDescription|| !status) {
      return res.status(400).json({ message: "Description and Status are required" });
    }

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const employee = await Employee.findOne({ email: req.user.email });
    if (!employee) return res.status(404).json({ message: "Employee not found" });

    if (!task.employees.includes(employee._id))
      return res.status(403).json({ message: "Unauthorized" });
    task.employeeDescription = employeeDescription;
    task.status = status;
    if (employeeFile) task.employeeFile = employeeFile    ;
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

const getPendingTasksEmployee= async(req,res)=>{

  try{
    const employeeId = req.user?.id;
    if (!employeeId) {
      return res.status(400).json({ message: "Employee ID is required" });
    }

    const projectId = req.params.projectId;


      console.log("req.user:", req.user);


    const employee = await Employee.findOne({ email: req.user.email });
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }


      const query = {
      employees: new mongoose.Types.ObjectId(employee._id),
      status: "Pending",
    };

 
    if (projectId && mongoose.Types.ObjectId.isValid(projectId)) {
      query.projectId = new mongoose.Types.ObjectId(projectId);
    }
    

  const tasks = await Task.find(query)
      .populate("employees", "firstName lastName email")
      .populate("projectId", "title")
      .sort({ createdAt: 1 });

         console.log("pending tasks fetched:", tasks.length);

    if (!tasks.length) {
      return res.status(200).json({ message: "No pending tasks found", count: 0, tasks: [] });
    }

    res.status(200).json({
      message: "Tasks fetched successfully",
      count: tasks.length,
      tasks,
    });

  }
  catch(error){
 console.error("Error fetching pending tasks:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }

}



module.exports = { getTasksByEmployee, updateTaskByEmployee,getAllTasksByEmployee,getPendingTasksEmployee };

