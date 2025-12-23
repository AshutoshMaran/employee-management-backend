const mongoose = require('mongoose');

const loginSchema = new mongoose.Schema({
  emp_id: {
    type: String,
    unique: true,
    // required: function () {
    //   return this.role === 'employee' || this.role === 'manager';
    // }, 
    sparse: true,
  },
  name: {
    type: String
    // required: function () {
    //   return this.role === 'employee' || this.role === 'manager';
   // } 
  },
  position: {
    type: String,
    // required: function () {
    //   return this.role === 'employee' || this.role === 'manager';
  //  }
  },
  department: {
    type: String,
    // required: function () {
    //   return this.role === 'employee' || this.role === 'manager';
    // }
  },
  email: {
    type: String,
    // required: true,
    unique: true,
    trim: true
  },
  password: {
    type: String,
    // required: true
  },
  role: {
    type: String,
    enum: ['superadmin', 'admin', 'employee', 'manager'],
    default: 'employee'
  },
  permissions: {
    type: [String],
    default: []
  }
});

const Login = mongoose.model("Login", loginSchema);

module.exports = Login;