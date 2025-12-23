
const mongoose = require("mongoose");

const adminProfileSchema = new mongoose.Schema({
  adminId: { type: String, required: true, unique: true },
  adminName: { type: String, required: true },
  adminEmail: { type: String, required: true, unique: true },
  mobileNo: { type: String, required: true },
  dateOfJoining: { type: Date, required: true },
  education: { type: String, required: true },
  educationCert: { type: String }, // path of uploaded file
  address: { type: String, required: true },
  addressProof: { type: String },  // path of uploaded file
  password: { type: String, required: true }, // auto-generated
  show:{type:Boolean,default:true},
});

module.exports = mongoose.model("AdminProfile", adminProfileSchema);
