const router = require("express").Router();
const { authenticate, authorize } = require("../middlewares/auth.middleware");
const notificationController = require("../controllers/notification.controller");

// ========================================
// ADMIN ROUTES (Most specific routes first)
// ========================================

// Get all notifications (ADMIN + CASHIER)
router.get(
  "/all",
  authenticate,
  authorize(["ADMIN", "CASHIER"]),
  notificationController.getAllNotifications,
);

// ========================================
// USER ROUTES (authenticated users)
// ========================================

// Get my notifications
router.get(
  "/my-notifications",
  authenticate,
  notificationController.getMyNotifications,
);

// Get unread count
router.get(
  "/unread-count",
  authenticate,
  notificationController.getUnreadCount,
);

// Mark all notifications as read (before /:id routes)
router.patch("/read-all", authenticate, notificationController.markAllAsRead);

// Delete all my notifications (before /:id routes)
router.delete(
  "/all-mine",
  authenticate,
  notificationController.deleteAllNotifications,
);

// ========================================
// PARAMETERIZED ROUTES (Put these last)
// ========================================

// Get specific notification by ID
router.get("/:id", authenticate, notificationController.getNotificationById);

// Mark notification as read
router.patch("/:id/read", authenticate, notificationController.markAsRead);

// Delete notification
router.delete("/:id", authenticate, notificationController.deleteNotification);

module.exports = router;
