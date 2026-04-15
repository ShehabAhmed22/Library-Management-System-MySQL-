const router = require("express").Router();
const { authenticate, authorize } = require("../middlewares/auth.middleware");
const orderController = require("../controllers/order.controller");

// ──────────────────────────────────────────────
// USER ROUTES
// ──────────────────────────────────────────────

// Create order (RESERVED if no payment method, PENDING if payment method provided)
router.post("/", authenticate, orderController.createOrder);

// Get own orders
router.get("/my-orders", authenticate, orderController.getMyOrders);

// Get order by ID (user sees own, admin/cashier see all)
router.get("/:id", authenticate, orderController.getOrderById);

// Select / update payment method on a RESERVED or PENDING order
// RESERVED + payment method → moves to PENDING
router.put(
  "/:id/payment-method",
  authenticate,
  orderController.selectPaymentMethod,
);

// Upload payment proof image → moves PENDING to PAID
router.put(
  "/:id/payment-proof",
  authenticate,
  orderController.uploadPaymentProof,
);

// Cancel order (user cancels own, admin/cashier cancel any)
router.put("/:id/cancel", authenticate, orderController.cancelOrder);

// ──────────────────────────────────────────────
// ADMIN & CASHIER ROUTES
// ──────────────────────────────────────────────

// Get all orders with filters & pagination
router.get(
  "/",
  authenticate,
  authorize(["ADMIN", "CASHIER"]),
  orderController.getAllOrders,
);

// Update status: PAID/PENDING → CONFIRMED (reduces stock) | → CANCELLED
router.put(
  "/:id/status",
  authenticate,
  authorize(["ADMIN", "CASHIER"]),
  orderController.updateOrderStatus,
);

module.exports = router;
