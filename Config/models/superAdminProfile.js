const mongoose = require("mongoose");
const SuperAdminProfileSchema = new mongoose.Schema({
  superadminId: { type: String, required: true, unique: true },
  superadminEmail: { type: String, required: true, unique: true },
});

module.exports = mongoose.model("user",SuperAdminProfileSchema);
