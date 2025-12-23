// models/Project.js
const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "login",
    required: true,
  },
  employees: [
    {
      employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "login",
        required: true,
      },
      role: {
        type: String,
        enum: [ "developer",
      "tester",
      "manager",
      "lead",
      "intern",
      "designer",
      "product",
      "ops",
      "hr",
      "qa",
      "sales"],
        required: true,
      },
    },
  ],
  startDate: Date,

});

module.exports = mongoose.model("Project", projectSchema);
