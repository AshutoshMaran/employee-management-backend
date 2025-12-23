

const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Project",
    required: true,
  },
  taskTitle: { type: String, required: true },
  description: { type: String },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "login",
    required: true,
  },
  employees: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "login",
      required: true,
    },
  ],
  status: {
    type: String,
    enum: ["Pending", "In Progress", "Completed"],
    default: "Pending",
  },
  referenceFile: { type: String },
  dueDate: { type: Date },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.models.Task || mongoose.model("Task", taskSchema);
