
const mongoose = require("mongoose");

const assignedEmployees = new mongoose.Schema({
  employeeDbId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee'},
  role: { type: String, default: 'developer' }, 
  status: { type: String, default: 'assigned' } 
});
const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    startDate: { type: Date, required: true },
    technologies: { type: JSON, required: true },
    // admin: [{ type: mongoose.Schema.Types.ObjectId, ref: "Login", required: true }],
    admin: [{ type: mongoose.Schema.Types.ObjectId, ref: "AdminProfile" }],

    status: {
      type: String,
      enum: ["opening", "in-progress", "closing"],
      default: "opening"
    },  
    assignedEmployees: { type: [assignedEmployees], default: [] }
  },
  { timestamps: true }
);
const Project = mongoose.model("Project", projectSchema);
module.exports = Project;
