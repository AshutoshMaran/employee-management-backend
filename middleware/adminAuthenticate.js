

const Admin=require("../models/adminProfileModel");

const jwt = require("jsonwebtoken");

const adminAuthenticate = async(req, res, next) => {

  const token=req.cookies.admin_Token;
  
if(!token){
  return res.status(405).json({message: "token not found"});
}
 
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    console.log("Decoded user:", decoded);

    user= await Admin.findOne({adminEmail:req.user.email});
    if(!user){
           return  res.status(401).json({message:"invalid admin"});
    }

    if(!user.show){
      res.clearCookie("admin_Token",{httpOnly:true,secure: true,sameSite:"none"});
      return res.status(401).json({message:"your services are temporarily diactivated!!"});

    }

    next();
  } catch (err) {
    console.error("JWT verification error:", err.message);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};



module.exports = {adminAuthenticate};