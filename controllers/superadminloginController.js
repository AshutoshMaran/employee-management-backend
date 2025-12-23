const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/superadminloginModel");
const { none } = require("../middleware/uploadMiddleware");
const Employee = require('../models/employe.js');


// SuperAdmin login
exports.superAdminLogin = async (req, res) => {
  try {
    console.log("empl is working ..................");
    const { email, password } = req.body;

    const superAdmin = await User.findOne({ email, role: "superadmin" });
    if (!superAdmin) {
      return res.status(404).json({ message: "SuperAdmin not found" });
    }

    const isMatch = await bcrypt.compare(password, superAdmin.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: superAdmin._id, role: superAdmin.role ,superAdminMail:superAdmin.email},
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
    
      res.cookie("super_admin",token,{
        httpOnly:true,
        secure: true,
        sameSite:"none",
        maxAge:60*60*10*1000,
      });
     
    res.status(200).json({ message: "Login successful"});
  } catch (error) {
    res.status(500).json({ message: "Error logging in", error: error.message });
  }
};


exports.superAdminDashboard = async (req, res) => {
  res.json({ message: "Welcome SuperAdmin, this is your dashboard!" });
};





exports.rejectReason=async (req,res)=>{

  try
{  const empId = req.params.id;

    const emp = await Employee.findById(empId);
  
      if (!emp) return res.status(404).json({ message: "Employee not found" });


       res.json({
      success: true,
      message: "Employee updates rejected with reason",
      rejectReason: emp.rejectionReason,
    });
}
catch(error)
{
    console.error("Error in rejectReason:", error);
    res.status(500).json({ message: "Server error" });
}
}