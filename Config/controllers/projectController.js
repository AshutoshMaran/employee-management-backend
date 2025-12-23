const mongoose = require('mongoose');
const Project = require("../models/projectSchema");
const Login = require("../models/loginModel"); 
const Employee = require("../models/employe"); 
const adminProfileModel = require("../models/adminProfileModel");

// Add new project (Superadmin only)
const addProject = async (req, res) => {
  try {
    const { title, description, startDate, technologies, adminId, status } = req.body;

    if (!title || !description || !startDate || !technologies || !adminId) {
      return res.status(400).json({ message: "All required fields must be provided" });
    }
    

    // Check admin exists
    // const admin = await Login.findOne({ emp_id : adminId, role: "admin" });
    // if (!admin) {
    //   return res.status(404).json({ message: "Admin not found" });
    // }

   const project = await Project.create({
  title,
  description,
  startDate,
  technologies,
  admin: [adminId], // ✅ array
  status: status || "opening",
});


    return res.status(201).json({
      message: "Project created successfully",
      project
    });
  } catch (error) {
    console.error("addProject error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all projects
const getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find()
        .populate("admin", "adminName adminEmail adminId")
      .populate({
        path: "assignedEmployees.employeeDbId",
        match:{ approve: true },
        select: "_id employeeId firstName lastName role"
      });
      projects.sort((a,b)=>a.status==="opening"?-1:1)
      projects.forEach(p => {
  p.assignedEmployees = p.assignedEmployees.filter(emp => emp.employeeDbId !== null);
});
    const total = projects.length;
    const open = projects.filter(p => p.status === "opening" || p.status === "in-progress").length;
    const closed = projects.filter(p => p.status === "closing").length;

    res.json({
      message: "Projects fetched successfully",
      stats: {
        totalProjects: total,
        openProjects: open,
        closedProjects: closed,
      },
      projects
    });
  } catch (error) {
    console.error("getAllProjects error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const assignEmployeesToProject = async (req, res) => {
  try {
    const { projectId, employeeIds } = req.body;
    console.log(projectId, employeeIds);
    
    if (!projectId || !employeeIds || !Array.isArray(employeeIds) || employeeIds.length === 0) {
      return res.status(400).json({ message: "projectId and employeeIds array are required" });
    }

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({ message: "Invalid projectId format" });
    }

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const assigned = [];
    const skipped = [];
      project.assignedEmployees = []
      // console.log('hello', notAssignedEmployees);
      employeeIds.map((item)=>{
       project.assignedEmployees.push({
        employeeDbId:item._id,
        role:item.role,
        status:"assigned"
       })
      })
  
    await project.save();

    const populatedProject = await Project.findById(employeeIds)
      .populate("admin", "name email role")
      .populate({
        path: "assignedEmployees.employeeDbId",
        select: "_id employeeId firstName lastName role"
      });
      
    return res.status(200).json({
      message: "Employees assigned to project successfully",
      project,
      assigned,
      skipped
    });
  } catch (error) {
    console.error("assignEmployeesToProject error:", error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};


const assignAdminsToProject = async (req, res) => {
  try {
    const { projectId, adminIds } = req.body;

    if (!projectId || !Array.isArray(adminIds) || adminIds.length === 0) {
      return res.status(400).json({
        message: "projectId and adminIds are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({ message: "Invalid projectId" });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // ✅ validate admins from AdminProfile (SAME MODEL AS DROPDOWN)
    const validAdmins = await adminProfileModel.find({
      _id: { $in: adminIds },
      show: true,
    }).select("_id");

    if (!validAdmins.length) {
      return res.status(404).json({ message: "No valid admins found" });
    }

    // overwrite admins
    project.admin = validAdmins.map(a => a._id);
    await project.save();

    // populate from AdminProfile
    const populatedProject = await Project.findById(projectId)
      .populate("admin", "adminName adminEmail adminId")
      .populate({
        path: "assignedEmployees.employeeDbId",
        select: "_id employeeId firstName lastName role",
      });

    return res.status(200).json({
      message: "Admins assigned successfully",
      project: populatedProject,
    });

  } catch (error) {
    console.error("assignAdminsToProject error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};








const getRoles = async (req, res) => {
  try {

    const roles = [   
      "developer",
      "tester",
      "manager",
      "lead",
      "intern",
      "designer",
      "product",
      "ops",
      "hr",
      "qa",
      "sales"
    ]; 
    return res.status(200).json({ count: roles.length, roles });
  } catch (error) {
    console.error("getRoles error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Get projects by admin

const getProjectsByAdmin = async (req, res) => {
  try {
    const { id } = req.cookies;
    console.log("my admin id" ,id);

    if (!id) return res.status(400).json({ message: "Admin ID is required" });

    const projects = await Project.find({ admin:{ $in: [id] } })
      .populate("admin", "name email role")
      .populate({
        path: "assignedEmployees.employeeDbId",
        select: "_id employeeId firstName lastName role",
        match: { approve: true },
      })
      .sort({ createdAt: -1 });

projects.forEach(p => {
  p.assignedEmployees = p.assignedEmployees.filter(emp => emp.employeeDbId !== null);
});

    // calculate stats
    const total = projects.length;
    const open = projects.filter(
      p => p.status === "opening" || p.status === "in-progress"
    ).length;
    const closed = projects.filter(p => p.status === "closing").length;

   




    return res.json({
      message: "Projects fetched successfully for this admin",
      stats: {
        totalProjects: total,
        openProjects: open,
        closedProjects: closed,
      },
      count: projects.length,
      projects,
    });
  } catch (error) {
    console.error("getProjectsByAdmin error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= GET ASSIGNED EMPLOYEES FOR A PROJECT =================
const getEmployeesByProject = async (req, res) => {
  try {
    const { projectId } = req.params;

    if (!projectId) {
      return res.status(400).json({ message: "Project ID is required" });
    }

    const project = await Project.findById(projectId).populate({
      path: "assignedEmployees.employeeDbId",
      select: "_id employeeId firstName lastName role",
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // Extract assigned employees only
    const employees = project.assignedEmployees.map((e) => ({
      _id: e.employeeDbId?._id,
      employeeId: e.employeeDbId?.employeeId,
      name: `${e.employeeDbId?.firstName || ""} ${e.employeeDbId?.lastName || ""}`.trim(),
      role: e.employeeDbId?.role,
      status: e.status,
    }));

    return res.status(200).json({
      message: "Assigned employees fetched successfully",
      count: employees.length,
      employees,
    });
  } catch (error) {
    console.error("getEmployeesByProject error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const updateProjectStatus = async(req, res)=>{
  try {
    const {projectId, status} = req.body
    const updatedProject = await Project.updateOne({_id:projectId}, {status:status});
    res.status(200).json({message:"Updated successfully."})
  } catch (error) {
    res.status(500).json({message:"Internal server error"})
  }
}



module.exports = {
  addProject,
  getAllProjects,
  assignEmployeesToProject,
  getProjectsByAdmin,
  getRoles,
  getEmployeesByProject,
  updateProjectStatus,
  assignAdminsToProject,
};




