const Admin = require("../models/adminProfileModel");
const Login = require("../models/loginModel");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const SuperAdmin=require('../models/superAdminProfile');
const adminProfileModel = require("../models/adminProfileModel");

const addAdmin = async (req, res) => {
  try {
    const {
      adminId,
      adminName,
      adminEmail,
      mobileNo,
      dateOfJoining,
      education,
      address,
    } = req.body;

    console.log(req.files);

    const getRelativePath = (fullPath) => {
      if (!fullPath) return null;
      const normalized = fullPath.replace(/\\/g, "/"); 
      const idx = normalized.indexOf("uploads/");
      if (idx !== -1) return normalized.substring(idx);
      return normalized; 
    };

    const addressProof = getRelativePath(req.files["addressProof"]?.[0]?.path);
    const  educationCert = getRelativePath(
      req.files["educationCert"]?.[0]?.path
    );

    const existingAdmin = await Admin.findOne({ adminEmail });
    if (existingAdmin) {
      return res.status(400).json({ message: "Admin already exists" });
    }


    const generatedPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(generatedPassword, 10);

    const newAdmin = new Admin({
      adminId,
      adminName,
      adminEmail,
      mobileNo,
      dateOfJoining,
      education,
      address,
      addressProof: addressProof || null,
      educationCert: educationCert || null,
      password: hashedPassword,
    });
    await newAdmin.save();
    console.log('hello', adminEmail)

    const existingLogin = await Login.findOne({ email: adminEmail });
    if (!existingLogin) {
      console.log("exi ", existingLogin, adminEmail)
      await Login.create({
        emp_id: adminId,
        name: adminName,
        email: adminEmail,
        password: hashedPassword,
        role: "admin",
      });
    }


    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"Super Admin" <${process.env.EMAIL_USER}>`,
      to: adminEmail,
      subject: "Your Admin Account Credentials",
      text: `Hello ${adminName},

You have been added as an Admin.

Your login details are:
Email: ${adminEmail}
Password: ${generatedPassword}

Please change your password after first login.`,
    };

    await transporter.sendMail(mailOptions);

    res.status(201).json({
      message: "Admin added successfully, credentials sent via email",
      admin: newAdmin,
    });
  } catch (error) {
    console.error("Error adding admin:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


const removeAdmin = async (req,res) =>{

  const id=req.params.id;
  console.log("admin_id fetched successfully",id);
  try{
      const updateAdmin= await Admin.findByIdAndUpdate(id,{show:req.body.show},{new:true});
      
if(!updateAdmin)
{
  res.status(404).json({message:"Admin not found"});
}

res.status(200).json({message:"Admin removed successfully",admin:updateAdmin})

  }
  catch(error){
    res.status(500).json({message:"Error removing admin ",error});

  }
}


const getAllAdmins = async (req, res) => {
  try {
    const admins = await Admin.find().select(
      "adminId adminName mobileNo adminEmail dateOfJoining show"
    );

    res.status(200).json({
      message: "Admins fetched successfully",
      count: admins.length,
      admins,
    });
  } catch (error) {
    console.error("Error fetching admins:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const getAdminProfile = async (req, res) => {
  try {
    const adminEmail = req.user.email;
    const admin = await Admin.findOne({ adminEmail }).select("-password");
    console.log("hii admin" ,adminEmail);
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    res.status(200).json({
      message: "Admin profile fetched successfully",
      admin,
    });
  } catch (error) {
    console.error("Error fetching admin profile:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


const getSuperProfile = async (req, res) => {
  try {
  
    const superadmin = await SuperAdmin.find();
    console.log("hii admin" ,superadmin);
    if (!superadmin) return res.status(404).json({ message: "SuperAdmin not found" });

    res.status(200).json({
      message: "SuperAdmin profile fetched successfully",
      superadmin,
    });
  } catch (error) {
    console.error("Error fetching superAdmin profile:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};







const getAllAdminsForDropdown = async (req, res) => {
  try {
    const admins = await adminProfileModel.find({ show:true }).select("_id adminName adminId adminEmail");
    res.status(200).json({ success: true, admins });
  } catch (error) {
    console.error("Error fetching admins:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
module.exports = {
  addAdmin,
  getAllAdmins,
  getAdminProfile,
  getSuperProfile,
  getAllAdminsForDropdown,
  removeAdmin
};




