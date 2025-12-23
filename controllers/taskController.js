
const mongoose = require("mongoose");
const Task = require("../models/taskModel");

const addTask = async (req, res) => {
  try {
    const { description, employees, projectId } = req.body;
    // const file = req.file ? req.file.path : null;
        const file = req.file ? `uploads/tasks/${req.file.filename}` : null;

    if (!description || !employees || employees.length === 0 || !projectId) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const employeeIds = employees.map((id) => new mongoose.Types.ObjectId(id));
    console.log('project id', projectId);
    const task = await Task.create({
      description,
      employees: employeeIds,
      projectId: projectId,
      file,  
    });

    res.status(201).json({ message: "Task added successfully", task });
  } catch (error) {
    console.error("addTask error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


const getTasksByProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { date } = req.query;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({ message: "Invalid projectId" });
    }


    const filterDate = date ? new Date(date) : new Date();
    filterDate.setHours(0, 0, 0, 0); 
    const nextDay = new Date(filterDate);
    nextDay.setDate(nextDay.getDate() + 1); 
    const tasks = await Task.find({
      projectId,
      createdAt: { $gte: filterDate, $lt: nextDay },
    })
      .populate("employees", "firstName lastName employeeId")
      .populate("projectId", "title")
      .sort({ createdAt: 1 }); 


    res.status(200).json({
      message: "Tasks fetched successfully",
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    console.error("getTasksByProject error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};




const getPendingTasks= async(req,res)=>{
  

  try{
    const { projectId } = req.params; 

    console.log(projectId);

  if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({ message: "Invalid projectId" });
    }
    const tasks = await Task.find({
      projectId,
      status: "Pending",
      
    })
      .populate("employees", "firstName lastName employeeId")
      .populate("projectId", "title")
      .sort({ createdAt: 1 }); 

        res.status(200).json({
      message: "Pending tasks fetched successfully",
      count: tasks.length,
      tasks,
    });
    
    }
    catch (error) {
    console.error("getTasksByProject error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
    


}

module.exports = { addTask, getTasksByProject,getPendingTasks };
