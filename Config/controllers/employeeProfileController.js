const Employee = require("../models/employe");
const Login = require("../models/loginModel");

exports.getProfile = async (req, res) => {
  try {
    const userEmail = req.user.email; 
    console.log("userEmail",req.user.email);
    console.log("sdkfds", req.user)
    const loginData = await Login.findOne({ email: userEmail });

    const employeeData = await Employee.findOne({ email: userEmail });

    if (!loginData || !employeeData) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const baseURL = `${req.protocol}://${req.get("host")}`;

    
   const getFullUrl = (filePath) => {
  if (!filePath) return null;  // agar null/undefined ho
  if (typeof filePath !== "string") {
    
    return null;
  }

  
  const fixedPath = filePath.replace(/\\/g, "/");
  return `${baseURL}/${fixedPath}`;
};

    res.json({
      success: true,
      employeeDetails: {
        _id: employeeData._id,
        employeeId: employeeData.employeeId,
        firstName: employeeData.firstName,
        lastName: employeeData.lastName,
        email: employeeData.email,
        mobileNo: employeeData.mobileNo,
        dateOfJoining: employeeData.dateOfJoining,
        department: employeeData.department,
        position: employeeData.position,
        education: employeeData.education,
        address: employeeData.address,

        
        addressProof: getFullUrl(employeeData.addressProof),
        educationCertificate: getFullUrl(employeeData.educationCertificate),
        OtherDocuments: employeeData.OtherDocuments?.map(doc => getFullUrl(doc)) || [],

        approve: employeeData.approve,
        createdAt: employeeData.createdAt,
        updatedAt: employeeData.updatedAt,
      },
    });
  } catch (err) {
    console.error(" Error fetching profile:", err);
    res.status(500).json({ message: "Server error" });
  }
};



exports.requestProfileUpdate = async (req, res) => {
  try {
    const data=req.body;

    // console.log("dsf,svsdfsmfd,;f,ewc.",data.requestedUpdates.firstName);
   const {emp_id,firstName,lastName,mobileNo,email}=data;
  console.log("dfmsdsdmffmlsdf",firstName,lastName,mobileNo,email);
    if (
      !firstName||
      !lastName ||
      !mobileNo ||
      !email
    ) {
      return res
        .status(400)
        .json({ message: "All mandatory fields are required." });
    }
 //
 
 
    const existingRequest = await  Login.findOne({
      emp_id,
      status: { $in: ["requested", "admin_approved"] },
    });
    if (existingRequest) {
      return res
        .status(400)
        .json({ message: "A pending update request already exists." });
    }

    // const changeRequest = await Login.create({
    //   emp_id,
    //   requestedUpdates: { firstName, lastName, mobileNo, email },
    // });

    res
      .status(200)
      .json({ message: "Profile update request submitted."
        
       });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error." });
  }
};

