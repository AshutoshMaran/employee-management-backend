const Login = require("../models/loginModel.js");
const bcrypt = require("bcrypt");
const Employee = require("../models/employe")
const Notification = require("../models/notification")
const User = require("../models/superadminloginModel")
  


//  create-Employee
const createEmpl = async (req, res) => {
  try {
    const { emp_id, name, position, department, email, password, role } =
      req.body;
      console.log(req.body)

    const existingUser = await Login.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    if (role === "employee" || role === "manager") {
      const existingEmpId = await Login.findOne({ emp_id });
      if (existingEmpId) {
        return res.status(400).json({ message: "Employee ID already exists" });
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUserData = {
      email,
      password: hashedPassword,
      role: role || "employee",
    };

    if (role === "employee" || role === "manager") {
      newUserData.emp_id = emp_id;
      newUserData.name = name;
      newUserData.position = position;
      newUserData.department = department;
      newUserData.permissions = req.body.permissions || [];
    }

    const newUser = new Login(newUserData);

    await newUser.save();
    res.status(201).json({ message: `${role} created successfully`, newUser });
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getAllEmployees = async (req, res) => {
  try {
    const employees = await Employee.find(
      { role: "employee" },
      { emp_id: 1, name: 1, position: 1, department: 1, email: 1, role: 1, _id: 0 }
    );

    res.status(200).json(employees);
  } catch (error) {
    console.error("Error fetching employees:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};


const deleteEmployee = async (req, res) => {
  try {

   
    const empId = req.params.id;
    // console.log("Deleting emp_id:", empId);

    const employee = await Employee.findOne({ emp_id: empId });

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    if (employee.role === "admin" || employee.role === "superadmin") {
      return res
        .status(403)
        .json({ message: "Cannot delete an admin or superadmin user" });
    }

    await Employee.findOneAndDelete({ emp_id: empId });

    res.status(200).json({
      message: "Employee deleted successfully",
      deletedEmployee: employee,
    });
  } catch (error) {
    console.error("Delete error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getEmployeeById = async (req, res) => {
  try {
    const empId = req.params.id; 
    console.log("this is id ",empId)
    const employee = await Employee.findById(empId);

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(200).json({success:true, employee});
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: "Internal Server Error" });
  }
};



//Admin  sends update for approval 
const submitEmployeeUpdate = async (req, res) => {
  try {
    const empId = req.params.id;
    const adminId = req.user.id // authenticated admin
    // console.log(req.user)
    const emp = await Employee.findById(empId);
    if (!emp) return res.status(404).json({ message: "Employee not found" });
    console.log(req.body)

    // Save edits in pendingUpdates
    emp.pendingUpdates = {
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      employeeId: req.body.employeeId,
      position: req.body.position,
      department: req.body.department,
      dateOfJoining: req.body.dateOfJoining,
      mobileNo: req.body.mobileNo,
      email: req.body.email,
      education: req.body.education,
      address: req.body.address,
      addressProof: req.body.addressProof,
      educationCertificate: req.body.educationCertificate,
      OtherDocuments: req.body.OtherDocuments,

    };

    emp.updateRequestStatus = "requested"; 
    emp.isApproved = false;

    await emp.save();

    // Find all superadmins
    const superadmins = await User.find({ role: "superadmin" });
    if (superadmins.length === 0) console.log("No superadmins found!");

    // Create notification for each superadmin
    for (let sa of superadmins) {
      const notif = await Notification.create({
        userId: sa._id,        // Superadmin who will see notification
        adminId: adminId,      // Admin who submitted
        employeeId: emp._id,   
        employeeName: `${emp.firstName} ${emp.lastName}`,
        employeeEmail: emp.email,
        pendingUpdates: emp.pendingUpdates, // all updated details
        message: `Update request submitted by Admin for ${emp.firstName} ${emp.lastName} (ID: ${emp.employeeId})`,
        type: "update_request"
      });
      console.log("Notification created:", notif);
    }

    res.json({ success: true, message: "Update sent for approval", status: emp.updateRequestStatus });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


//appoved by superadmin
const approveEmployeeUpdate = async (req, res) => {
  try {
    const empId = req.params.id;
    const emp = await Employee.findById(empId);
    console.log(empId)
    if (!emp) return res.status(404).json({ message: "Employee not found" });

    if (!emp.pendingUpdates || Object.keys(emp.pendingUpdates).length === 0) {
      return res.status(400).json({ message: "No updates to approve" });
    }

    if (emp.pendingUpdates.employeeId) {
      delete emp.pendingUpdates.employeeId;
    }
 
    emp.updateRequestStatus = "approved";  
    emp.updatedAt = new Date();
    await emp.save();

    return res.json({
      success: true,
      message: "Superadmin approved the request. Pending updates will be applied once Admin saves the form.",
      employee: emp,
    });

  } catch (err) {
    console.error(" Error in approveEmployeeUpdate:", err);
    res.status(500).json({ message: "Server error" });
  }
};

//rejected by superadmin
const rejectEmployeeUpdate = async (req, res) => {
  try {
    const empId = req.params.id;
    const { reason } = req.body;
    const emp = await Employee.findById(empId);

    if (!emp) return res.status(404).json({ message: "Employee not found" });
    emp.pendingUpdates = {};  // clear pending updates
    emp.isApproved = false;
    emp.approve = false
    emp.updateRequestStatus = "rejected";  
    emp.rejectionReason = reason || "No reason provided"; // optional default
    
    await emp.save();

    res.json({
      success: true,
      message: "Employee updates rejected with reason",
      data: emp
    });
  } catch (err) {
    console.error("Error in rejectEmployeeUpdate:", err);
    res.status(500).json({ message: "Server error" });
  }
};
 

//save button for admin 
const saveApprovedUpdates = async (req, res) => {
  try {
    const empId = req.params.id;
    const emp = await Employee.findById(empId);

    if (!emp) return res.status(404).json({ message: "Employee not found" });

    if (emp.updateRequestStatus !== "approved") {
      return res.status(400).json({ message: "Superadmin approval required before saving" });
    }

    let updates = { ...emp.pendingUpdates };

    if (updates.employeeId) delete updates.employeeId;

    if (updates.email) {
      const exists = await Employee.findOne({
        email: updates.email,
        _id: { $ne: emp._id },
      });
      if (exists) {
        return res.status(400).json({ message: "Email already in use by another employee" });
      }
      emp.email = updates.email;
    }

    Object.keys(updates).forEach((field) => {
      if (field !== "employeeId" && field !== "email") {
        emp[field] = updates[field];
      }
    });

    emp.editedByAdmin = true;
    emp.pendingUpdates = {}; 
    emp.updateRequestStatus = "saved"; 
    emp.updatedAt = new Date();

    await emp.save();

    return res.json({
      success: true,
      message: "Employee details saved by Admin after Superadmin approval",
      employee: emp,
    });
  } catch (err) {
    console.error(" Error in saveApprovedUpdates:", err);
    res.status(500).json({ message: "Server error" });
  }
};





const path = require("path");

const getEmployeeList = async (req, res) => {
  try {
    const baseURL = `${req.protocol}://${req.get("host")}`;


    const employees = await Employee.find({approve: true}, {
      firstName: 1,
      lastName: 1,
      position: 1,
      department: 1,
      employeeId: 1,
      dateOfJoining: 1,
      mobileNo: 1,
      email: 1,
      education: 1,
      address: 1,
      addressProof: 1,
      educationCertificate: 1,
      OtherDocuments: 1,
      createdAt: 1,   
      updatedAt: 1,
      _id: 1 

    }).sort({ createdAt: -1 });

    const formattedEmployees = employees.map(emp => {
      const getFullUrl = (filePath) => {
        if (!filePath) return null;
        const normalizedPath = filePath.replace(/\\/g, "/");
        return `${baseURL}/${normalizedPath}`;
      };

      return {
        _id: emp._id,
        name: `${emp.firstName} ${emp.lastName}`,
        position: emp.position,
        department: emp.department,
        employeeId: emp.employeeId,
        dateOfJoining: emp.dateOfJoining,
        mobileNo: emp.mobileNo,
        email: emp.email,
        education: emp.education,
        address: emp.address,
        addressProof: getFullUrl(emp.addressProof),
        educationCertificate: getFullUrl(emp.educationCertificate),
        OtherDocuments: emp.OtherDocuments?.map(doc => getFullUrl(doc)) || [],
        createdAt: emp.createdAt,   
        updatedAt: emp.updatedAt
      };
    });

    res.status(200).json({ success: true, data: formattedEmployees });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching employees",
      error: error.message
    });
  }
};





module.exports = { createEmpl, getAllEmployees,getEmployeeList, deleteEmployee,getEmployeeById,submitEmployeeUpdate,approveEmployeeUpdate,rejectEmployeeUpdate,saveApprovedUpdates };
