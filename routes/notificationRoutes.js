// const express = require("express");
// const router = express.Router();
// const { getAllNotifications, getNotificationById } = require("../controllers/notificationController");
// const { authenticate, authorizeRoles } = require("../middleware/authMiddleware");

// //  Superadmin can see all notifications
// router.get("/notification", authenticate, authorizeRoles("superadmin"), getAllNotifications);

// //  Superadmin clicks on a specific notification
// router.get("/:id", authenticate, authorizeRoles("superadmin"), getNotificationById);

// module.exports = router;



const express = require("express");
const { getNotifications, markNotificationAsRead, getNotificationsByAdmin, getNotificationsBySuperAdmin, getNotificationsByEmployee } = require("../controllers/notificationController");
// const notificationController = require('../controllers/notificationController');
const router = express.Router();
const {authenticate,authorizeRoles} = require("../middleware/authMiddleware")

const{ adminAuthenticate}  = require("../middleware/adminAuthenticate");

router.get("/", getNotifications);             // GET /api/notifications?role=admin
router.put("/:id/read", markNotificationAsRead); // PUT /api/notifications/:id/read
router.get('/getNotificationsByAdmin/',adminAuthenticate, getNotificationsByAdmin);
router.get('/getNotificationsBySuperAdmin', getNotificationsBySuperAdmin);
router.get('/getNotificationsByEmployee', authenticate, getNotificationsByEmployee);

module.exports = router;  