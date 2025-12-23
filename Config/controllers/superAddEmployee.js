



const Employee = require("../models/employe.js");
const nodemailer = require('nodemailer');
const Login = require("../models/loginModel.js"); 
const bcrypt = require("bcrypt");
const EMAIL_USER =process.env.EMAIL_USER;
const EMAIL_PASS =process.env.EMAIL_PASS;


//auto generated unique passwrod 
const crypto = require("crypto");

function generatePassword(length = 10) {
  return crypto.randomBytes(length)
    .toString("base64")
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, length);
}

// SuperAdmin - Toggle Approve Status

function generatePassword(length = 10) {
  return crypto.randomBytes(length)
    .toString("base64")
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, length);
}



exports.superAddEmployee=async(req,res)=>{
 try {
    console.log(req.body);
    console.log(req.files);

    const {
      employeeId,
      firstName,
      lastName,
      dateOfJoining,
      mobileNo,
      email,
      education,
      address,
      department,
      position,
      permanentAddress,
    } = req.body;

    const role = "employee";

    const getRelativePath = (fullPath) => {
      if (!fullPath) return null;
      const normalized = fullPath.replace(/\\/g, "/"); 
      const idx = normalized.indexOf("uploads/");
      if (idx !== -1) return normalized.substring(idx);
      return normalized; 
    };

    const addressProof = getRelativePath(req.files["addressProof"]?.[0]?.path);
    const educationCertificate = getRelativePath(
      req.files["educationCertificate"]?.[0]?.path
    );

    const localAddressProof=getRelativePath(req.files["localAddressProof"]?.[0]?.path);
    const otherDocs = req.files["OtherDocuments"]
      ? req.files["OtherDocuments"].map((file) => getRelativePath(file.path))
      : [];


    const existingEmployee = await Employee.findOne({
      $or: [{ employeeId }, { email }],
    });
    if (existingEmployee) {
      return res
        .status(400).json({ message: "Duplicate record: Employee ID or Email already exists" });
    }

    const newEmployee = new Employee({
      employeeId,
      firstName,
      lastName,
      dateOfJoining,
      role,
      mobileNo,
      email,
      education,
      address,
      department,
      position,
      addressProof,
      educationCertificate,
      OtherDocuments: otherDocs,
        permanentAddress,
      localAddressProof,
      approve: true,
      reject: 0,
      edit: 0,
      adminEmail: req.user.superAdminMail,
      updateRequestStatus:"approved",
    });


    //  Generate unique password
       const plainPassword = generatePassword(10);
       const hashedPassword = await bcrypt.hash(plainPassword, 10);
   
       // Save approve status in Employee table

    await newEmployee.save();




   const existingLogin = await Login.findOne({ email: newEmployee.email });
    if (!existingLogin) {
      
      await Login.create({
        emp_id: newEmployee.employeeId,
        name: `${newEmployee.firstName} ${newEmployee.lastName}`,
        position: newEmployee.position,
        department: newEmployee.department,
        email: newEmployee.email,
        password: hashedPassword,
        role: "employee",
        permissions: []
      });
    }



     
    let loginEntry = await Login.findOne({ email: newEmployee.email });
    if (loginEntry) {
      loginEntry.password = hashedPassword;
      await loginEntry.save();
    } else {
      loginEntry = new Login(loginData);
      await loginEntry.save();
    }


        if (newEmployee.email) {
            const transporter = nodemailer.createTransport({
                service: "gmail",  
                auth: {
                    user: EMAIL_USER,
                    pass: EMAIL_PASS, 
                },
            });
    
            const mailOptions = {
                from: `"Employee Management" <${EMAIL_USER}>`,
                to: newEmployee.email,
                subject: "Employee Approved - Login Credentials",
                text: `Dear ${newEmployee.firstName} ${newEmployee.lastName},
    
        Your account has been approved successfully by Superadmin.  
    
        Login details:  
        Email: ${newEmployee.email}  
        Password: ${plainPassword}  
    
        Regards,  
        Employee Management Team`,
            };
    
            try {
                await transporter.sendMail(mailOptions);
                console.log("Approved email with credentials sent to:", newEmployee.email);
            } catch (error) {
                console.error("Error sending email:", error);
            }
        }
    


    res.status(201).json({message:"Employee added successfully"});
  } catch (err) {
    console.error("Error saving employee:", err);
    res.status(500).json({message:"Database Error"});
  }
};





exports.getEmployees = async (req, res) => {
  try {
    const employees = await Employee.find({ $or: [
    { updateRequestStatus: "approved" },
    { approve: true }
  ]}).sort({ createdAt: -1 });


    const sortedEmployees = employees.sort((a, b) => b.dAt - a.dAt);

    const formattedEmployees = sortedEmployees.map(emp => ({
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
      addressProof: emp.addressProof,
      educationCertificate: emp.educationCertificate,
      OtherDocuments: emp.OtherDocuments,
      dAt: emp.dAt,
      updatedAt: emp.updatedAt,
      approve: emp.approve,
      
    }));

    res.json({ success: true, data: formattedEmployees });
  } catch (err) {
    console.error("Error fetching employees:", err);
    res.status(500).send("Error fetching employees");
  }
};