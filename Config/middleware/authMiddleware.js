


const jwt = require("jsonwebtoken");

const authenticate = (req, res, next) => {
  // const authHeader = req.headers.authorization;
  // console.log("Auth Header:", authHeader);

  const token=req.cookies.super_admin;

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

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    console.log("User role:", req.user?.role);
    console.log("Allowed roles:", roles);

    if (!roles.includes(req.user?.role)) {
      return res.status(403).json({ message: "Access denied: Unauthorized role" });
    }

    next();
  };
};

module.exports = { authenticate, authorizeRoles };

