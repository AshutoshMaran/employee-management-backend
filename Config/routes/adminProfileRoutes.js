// const express = require("express");
// const router = express.Router();
// const { addAdmin, getAllAdmins, getAdminProfile } = require("../controllers/adminProfileController");
// const { authenticate } = require("../middleware/authMiddleware");

// // Add new admin (by Super Admin)
// router.post("/add", authenticate, addAdmin);

// // Get all admins (for Super Admin table)
// router.get("/all", authenticate, getAllAdmins);

// // Get admin profile (for logged-in Admin)
// router.get("/profile", authenticate, getAdminProfile);

// module.exports = router;


const express = require("express");
const router = express.Router();
const upload = require("../middleware/uploadMiddleware"); 

const {
  authenticate,
  authorizeRoles,
} = require("../middleware/authMiddleware");
const {
  addAdmin,
  getAllAdmins,
  removeAdmin,
  getAdminProfile,
   getAllAdminsForDropdown,
   getSuperProfile
} = require("../controllers/adminProfileController");
const { adminAuthenticate } = require("../middleware/adminAuthenticate");

router.post("/add",authenticate,authorizeRoles("superadmin"),upload.fields([{ name: "educationCert", maxCount: 1 },{ name: "addressProof", maxCount: 1 },]),addAdmin);


router.get(
  "/all",
  authenticate,
  authorizeRoles("superadmin"),
  getAllAdmins
);

router.put("/remove/:id",authenticate,  authorizeRoles("superadmin"),removeAdmin)



router.get("/profile",adminAuthenticate, getAdminProfile);


router.get("/profileSuper",authenticate,getSuperProfile);


router.get(
  "/list",
  authenticate,
  authorizeRoles("superadmin"),
  getAllAdminsForDropdown
);
module.exports = router;
