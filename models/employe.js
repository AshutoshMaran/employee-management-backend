const mongoose = require('mongoose');
// const { ObjectId } = mongoose.Types;

const employeeSchema = new mongoose.Schema(
  {
    employeeId: { type: String, unique: true, required: true }, 
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    dateOfJoining: { type: String, required: true },
    mobileNo: { type: String, required: true },
    email: { type: String, required: true, unique: true }, 
    education: String,
    address: String,
    department: String,
    position: String,
    addressProof: String,
    educationCertificate: String,
    OtherDocuments: [String],
   permanentAddress:String,
   localAddressProof:String,
   
    approve: { type: Boolean, default: false },
    reject: { type: Boolean, default: 0 },
    edit: { type: Boolean , default: 0 },
    adminEmail: { type: String, required: true },
    pendingUpdates: {type : Object ,default: {}},
    isApproved:{type:Boolean, default: false},
    updateRequestStatus:{type :String , enum: ["none", "requested", "approved", "rejected","first_approved","saved"], default: "none" },
    editedByAdmin: { type: Boolean, default: false },
    rejectionReason: { type: String, default: "" },
    role: { type: String, enum: ["employee", "admin", "superadmin"], required: true },
  
  },
  { timestamps: true } 



);


const Employee= mongoose.model("Employee", employeeSchema);

module.exports = Employee;

