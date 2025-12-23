const mongoose = require("mongoose");

const employeProfileChangeRequestSchema = new mongoose.Schema(
  {
    employeeDbId: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" },
    employeeId: { type: String, required: true },
    firstName: { type: String },
    lastName: { type: String },
    mobileNo: { type: String },
    email: { type: String },
    status: {
      type: String,
      enum: [
        "requested",
        "admin_approved",
        "superadmin_approved",
        "admin_rejected",
        "superAdmin_rejected",
        "rejected",
        "applied",
      ],
      default: "requested",
    },
    adminApproved: { type: Boolean, default: false },
    superAdminApproved: { type: Boolean, default: false },
    requestedAt: { type: Date, default: Date.now },
    editProof: { type: String },
    // reason: { type: String, default: "" },
    employeeReason: { type: String, default: "" },
    adminReason: { type: String, default: "" },
    superAdminReason: { type: String, default: "" },
  },
  {
    timestamps: true,
  }
);

const EmployeeProfileChangeRequest = mongoose.model(
  "EmployeProfileChangeRequest",
  employeProfileChangeRequestSchema
);
module.exports = EmployeeProfileChangeRequest;
