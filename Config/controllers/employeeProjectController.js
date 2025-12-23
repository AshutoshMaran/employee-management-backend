const Project = require("../models/projectSchema");
const Employee = require("../models/employe");

const getProjectsByEmployee = async (req, res) => {
  try {
    // Employee ID comes from token (req.user) or param fallback
    const employeeId = req.user?.id || req.params.empId;
    const email = req.user?.email;
    
    if (!employeeId && !email) {
      return res.status(400).json({ message: "Employee ID or email is required" });
    }

    // Get the logged-in employee document
    const employee = await Employee.findOne({ email: email });
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }


    const employeeName=employee.firstName;
    


    // Find all projects where this employee is assigned
    const projects = await Project.find({
      "assignedEmployees.employeeDbId": employee._id
    })
      .populate("admin", "firstName lastName role email")
      .populate("assignedEmployees.employeeDbId", "firstName lastName email employeeId");

    if (!projects.length) {
      return res.status(200).json({
        message: "No projects found for this employee",
        count: 0,
        projects: [],
      });
    }

    // Format response data
    const formattedProjects = projects.map((project) => {
      const employeeData = project.assignedEmployees.find(
        (e) => e.employeeDbId?._id.toString() === employee._id.toString()
      );

      return {
        projectId: project._id,
        title: project.title,
        description: project.description,
        status: project.status,
        technologies: project.technologies || [], // show tech stack
        startDate: project.startDate,
        endDate: project.endDate,
        employeeName:employeeName,
        // Admin info
        createdBy: {
          name: project.admin
            ? `${project.admin.firstName} ${project.admin.lastName}`
            : "Unknown",
          role: project.admin?.role || "Admin",
          email: project.admin?.email || "",
        },

        // Employee’s role in this project
        roleInProject: employeeData?.role || "Member",

        // All team members on this project
        teamMembers: project.assignedEmployees.map((emp) => ({
          employeeId: emp.employeeDbId?._id,
          name: `${emp.employeeDbId?.firstName || ""} ${emp.employeeDbId?.lastName || ""}`,
          email: emp.employeeDbId?.email,
          employeeCode: emp.employeeDbId?.employeeId,
          role: emp.role,
        })),
      };
    });

    res.status(200).json({
      message: "Projects fetched successfully",
      count: formattedProjects.length,
      projects: formattedProjects,
    });
  } catch (error) {
    console.error("Error fetching employee projects:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

module.exports = { getProjectsByEmployee };
