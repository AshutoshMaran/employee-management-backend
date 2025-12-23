



const Notification = require("../models/notification");
const Employee = require('../models/employe');

// Create a new notification
const createNotification = async (obj) => {
  return await Notification.create(obj);
};

// Get notifications (by role or user)
const getNotifications = async (req, res) => {
  try {
    const { role, userId } = req.query;

    const query = {};
    if (role) query.userRole = role;
    if (userId) query.employeeId = userId; // For employee notifications

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 });

    res.json({
      message: "Notifications fetched successfully",
      count: notifications.length,
      notifications,
    });
  } catch (error) {
    console.error("getNotifications error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Mark notification as read
const markNotificationAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findByIdAndUpdate(
      id,
      { isRead: true },
      { new: true }
    );

    if (!notification) return res.status(404).json({ message: "Notification not found" });

    res.json({ message: "Notification marked as read", notification });
  } catch (error) {
    console.error("markNotificationAsRead error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get unread notifications for Admins
const getNotificationsByAdmin = async (req, res) => {
  try {
    const notifications = await Notification.find({
      userRole: "admin",
      isRead: false,
      adminId:req.user.id
    }).sort({ createdAt: -1 });

    return res.status(200).json({ notifications });
  } catch (error) {
    console.log("error", error);
    res.status(400).json({ message: error.message });
  }
};

const getNotificationsBySuperAdmin = async (req, res) => {
  try {
    const notifications = await Notification.find({
      userRole: "superadmin",
      isRead: false,
    }).sort({ createdAt: -1 });

    return res.status(200).json({ notifications });
  } catch (error) {
    console.log("error", error);
    res.status(400).json({ message: error.message });
  }
};

const getNotificationsByEmployee = async (req, res) => {
  try {
    const email = req.user.email;
    const notifications = await Notification.find({
      userRole: "employee",
      // employeeId: employeeId,
      isRead: false,
    }).sort({ createdAt: -1 });

    return res.status(200).json({ notifications });
  } catch (error) {
    console.log("error", error);
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  createNotification,
  getNotifications,
  markNotificationAsRead,
  getNotificationsByAdmin,
  getNotificationsBySuperAdmin,
  getNotificationsByEmployee
};
