// controllers/adminRequestsController.js

const Employee = require("../models/employe"); 

// GET /api/admin/requests  -> list requests created by this admin
const getAdminRequests = async (req, res) => {
  try {
    const adminEmail = req.user.email;
    const requests = await Employee.find({ adminEmail })
      .select("employeeId firstName adminEmail updateRequestStatus lastName position department requestStatus rejectionReason createdAt")
      .sort({ createdAt: -1 });
    console.log(requests);
    
    const formatted = requests.map(r => ({
      _id: r._id,
      employeeId: r.employeeId,
      name: `${r.firstName || ""} ${r.lastName || ""}`.trim(),
      position: r.position,
      department: r.department,
      approve: r.approve,
      status: r.updateRequestStatus || (r.approve ? "approved" : "pending"),
      rejectionReason: r.rejectionReason || null,
      createdAt: r.createdAt
    }));
    
    res.status(200).json({ message: "Requests fetched", count: formatted.length, requests: formatted, status:"approved" });
  } catch (err) {
    console.error("getAdminRequests error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// GET /api/admin/requests/:id -> view single request details (reason etc)
const getAdminRequestById = async (req, res) => {
  try {
    const id = req.params.id;
    if (!id) return res.status(400).json({ message: "Request id required" });

    const reqDoc = await Employee.findById(id)
      .select("employeeId firstName lastName position department requestStatus rejectionReason addressProof educationCertificate OtherDocuments createdAt updatedAt adminEmail");

    if (!reqDoc) return res.status(404).json({ message: "Request not found" });

    res.status(200).json({ message: "Request fetched", request: reqDoc });
  } catch (err) {
    console.error("getAdminRequestById error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

module.exports = { getAdminRequests, getAdminRequestById };
