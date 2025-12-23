require('dotenv').config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");
const cookieParser=require("cookie-parser");
const path = require("path");
const employeeRoutes = require("./routes/employeeRoutes");
const employeeProfileRoutes = require("./routes/employeeProfileRoutes");
const userRoutes = require("./routes/userRoutes");
const leaveRoutes = require("./routes/leaveRoutes");
const superadminloginRoutes = require("./routes/superadminloginRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const app = express();

const employeProfileChangeRequestRoutes = require("./routes/employeProfileChangeRequestRoutes");
const projectRoutes = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");
const employeeProjectRoutes = require("./routes/employeeProjectRoutes");
const employeeTaskRoutes = require("./routes/employeeTaskRoutes");
const adminProfileRoutes = require("./routes/adminProfileRoutes");
const adminRequestRoutes = require("./routes/adminRequestRoutes");
const createEmpRoutes = require("./routes/createEmpRoutes");
const logoutRoutes = require("./routes/logoutRoutes");
const adminTasksRoutes=require("./routes/adminTasksRoutes");

app.set("trust proxy", 1);

const FRONTEND_URL=process.env.FRONTEND_URL;
const LOCAL_URL=process.env.LOCAL_URL;
const MONGODB_CONNECTION=process.env.MONGODB_CONNECTION;

app.use(cors({ 
  origin: [LOCAL_URL,FRONTEND_URL], 
  credentials: true 
}));
app.use(require('morgan')('dev'))
app.use(express.json()); 
app.use(express.urlencoded({ extended: true })); 
app.use(bodyParser.json());
app.use(cookieParser());

mongoose.connect(MONGODB_CONNECTION)
  .then(() => console.log("MongoDB Connected!"))
  .catch(err => console.error("MongoDB connection error:", err));
app.use("/", employeeRoutes);          
app.use("/auth",userRoutes);   
app.use("/leave",leaveRoutes);
app.use("/superadmin", superadminloginRoutes);   
app.use("/profile",employeeProfileRoutes);  
app.use("/profile-change-request", employeProfileChangeRequestRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/projects", projectRoutes);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/tasks", taskRoutes);
app.use("/api/employee/projects", employeeProjectRoutes);
app.use("/api/employee/tasks", employeeTaskRoutes);
app.use("/api/admin/tasks",adminTasksRoutes);
app.use("/api/admin", adminProfileRoutes);
app.use(express.json({ limit: "50mb" }));
app.use("/api/reject",createEmpRoutes);
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use("/api/admin", adminRequestRoutes);
app.use("/logout",logoutRoutes);

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));   
