

const jwt = require("jsonwebtoken");

const superadminAdminMiddleware= (req, res, next) => {
  const token=req.cookies.super_admin || req.cookies.admin_Token;
 

if(!token){
  return res.status(405).json({message: "token not found"});
}
 
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    console.log("Decoded user admin email:", decoded);
    next();
  } catch (err) {
    console.error("JWT verification error:", err.message);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};



module.exports = superadminAdminMiddleware;
