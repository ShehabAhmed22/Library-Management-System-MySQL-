const prisma = require("../config/db");
const orderNotificationService = require("../services/order.notification.service");

/**
 * Stock Logic Summary:
 * ─────────────────────────────────────────────
 * RESERVED  → NO stock reduction (hold only 24H)
 * PENDING   → NO stock reduction (payment selected, awaiting admin)
 * PAID      → NO stock reduction (payment proof uploaded, awaiting admin confirm)
 * CONFIRMED → REDUCE stock (admin/cashier confirmed)
 * CANCELLED → NO reduction / RESTORE if was CONFIRMED
 * FINISHED  → NO reduction (expired reservation, cron auto-sets this)
 */

const orderController = {
  // ══════════════════════════════════════════
  // CREATE ORDER
  // ══════════════════════════════════════════
  createOrder: async (req, res) => {
    try {
      const userId = req.user.id;
      const {
        items, // [{ productId, quantity }]
        addressName,
        addressLat,
        addressLng,
        paymentMethodId, // optional — if provided → PENDING, else → RESERVED
      } = req.body;

      if (!items || items.length === 0) {
        return res
          .status(400)
          .json({ error: "items array is required and cannot be empty" });
      }

      // Determine initial status
      // If paymentMethodId provided → PENDING (awaiting proof/confirm)
      // If not → RESERVED (24H hold, no stock reduction)
      const initialStatus = paymentMethodId ? "PENDING" : "RESERVED";
      const reservedUntil =
        initialStatus === "RESERVED"
          ? new Date(Date.now() + 24 * 60 * 60 * 1000) // +24H
          : null;

      const result = await prisma.$transaction(async (tx) => {
        // 1. Get user info snapshot
        const user = await tx.user.findUnique({
          where: { id: userId },
          select: { username: true, phone: true },
        });

        // 2. Validate payment method if provided
        if (paymentMethodId) {
          const pm = await tx.paymentMethod.findUnique({
            where: { id: paymentMethodId },
          });
          if (!pm || !pm.isActive) {
            throw new Error("Payment method not found or inactive");
          }
        }

        // 3. Fetch products with discounts
        const productIds = items.map((i) => i.productId);
        const products = await tx.product.findMany({
          where: { id: { in: productIds } },
          include: { discount: true },
        });

        if (products.length !== items.length) {
          throw new Error("Some products not found");
        }

        // 4. Check stock & calculate totals
        let totalPrice = 0;
        const orderItemsData = [];

        for (const item of items) {
          const product = products.find((p) => p.id === item.productId);

          if (!product) throw new Error(`Product ${item.productId} not found`);

          // Stock check — even for RESERVED we check availability
          if (product.stockQuantity < item.quantity) {
            throw new Error(
              `Insufficient stock for "${product.name}". Available: ${product.stockQuantity}, Requested: ${item.quantity}`,
            );
          }

          // Price calculation with discount
          let finalPrice = Number(product.price);
          if (product.discount && product.discount.status === "ACTIVE") {
            const now = new Date();
            const valid =
              (!product.discount.startDate ||
                new Date(product.discount.startDate) <= now) &&
              (!product.discount.endDate ||
                new Date(product.discount.endDate) >= now);

            if (valid) {
              if (product.discount.type === "PERCENTAGE") {
                finalPrice -=
                  (finalPrice * Number(product.discount.value)) / 100;
              } else if (product.discount.type === "AMOUNT") {
                finalPrice -= Number(product.discount.value);
              }
              finalPrice = Math.max(0, finalPrice);
            }
          }

          totalPrice += finalPrice * item.quantity;
          orderItemsData.push({
            productId: product.id,
            quantity: item.quantity,
            price: finalPrice.toFixed(2),
          });

          // ✅ Stock is NOT reduced here for RESERVED or PENDING
          // Stock is only reduced when status becomes CONFIRMED
        }

        // 5. Create the order
        const order = await tx.order.create({
          data: {
            totalPrice: totalPrice.toFixed(2),
            status: initialStatus,
            reservedUntil,
            userName: user?.username,
            userPhone: user?.phone,
            addressName,
            addressLat,
            addressLng,
            userId,
            paymentMethodId: paymentMethodId || null,
            orderItems: { create: orderItemsData },
          },
          include: {
            orderItems: {
              include: {
                product: {
                  select: {
                    id: true,
                    name: true,
                    proudctImg: true,
                    price: true,
                  },
                },
              },
            },
            user: {
              select: { id: true, username: true, email: true, phone: true },
            },
            paymentMethod: true,
          },
        });

        return order;
      });

      await orderNotificationService.onOrderCreated(result, result.userName);

      res.status(201).json({
        message: `Order created with status: ${result.status}`,
        data: result,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // ══════════════════════════════════════════
  // UPLOAD PAYMENT PROOF IMAGE
  // PUT /orders/:id/payment-proof
  // User uploads image after paying
  // Changes status: PENDING → PAID
  // ══════════════════════════════════════════
  uploadPaymentProof: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      // paymentProofImg should be a URL string (from your upload middleware/service)
      const { paymentProofImg } = req.body;

      if (!paymentProofImg) {
        return res
          .status(400)
          .json({ error: "paymentProofImg URL is required" });
      }

      const order = await prisma.order.findUnique({ where: { id } });

      if (!order) return res.status(404).json({ error: "Order not found" });

      // Only the order owner can upload proof (or admin)
      if (userRole !== "ADMIN" && order.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }

      // Must be in PENDING status to upload proof
      if (order.status !== "PENDING") {
        return res.status(400).json({
          error: `Cannot upload payment proof for order with status "${order.status}". Order must be PENDING.`,
        });
      }

      // Must have a payment method selected
      if (!order.paymentMethodId) {
        return res.status(400).json({
          error: "Please select a payment method before uploading proof",
        });
      }

      const updated = await prisma.order.update({
        where: { id },
        data: {
          paymentProofImg,
          status: "PAID",
        },
        include: {
          paymentMethod: true,
          orderItems: {
            include: {
              product: { select: { id: true, name: true, price: true } },
            },
          },
        },
      });

      res.status(200).json({
        message:
          "Payment proof uploaded. Order is now PAID, awaiting confirmation.",
        data: updated,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // ══════════════════════════════════════════
  // SELECT / UPDATE PAYMENT METHOD
  // PUT /orders/:id/payment-method
  // User selects payment method on a RESERVED order
  // Changes status: RESERVED → PENDING
  // ══════════════════════════════════════════
  selectPaymentMethod: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;
      const { paymentMethodId } = req.body;

      if (!paymentMethodId) {
        return res.status(400).json({ error: "paymentMethodId is required" });
      }

      const [order, paymentMethod] = await Promise.all([
        prisma.order.findUnique({ where: { id } }),
        prisma.paymentMethod.findUnique({ where: { id: paymentMethodId } }),
      ]);

      if (!order) return res.status(404).json({ error: "Order not found" });

      if (userRole !== "ADMIN" && order.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }

      if (!paymentMethod || !paymentMethod.isActive) {
        return res
          .status(400)
          .json({ error: "Payment method not found or inactive" });
      }

      // Can only select payment on RESERVED or PENDING orders
      if (!["RESERVED", "PENDING"].includes(order.status)) {
        return res.status(400).json({
          error: `Cannot update payment method for order with status "${order.status}"`,
        });
      }

      // Selecting a payment method on RESERVED → moves to PENDING
      const newStatus = order.status === "RESERVED" ? "PENDING" : order.status;

      const updated = await prisma.order.update({
        where: { id },
        data: {
          paymentMethodId,
          status: newStatus,
          // Clear reservation expiry since it's now PENDING
          reservedUntil: newStatus === "PENDING" ? null : order.reservedUntil,
        },
        include: { paymentMethod: true },
      });

      res.status(200).json({
        message:
          newStatus === "PENDING"
            ? "Payment method selected. Order moved to PENDING. Please upload payment proof."
            : "Payment method updated.",
        data: updated,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // ══════════════════════════════════════════
  // GET ALL ORDERS (ADMIN & CASHIER)
  // ══════════════════════════════════════════
  getAllOrders: async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;
      const { status } = req.query;

      const where = {};
      if (status) where.status = status;

      const [orders, total] = await Promise.all([
        prisma.order.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: "desc" },
          include: {
            user: {
              select: { id: true, username: true, email: true, phone: true },
            },
            canceledBy: {
              select: { id: true, username: true, role: true },
            },
            paymentMethod: true,
            orderItems: {
              include: {
                product: {
                  select: {
                    id: true,
                    name: true,
                    proudctImg: true,
                    price: true,
                  },
                },
              },
            },
          },
        }),
        prisma.order.count({ where }),
      ]);

      res.status(200).json({
        data: orders,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // ══════════════════════════════════════════
  // GET MY ORDERS (authenticated user)
  // ══════════════════════════════════════════
  getMyOrders: async (req, res) => {
    try {
      const userId = req.user.id;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;
      const { status } = req.query;

      const where = { userId };
      if (status) where.status = status;

      const [orders, total] = await Promise.all([
        prisma.order.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: "desc" },
          include: {
            canceledBy: {
              select: { id: true, username: true, role: true },
            },
            paymentMethod: true,
            orderItems: {
              include: {
                product: {
                  select: {
                    id: true,
                    name: true,
                    proudctImg: true,
                    price: true,
                    category: { select: { id: true, name: true } },
                  },
                },
              },
            },
          },
        }),
        prisma.order.count({ where }),
      ]);

      res.status(200).json({
        data: orders,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // ══════════════════════════════════════════
  // GET ORDER BY ID
  // ══════════════════════════════════════════
  getOrderById: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      const order = await prisma.order.findUnique({
        where: { id },
        include: {
          user: {
            select: { id: true, username: true, email: true, phone: true },
          },
          canceledBy: {
            select: { id: true, username: true, role: true },
          },
          paymentMethod: true,
          orderItems: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  description: true,
                  proudctImg: true,
                  price: true,
                  category: { select: { id: true, name: true } },
                },
              },
            },
          },
        },
      });

      if (!order) return res.status(404).json({ error: "Order not found" });

      // Users can only see their own orders
      if (
        userRole !== "ADMIN" &&
        userRole !== "CASHIER" &&
        order.userId !== userId
      ) {
        return res.status(403).json({ error: "Access denied" });
      }

      res.status(200).json({ data: order });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // ══════════════════════════════════════════
  // UPDATE ORDER STATUS (ADMIN & CASHIER only)
  // Handles: PENDING/PAID → CONFIRMED (reduces stock)
  //          anything → CANCELLED (no stock change)
  // ══════════════════════════════════════════
  updateOrderStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const userId = req.user.id;
      const username = req.user.username;
      const userRole = req.user.role;

      const validStatuses = ["CONFIRMED", "CANCELLED", "PENDING"];

      if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({
          error: `Invalid status. Valid statuses for admin/cashier: ${validStatuses.join(", ")}`,
        });
      }

      const result = await prisma.$transaction(async (tx) => {
        const existingOrder = await tx.order.findUnique({
          where: { id },
          include: { orderItems: true },
        });

        if (!existingOrder) throw new Error("Order not found");

        // Cannot change a final status
        if (
          ["CANCELLED", "FINISHED", "CONFIRMED"].includes(existingOrder.status)
        ) {
          throw new Error(
            `Cannot change status of an order that is already ${existingOrder.status}`,
          );
        }

        // ── CONFIRMED ──────────────────────────────────────────────
        if (status === "CONFIRMED") {
          // Only PAID or PENDING orders can be confirmed
          if (!["PAID", "PENDING"].includes(existingOrder.status)) {
            throw new Error(
              `Cannot confirm order with status "${existingOrder.status}". Order must be PAID or PENDING.`,
            );
          }

          // ✅ REDUCE STOCK on CONFIRMED
          for (const item of existingOrder.orderItems) {
            const product = await tx.product.findUnique({
              where: { id: item.productId },
            });

            if (!product)
              throw new Error(`Product ${item.productId} not found`);

            if (product.stockQuantity < item.quantity) {
              throw new Error(
                `Insufficient stock for product ${item.productId}. Available: ${product.stockQuantity}, Required: ${item.quantity}`,
              );
            }

            await tx.product.update({
              where: { id: item.productId },
              data: { stockQuantity: product.stockQuantity - item.quantity },
            });
          }

          const order = await tx.order.update({
            where: { id },
            data: { status: "CONFIRMED" },
            include: orderFullInclude(),
          });

          return order;
        }

        // ── CANCELLED ──────────────────────────────────────────────
        if (status === "CANCELLED") {
          // If it was CONFIRMED, restore stock
          if (existingOrder.status === "CONFIRMED") {
            for (const item of existingOrder.orderItems) {
              const product = await tx.product.findUnique({
                where: { id: item.productId },
              });
              if (product) {
                await tx.product.update({
                  where: { id: item.productId },
                  data: {
                    stockQuantity: product.stockQuantity + item.quantity,
                  },
                });
              }
            }
          }
          // For RESERVED, PENDING, PAID → no stock was reduced, so no restore needed

          const order = await tx.order.update({
            where: { id },
            data: { status: "CANCELLED", canceledById: userId },
            include: orderFullInclude(),
          });

          return order;
        }

        // ── OTHER (e.g. reset to PENDING) ──────────────────────────
        const order = await tx.order.update({
          where: { id },
          data: { status },
          include: orderFullInclude(),
        });

        return order;
      });

      // Notifications
      if (status === "CANCELLED") {
        await orderNotificationService.onOrderCancelled(
          result,
          username,
          userRole,
        );
      } else if (status === "CONFIRMED") {
        await orderNotificationService.onOrderConfirmed(result, username);
      }

      res.status(200).json({
        message: getStatusMessage(status),
        data: result,
      });
    } catch (error) {
      if (error.message === "Order not found") {
        return res.status(404).json({ error: error.message });
      }
      if (
        error.message.includes("Cannot") ||
        error.message.includes("already")
      ) {
        return res.status(400).json({ error: error.message });
      }
      res.status(500).json({ error: error.message });
    }
  },

  // ══════════════════════════════════════════
  // CANCEL ORDER
  // Available to: USER (own orders), ADMIN, CASHIER
  // Stock restore only if was CONFIRMED
  // ══════════════════════════════════════════
  cancelOrder: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const username = req.user.username;
      const userRole = req.user.role;

      const result = await prisma.$transaction(async (tx) => {
        const order = await tx.order.findUnique({
          where: { id },
          include: { orderItems: true },
        });

        if (!order) throw new Error("Order not found");

        // Ownership check for regular users
        if (
          userRole !== "ADMIN" &&
          userRole !== "CASHIER" &&
          order.userId !== userId
        ) {
          throw new Error("Access denied. You can only cancel your own orders");
        }

        // Cannot cancel already-final orders
        if (["CANCELLED", "FINISHED", "CONFIRMED"].includes(order.status)) {
          throw new Error(
            `Cannot cancel an order that is already ${order.status}`,
          );
        }

        // ✅ Only restore stock if it was CONFIRMED (stock was previously reduced)
        if (order.status === "CONFIRMED") {
          for (const item of order.orderItems) {
            const product = await tx.product.findUnique({
              where: { id: item.productId },
            });
            if (product) {
              await tx.product.update({
                where: { id: item.productId },
                data: { stockQuantity: product.stockQuantity + item.quantity },
              });
            }
          }
        }

        const cancelledOrder = await tx.order.update({
          where: { id },
          data: { status: "CANCELLED", canceledById: userId },
          include: orderFullInclude(),
        });

        return cancelledOrder;
      });

      await orderNotificationService.onOrderCancelled(
        result,
        username,
        userRole,
      );

      res.status(200).json({
        message: "Order cancelled successfully",
        data: result,
      });
    } catch (error) {
      if (error.message === "Order not found") {
        return res.status(404).json({ error: error.message });
      }
      if (
        error.message.includes("Access denied") ||
        error.message.includes("Cannot cancel") ||
        error.message.includes("already")
      ) {
        return res.status(403).json({ error: error.message });
      }
      res.status(500).json({ error: error.message });
    }
  },
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const orderFullInclude = () => ({
  user: {
    select: { id: true, username: true, email: true, phone: true },
  },
  canceledBy: {
    select: { id: true, username: true, role: true },
  },
  paymentMethod: true,
  orderItems: {
    include: {
      product: {
        select: { id: true, name: true, proudctImg: true, price: true },
      },
    },
  },
});

const getStatusMessage = (status) => {
  const messages = {
    CONFIRMED: "Order confirmed successfully. Stock has been reduced.",
    CANCELLED: "Order cancelled successfully.",
    PAID: "Order marked as paid.",
    PENDING: "Order status updated to pending.",
  };
  return messages[status] || "Order status updated successfully.";
};

module.exports = orderController;
