const prisma = require("../config/db");

const orderNotificationService = {
  /**
   * Send notification to all ADMIN and CASHIER users
   */
  notifyAdminsAndCashiers: async ({ title, message, type, orderId = null }) => {
    try {
      // Get all ADMIN and CASHIER users
      const adminUsers = await prisma.user.findMany({
        where: {
          role: {
            in: ["ADMIN", "CASHIER"],
          },
        },
        select: {
          id: true,
        },
      });

      if (adminUsers.length === 0) {
        return { count: 0 };
      }

      // Create notifications for all admins and cashiers
      const notificationsData = adminUsers.map((user) => ({
        userId: user.id,
        title,
        message,
        type,
        orderId,
      }));

      const result = await prisma.notification.createMany({
        data: notificationsData,
      });

      return result;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Send notification to a specific user
   */
  notifyUser: async ({ userId, title, message, type, orderId = null }) => {
    try {
      const notification = await prisma.notification.create({
        data: {
          userId,
          title,
          message,
          type,
          orderId,
        },
      });

      return notification;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Notify when a new order is created by a user
   * Sends notification to all ADMIN and CASHIER users
   */
  onOrderCreated: async (order, userName) => {
    try {
      const orderIdShort = order.id.slice(0, 8);

      await orderNotificationService.notifyAdminsAndCashiers({
        title: "🛒 New Order Created",
        message: `${userName} created a new order #${orderIdShort} with total amount ${order.totalPrice}EGP`,
        type: "ORDER_CREATED",
        orderId: order.id,
      });
    } catch (error) {
      // Don't throw - notification failure shouldn't break order creation
    }
  },

  /**
   * Notify when order is confirmed by ADMIN or CASHIER
   * Sends notification to the user who created the order
   */
  onOrderConfirmed: async (order, confirmedByUsername) => {
    try {
      const orderIdShort = order.id.slice(0, 8);

      await orderNotificationService.notifyUser({
        userId: order.userId,
        title: "✅ Order Confirmed",
        message: `Your order #${orderIdShort} has been confirmed by ${confirmedByUsername}. Total: ${order.totalPrice}EGP`,
        type: "ORDER_CONFIRMED",
        orderId: order.id,
      });
    } catch (error) {
      // Don't throw - notification failure shouldn't break order confirmation
    }
  },

  /**
   * Notify when order is cancelled
   * - If user cancels: notify ADMIN and CASHIER
   * - If ADMIN/CASHIER cancels: notify the user
   */
  onOrderCancelled: async (order, cancelledByUsername, cancelledByRole) => {
    try {
      const orderIdShort = order.id.slice(0, 8);
      const isUserCancellation = cancelledByRole === "USER";

      if (isUserCancellation) {
        // User cancelled their order - notify admins/cashiers
        await orderNotificationService.notifyAdminsAndCashiers({
          title: "🚫 Order Cancelled by User",
          message: `${cancelledByUsername} cancelled order #${orderIdShort}. Amount: $${order.totalPrice}`,
          type: "ORDER_CANCELLED",
          orderId: order.id,
        });
      } else {
        // Admin/Cashier cancelled the order - notify user
        await orderNotificationService.notifyUser({
          userId: order.userId,
          title: "❌ Order Cancelled",
          message: `Your order #${orderIdShort} has been cancelled by ${cancelledByUsername}. Amount: ${order.totalPrice}EGP`,
          type: "ORDER_CANCELLED",
          orderId: order.id,
        });
      }
    } catch (error) {
      // Don't throw - notification failure shouldn't break order cancellation
    }
  },

  /**
   * Notify when order status changes to PENDING
   * (In case you want to revert a confirmed order back to pending)
   */
  onOrderPending: async (order, changedByUsername) => {
    try {
      const orderIdShort = order.id.slice(0, 8);

      await orderNotificationService.notifyUser({
        userId: order.userId,
        title: "⏳ Order Status Changed to Pending",
        message: `Your order #${orderIdShort} status has been changed to PENDING by ${changedByUsername}.`,
        type: "GENERAL",
        orderId: order.id,
      });
    } catch (error) {}
  },

  /**
   * Generic order status update notification
   * Use this for any custom status changes
   */
  onOrderStatusUpdate: async (order, newStatus, updatedByUsername) => {
    try {
      const orderIdShort = order.id.slice(0, 8);

      await orderNotificationService.notifyUser({
        userId: order.userId,
        title: `📝 Order Status Updated`,
        message: `Your order #${orderIdShort} status has been updated to ${newStatus} by ${updatedByUsername}.`,
        type: "GENERAL",
        orderId: order.id,
      });
    } catch (error) {}
  },
};

module.exports = orderNotificationService;
