
const jwt = require("jsonwebtoken");

const employeeAuthenticate = (req, res, next) => {
  // const authHeader = req.headers.authorization;
  // console.log("Auth Header:", authHeader);

  const token=req.cookies.employee_Token;

if(!token){
  return res.status(405).json({message: "token not found"});
}
 
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    console.log("Decoded user:", decoded);
    next();
  } catch (err) {
    console.error("JWT verification error:", err.message);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};


module.exports = {employeeAuthenticate};