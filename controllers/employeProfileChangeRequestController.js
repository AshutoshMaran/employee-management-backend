
const Employee = require('../models/employe');
const Login = require('../models/loginModel');
const EmployeeProfileChangeRequest = require('../models/employeProfileChangeRequest');
const { createNotification } = require('./notificationController');
const User = require('../models/superadminloginModel');

// Employee submits request
const requestAddByEmployeeId = async (req, res) => {
  try {
    const id = req.body._id;
    const requestFieldToApprove = ['firstName', 'lastName', 'mobileNo', 'email'];
    let body = req.body;
    let toBeApproved = {};
    let directApproved = {};

    const alreadyEmployee = await Employee.findById(id);
    for (let key of Object.keys(body)) {
      if (requestFieldToApprove.includes(key) && alreadyEmployee[key] != body[key]) {
        toBeApproved[key] = body[key];
      } else if (!requestFieldToApprove.includes(key)) {
        directApproved[key] = body[key];
      }
    }

    const employee = await Employee.findByIdAndUpdate(id, directApproved, { new: true });

    const checkAlreadyRequest = await EmployeeProfileChangeRequest.findOne({
      employeeDbId: id,
      status: { $in: ["requested", "admin_approved"] }
    });

    if (checkAlreadyRequest) {
      return res.status(409).json({ message: 'request already present!' });
    }

    
      const file = req.file ? `uploads/tasks/${req.file.filename}` : null;
    const newRequest = await EmployeeProfileChangeRequest.create({
      employeeDbId: id,
      employeeId: body.employeeId,
      // reason: body.reason,
      employeeReason: req.body.reason,
      editProof : file,
      ...toBeApproved,
    });

    //  Notify admins
    const adminLogins = await Login.find({
      role: 'admin'
    });
    console.log('my admins', adminLogins);
    for(let admin of adminLogins){
      await createNotification({
        userRole: "admin",
        notificationType: 'Employee Profile Change Request',
        adminId: admin._id,
        title: "New Profile Change Request",
        message: `Employee ${body.firstName} submitted a profile change request.`,
        routeTo: `/requests/${newRequest._id}`,
      });
    }
  
    return res.status(200).json({ message: 'request submitted!' });
  } catch (error) {
    console.log('error', error);
    res.status(400).json({ message: error.message });
  }
};

// Get request by ID
const getRequestById = async (req, res) => {
  try {
    const request = await EmployeeProfileChangeRequest.findById(req.params.id);
    res.status(200).json({ message: 'request', request });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Admin Approve/Reject
const adminActionOnRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { action,reason} = req.body;

    const request = await EmployeeProfileChangeRequest.findById(requestId);
    if (!request) return res.status(404).json({ message: "Request not found." });

    if (action === "approved") {
      request.adminApproved = true;
      request.status = "admin_approved";

      const superAdmin = await User.findOne();
      if(!superAdmin)return res.status(404).json({message: 'super admin not found!'});
    
      await createNotification({
        userRole: "superadmin",
        notificationType: 'Profile Change Request Approval',
        title: "Profile Change Request Awaiting Approval",
        message: `Admin approved a profile change request. SuperAdmin action required.`,
        routeTo: `/superview-request/${request._id}`,
      });
      
    } else if (action === "rejected") {
      request.adminApproved = false;
      request.status = "admin_rejected";
      //  request.reason = reason;
        request.adminReason = reason;
    } else {
      return res.status(400).json({ message: "Invalid action. Use approve or reject." });
    }

    await request.save();
    return res.json({ message: `Request ${action}d by admin.`, request });
  } catch (error) {
    res.status(500).json({ message: "Server error." });
  }
};

// SuperAdmin Approve/Reject

const superAdminActionOnRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { action,reason} = req.body;

    console.log("🔹 Superadmin Action:", action, "on Request:", requestId);

    const request = await EmployeeProfileChangeRequest.findById(requestId);
    if (!request) return res.status(404).json({ message: "Request not found." });

    if (!request.adminApproved)
      return res.status(400).json({ message: "Request must be approved by admin first." });

 
    if (action === "approve") {
  request.superAdminApproved = true;
  request.status = "superadmin_approved";

  const employee = await Employee.findById(request.employeeDbId);
  if (!employee) return res.status(404).json({ message: "Employee not found." });

  // Preserve existing required fields
  employee.role = employee.role || "employee";  

  // Apply updated fields
  if (request.firstName) employee.firstName = request.firstName;
  if (request.lastName) employee.lastName = request.lastName;
  if (request.mobileNo) employee.mobileNo = request.mobileNo;
  if (request.email) employee.email = request.email;
  
  await employee.save();

  request.status = "superadmin_approved";
  request.updatedAt = Date.now();
  await request.save();

  await createNotification({
    userRole: "employee",
    employeeId: request.employeeDbId,
    title: "Profile Update Successful",
    message: `Your profile update request has been approved and applied.`,
    relatedRequest: request._id,
  });

  return res.json({ message: "Request approved & profile updated by superadmin.", employee });
}
    if (action === "reject") {
      request.superAdminApproved = false;
      request.status = "superAdmin_rejected";
      // request.reason= reason; 
        request.superAdminReason = reason; 

      await request.save();

      try {
        await createNotification({
          userRole: "employee",
          employeeId: request.employeeDbId,
          title: "Profile Update Rejected",
          message: "Your profile update request has been rejected by Super Admin.",
          relatedRequest: request._id,
          isRead: false,
        });
      } catch (notifyError) {
        console.error("Notification creation failed:", notifyError.message);
      }

      return res.json({ message: " Request rejected by superadmin.", request });
    }

    return res.status(400).json({ message: "Invalid action. Use approve or reject." });
  } catch (error) {
    console.error("Superadmin Action Error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
const getAllChangeRequests = async (req, res) => {
  try {
    let statuses = req.query.status ? req.query.status.split(',') : [];

    const requests = await EmployeeProfileChangeRequest.find({
      ...(statuses.length > 0 && { status: { $in: statuses } })
    })
      .populate('employeeDbId')
      .sort({ createdAt: -1 });

    res.json({
      message: "Change requests fetched successfully",
      count: requests.length,
      requests,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error." });
  }
}




const getEmployeeRequests = async (req, res) => {
  try {
 
    // const employeeId = req.user?.id; 
    const employeeId =  req.cookies.employee_id;
  //  console.log("hii",employeeId)
    if (!employeeId) {
      return res.status(400).json({ message: "Employee ID missing " });
    }

    const login = await Login.findById(employeeId);
    console.log('login', login)
    const employee = await Employee.findOne({email: login.email});
    const requests = await EmployeeProfileChangeRequest.find({
      employeeDbId: employee._id,
    })
      .sort({ createdAt: -1 })
      .populate('employeeDbId');

    res.json({
      message: "Employee requests fetched successfully.",
      count: requests.length,
      requests,
    });
  } catch (error) {
    console.error("getEmployeeRequests error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  requestAddByEmployeeId,
  getRequestById,
  adminActionOnRequest,
  superAdminActionOnRequest,  
  getAllChangeRequests,
  getEmployeeRequests,
};



