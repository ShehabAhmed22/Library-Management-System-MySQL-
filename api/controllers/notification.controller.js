const prisma = require("../config/db");

const notificationController = {
  /**
   * Get all notifications for the authenticated user
   */
  getMyNotifications: async (req, res) => {
    try {
      // ✅ Add validation
      if (!req.user || !req.user.id) {
        return res.status(401).json({
          error: "Unauthorized - No user found in request",
        });
      }

      const userId = req.user.id;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const skip = (page - 1) * limit;
      const isRead = req.query.isRead;

      const where = { userId };

      if (isRead !== undefined) {
        where.isRead = isRead === "true";
      }

      const [notifications, total, unreadCount] = await Promise.all([
        prisma.notification.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: "desc" },
          include: {
            order: {
              select: {
                id: true,
                status: true,
                totalPrice: true,
              },
            },
          },
        }),
        prisma.notification.count({ where }),
        prisma.notification.count({
          where: {
            userId,
            isRead: false,
          },
        }),
      ]);

      res.status(200).json({
        data: notifications,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
        unreadCount,
      });
    } catch (error) {
      console.error("Error in getMyNotifications:", error);
      res.status(500).json({
        error: error.message,
        details:
          process.env.NODE_ENV === "development" ? error.stack : undefined,
      });
    }
  },

  /**
   * Get all notifications (ADMIN + CASHIER)
   */
  getAllNotifications: async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const skip = (page - 1) * limit;
      const type = req.query.type;
      const isRead = req.query.isRead;

      const where = {};

      if (type) {
        where.type = type;
      }

      if (isRead !== undefined) {
        where.isRead = isRead === "true";
      }

      const [notifications, total] = await Promise.all([
        prisma.notification.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: "desc" },
          include: {
            user: {
              select: {
                id: true,
                username: true,
                email: true,
                role: true,
              },
            },
            order: {
              select: {
                id: true,
                status: true,
                totalPrice: true,
              },
            },
          },
        }),
        prisma.notification.count({ where }),
      ]);

      res.status(200).json({
        data: notifications,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      console.error("Error in getAllNotifications:", error);
      res.status(500).json({ error: error.message });
    }
  },

  /**
   * Get a specific notification by ID
   */
  getNotificationById: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      const notification = await prisma.notification.findUnique({
        where: { id },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
          order: {
            select: {
              id: true,
              status: true,
              totalPrice: true,
              createdAt: true,
            },
          },
        },
      });

      if (!notification) {
        return res.status(404).json({ error: "Notification not found" });
      }

      // Check if user owns this notification (unless admin)
      if (userRole !== "ADMIN" && notification.userId !== userId) {
        return res.status(403).json({
          error: "Access denied. You can only view your own notifications",
        });
      }

      res.status(200).json(notification);
    } catch (error) {
      console.error("Error in getNotificationById:", error);
      res.status(500).json({ error: error.message });
    }
  },

  /**
   * Mark a notification as read
   */
  markAsRead: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      // Find notification first
      const notification = await prisma.notification.findUnique({
        where: { id },
      });

      if (!notification) {
        return res.status(404).json({ error: "Notification not found" });
      }

      // Check if user owns this notification (unless admin)
      if (userRole !== "ADMIN" && notification.userId !== userId) {
        return res.status(403).json({
          error:
            "Access denied. You can only mark your own notifications as read",
        });
      }

      const updatedNotification = await prisma.notification.update({
        where: { id },
        data: { isRead: true },
      });

      res.status(200).json({
        message: "Notification marked as read",
        data: updatedNotification,
      });
    } catch (error) {
      console.error("Error in markAsRead:", error);
      res.status(500).json({ error: error.message });
    }
  },

  /**
   * Mark all notifications as read for authenticated user
   */
  markAllAsRead: async (req, res) => {
    try {
      const userId = req.user.id;

      const result = await prisma.notification.updateMany({
        where: {
          userId,
          isRead: false,
        },
        data: {
          isRead: true,
        },
      });

      res.status(200).json({
        message: "All notifications marked as read",
        count: result.count,
      });
    } catch (error) {
      console.error("Error in markAllAsRead:", error);
      res.status(500).json({ error: error.message });
    }
  },

  /**
   * Delete a notification
   */
  deleteNotification: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      // Find notification first
      const notification = await prisma.notification.findUnique({
        where: { id },
      });

      if (!notification) {
        return res.status(404).json({ error: "Notification not found" });
      }

      // Check if user owns this notification (unless admin)
      if (userRole !== "ADMIN" && notification.userId !== userId) {
        return res.status(403).json({
          error: "Access denied. You can only delete your own notifications",
        });
      }

      await prisma.notification.delete({
        where: { id },
      });

      res.status(200).json({
        message: "Notification deleted successfully",
      });
    } catch (error) {
      console.error("Error in deleteNotification:", error);
      res.status(500).json({ error: error.message });
    }
  },

  /**
   * Delete all notifications for authenticated user
   */
  deleteAllNotifications: async (req, res) => {
    try {
      const userId = req.user.id;

      const result = await prisma.notification.deleteMany({
        where: { userId },
      });

      res.status(200).json({
        message: "All notifications deleted successfully",
        count: result.count,
      });
    } catch (error) {
      console.error("Error in deleteAllNotifications:", error);
      res.status(500).json({ error: error.message });
    }
  },

  /**
   * Get unread count for authenticated user
   */
  getUnreadCount: async (req, res) => {
    try {
      const userId = req.user.id;

      const count = await prisma.notification.count({
        where: {
          userId,
          isRead: false,
        },
      });

      res.status(200).json({ unreadCount: count });
    } catch (error) {
      console.error("Error in getUnreadCount:", error);
      res.status(500).json({ error: error.message });
    }
  },
};

module.exports = notificationController;
