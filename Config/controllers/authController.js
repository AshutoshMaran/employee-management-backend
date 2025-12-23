const Login = require("../models/loginModel");
 const Admin = require("../models/adminProfileModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

//  Login controller

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await Login.findOne({ email: email.toLowerCase() });

    if (!user) {
      console.log("usr not found!");
      return res.status(401).json({ message: "User not found" });
    }
    let admin = null
    if(user.role==="admin")
    {
    admin=await Admin.findOne({adminEmail:user.email});
      if (!admin) {
      console.log("admin not found!");
      return res.status(401).json({ message: "admin not found" });
    }
     
    if(!admin.show){

      return res.status(403).json({message:"Invalid Credentials!!"})

    }

    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log("match password not");
      return res.status(401).json({ message: "Incorrect password" });
    }

    // Generate token only after successful login
    const token = jwt.sign(
      {
        id: admin ? admin._id : user._id,
        role: user.role,
        employeeId: user.emp_id,
        firstName: user.firstName,
        email: user.email,
        adminEmail: user.email,
      },
      process.env.JWT_SECRET || "fallback_secret",
      { expiresIn: "12h" }
    );

    if (!token) {
      console.log("token not generated");
    }

    if (user.role == "admin") {
      res.cookie("admin_Token", token, {
        httpOnly: true,
        secure:true,
        sameSite: "none",
        maxAge: 60 * 60 * 10 * 1000,
      });

      res.cookie("role", user.role, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        maxAge: 60 * 60 * 10 * 1000,
      });

      res.cookie("id", admin ? admin._id : user._id, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        maxAge: 60 * 60 * 10 * 1000,
      });

      res.status(200).json({
        message: "Login successful",
        user: {
          id: admin._id,
          adminEmail: user.email,
          role: user.role,
        },
      });
    }
    
    else if (user.role == "employee") {
      res.cookie("employee_Token", token, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        maxAge: 60 * 60 * 10 * 1000,
      });

      res.cookie("role", user.role, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        maxAge: 60 * 60 * 10 * 1000,
      });

      res.cookie("employee_id", user._id, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        maxAge: 60 * 60 * 10 * 1000,
      });

      res.status(200).json({
        message: "Login successful",
        user: {
          id: user._id,
          adminEmail: user.email,
          role: user.role,
        },
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

module.exports = loginUser;

