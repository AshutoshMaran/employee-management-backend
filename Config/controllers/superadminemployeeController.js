const Employee = require('../models/employe.js');
const nodemailer = require('nodemailer');
const Login = require("../models/loginModel.js"); 
const bcrypt = require("bcrypt");
const EMAIL_USER=process.env.EMAIL_USER;
const EMAIL_PASS=process.env.EMAIL_PASS;

// SuperAdmin - Get All Employees (with approve status)

exports.getEmployeesForSuperAdmin = async (req, res) => {


    const { date } = req.query;
 
 if(!date)
    {
 try {
    const baseURL = `${req.protocol}://${req.get("host")}`;

    const employees = await Employee.find({}, {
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
      permanentAddress:1,
      localAddressProof:1,
      educationCertificate: 1,
      OtherDocuments: 1,
      createdAt: 1,   
      updatedAt: 1,
      updateRequestStatus: 1,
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
        permanentAddress:emp.permanentAddress,
        localAddressProof:getFullUrl(emp.localAddressProof),
        educationCertificate: getFullUrl(emp.educationCertificate),
        OtherDocuments: emp.OtherDocuments?.map(doc => getFullUrl(doc)) || [],
        createdAt: emp.createdAt,   
        updatedAt: emp.updatedAt,
        approve: false,
        updateRequestStatus: emp.updateRequestStatus
      };
    });

    res.status(200).json(
      { success: true,
        data: formattedEmployees });
        
  } catch (error) {
    console.log('error', error);
    res.status(500).json({
      success: false,
      message: "Error fetching employees",
      error: error.message
    });
  }
    }
    else{
     
        const filterDate=  date?new Date(date) : new Date();
        filterDate.setHours(0,0,0,0);
        const nextDay=new Date(filterDate);
         nextDay.setDate(nextDay.getDate() + 1); 
         
try{

   const baseURL = `${req.protocol}://${req.get("host")}`;

   
    const employees = await Employee.find({createdAt: { $gte: filterDate, $lt: nextDay }}, {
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
      updateRequestStatus: 1,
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
        updatedAt: emp.updatedAt,
        approve: false,
        updateRequestStatus: emp.updateRequestStatus
      };
    });

    res.status(200).json({ success: true, 
      data: formattedEmployees });

}
catch(error){
    console.log('error', error);
    res.status(500).json({
      success: false,
      message: "Error fetching employees",
      error: error.message
    });

}


    }
 
};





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

exports.toggleApprove = async (req, res) => {
  try {
    const empId = req.params.id;
    const employee = await Employee.findById(empId);

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    //  Approve employee
    employee.approve = true;
    employee.updateRequestStatus = "approved"
    //  Generate unique password
    const plainPassword = generatePassword(10);
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    // Save approve status in Employee table
    await employee.save();

      const existingLogin = await Login.findOne({ email: employee.email });
    if (!existingLogin) {
      
      await Login.create({
        emp_id: employee.employeeId,
        name: `${employee.firstName} ${employee.lastName}`,
        position: employee.position,
        department: employee.department,
        email: employee.email,
        password: hashedPassword,
        role: "employee",
        permissions: []
      });
    }

    
    // let loginEntry = await Login.findOne({ email: employee.email });
    // if (loginEntry) {
    //   loginEntry.password = hashedPassword;
    //   await loginEntry.save();
    // } else {
    //   loginEntry = new Login(loginData);
    //   await loginEntry.save();
    // }

    // const SMTP_USER = "aayushkumar11pandey@gmail.com";
    // const SMTP_PASSWORD = "aazuayknhbgfvkti";  // Use an App Password if 2FA is enabled

    if (employee.email) {
        const transporter = nodemailer.createTransport({
            service: "gmail",  // You can change this if using a different SMTP server
            auth: {
                user: EMAIL_USER,
                pass: EMAIL_PASS,  // Use App Password if using Gmail with 2FA
            },
        });

        const mailOptions = {
            from: `"Employee Management" <${EMAIL_USER}>`,
            to: employee.email,
            subject: "Employee Approved - Login Credentials",
            text: `Dear ${employee.firstName} ${employee.lastName},

    Your account has been approved successfully by Superadmin.  

    Login details:  
    Email: ${employee.email}  
    Password: ${plainPassword}  

    Regards,  
    Employee Management Team`,
        };

        try {
            await transporter.sendMail(mailOptions);
            console.log("Approved email with credentials sent to:", employee.email);
        } catch (error) {
            console.error("Error sending email:", error);
        }
    }


    res.status(200).json({ message: "Employee approved & login created successfully" });

  } catch (err) {
    console.error("Error in approveEmployee:", err);
    res.status(500).json({ message: "Server error" });
  }
};

    




