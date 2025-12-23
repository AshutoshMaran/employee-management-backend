const Employee = require("../models/employe.js");

exports.addEmployee = async (req, res) => {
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
      approve: false,
      reject: 0,
      edit: 0,
      adminEmail: req.user.adminEmail,
    });

    await newEmployee.save();

    res.status(201).send("Employee added successfully");
  } catch (err) {
    console.error("Error saving employee:", err);
    res.status(500).send("Database Error");
  }
};




exports.getEmployees = async (req, res) => {
      const { date } = req.query;
     
     
      const total= await Employee.countDocuments();
     
console.log(date);



if(!date)
{
    try {
    const employees = await Employee.find({ $or: [
    { updateRequestStatus: "approved" },
    { approve: true }
  ]}).sort({ createdAt: -1 });


    const sortedEmployees = employees.sort((a, b) => b.dAt - a.dAt);

    const formattedEmployees = sortedEmployees.map(emp => ({
      _id: emp._id,
      name:`${emp.firstName} ${emp.lastName}`,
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
      approve: emp.approve
    }));

    res.json({ success: true,
      total:total,
      data: formattedEmployees });
  } catch (err) {
    console.error("Error fetching employees:", err);
    res.status(500).send("Error fetching employees");
  }
}
else{

  const filterDate= date?new Date(date):new Date();
  filterDate.setHours(0,0,0,0);
  const nextDay=new Date(filterDate);
  nextDay.setDate(nextDay.getDate()+1);

  try{
    const employees = await Employee.find({ $or: [
    { updateRequestStatus: "approved" },
    { approve: true }
  ],
  createdAt:{$gte:filterDate,$lt:nextDay}
}).sort({ createdAt: -1 });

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
      approve: emp.approve
    }));

     res.json({ success: true,
      total:total,
      data: formattedEmployees });
    }
    catch (err) {
    console.error("Error fetching employees:", err);
    res.status(500).send("Error fetching employees");
  }
}
};





exports.getEmployeesAdmin= async (req, res) => {
   const { date } = req.query;
 
console.log(date);

if(!date)
{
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
      approve: emp.approve
    }));

    res.json({ success: true,
      data: formattedEmployees });
  } catch (err) {
    console.error("Error fetching employees:", err);
    res.status(500).send("Error fetching employees");
  }
}
else{

  const filterDate= date?new Date(date):new Date();
  filterDate.setHours(0,0,0,0);
  const nextDay=new Date(filterDate);
  nextDay.setDate(nextDay.getDate()+1);

  try{
    const employees = await Employee.find({ $or: [
    { updateRequestStatus: "approved" },
    { approve: true }
  ],
  createdAt:{$gte:filterDate,$lt:nextDay}
}).sort({ createdAt: -1 });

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
      approve: emp.approve
    }));

     res.json({ success: true, data: formattedEmployees });
    }
    catch (err) {
    console.error("Error fetching employees:", err);
    res.status(500).send("Error fetching employees");
  }
}
};
