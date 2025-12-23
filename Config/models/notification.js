// const mongoose = require('mongoose');

// const notificationSchema = new mongoose.Schema({
//   userId: { type: mongoose.Schema.Types.ObjectId, ref: "Login", required: true }, 
//   employeeId: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true },
//   adminId: { type: mongoose.Schema.Types.ObjectId, ref: "Login", required: true }, 
//   employeeName: { type: String, required: true },
//   employeeEmail: { type: String, required: true },
//   pendingUpdates: { type: Object, required: true }, 
//   message: { type: String, required: false },
//   type: { type: String, enum: ["update_request", "final_approval"], required: true },
//   isRead: { type: Boolean, default: false },
//   createdAt: { type: Date, default: Date.now }
// });

// module.exports = mongoose.model("Notification", notificationSchema);


const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  userRole: { type: String, enum: ["admin", "superadmin", "employee"], required: true },
  notificationType: { type: String },
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" }, 
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: "Login"  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  routeTo: { type: String },
  isRead: { type: Boolean, default: false },
}, {
  timestamps: true
});

const Notification = mongoose.model("Notification", notificationSchema);
module.exports = Notification;
