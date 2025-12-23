const mongoose = require("mongoose");

const leaveFormSchema = new mongoose.Schema({
  employeeId: { type: String, required: true },
  firstName: { type: String, required: true },
  leaveType: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  duration: { type: Number, required: true },
  resumptionDate: { type: Date, required: true },
  reason: { type: String, required: true },
  handover: { type: String },  
  approve:{type : Boolean , default : false}
   
}, { timestamps: true });

module.exports = mongoose.model("LeaveForm", leaveFormSchema);
