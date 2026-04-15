const router = require("express").Router();
const { authenticate, authorize } = require("../middlewares/auth.middleware");
const paymentMethodController = require("../controllers/payment-method.controller");

// ══════════════════════════════════════════════════════════════
// PUBLIC / USER ROUTES (authenticated)
// ══════════════════════════════════════════════════════════════

// GET /payment-methods
// Returns only active payment methods (for checkout)
router.get("/", authenticate, paymentMethodController.getActive);

// ══════════════════════════════════════════════════════════════
// ADMIN & CASHIER ROUTES
// ══════════════════════════════════════════════════════════════

// GET /payment-methods/all
// Returns ALL payment methods including inactive (admin panel)
router.get(
  "/all",
  authenticate,
  authorize(["ADMIN", "CASHIER"]),
  paymentMethodController.getAll,
);

// GET /payment-methods/:id
// Get single payment method by ID
router.get(
  "/:id",
  authenticate,
  authorize(["ADMIN", "CASHIER"]),
  paymentMethodController.getById,
);

// POST /payment-methods
// Create a new payment method
router.post(
  "/",
  authenticate,
  authorize(["ADMIN", "CASHIER"]),
  paymentMethodController.create,
);

// PUT /payment-methods/:id
// Update payment method details
router.put(
  "/:id",
  authenticate,
  authorize(["ADMIN", "CASHIER"]),
  paymentMethodController.update,
);

// PATCH /payment-methods/:id/toggle
// Toggle active / inactive status
router.patch(
  "/:id/toggle",
  authenticate,
  authorize(["ADMIN", "CASHIER"]),
  paymentMethodController.toggle,
);

// DELETE /payment-methods/:id
// Delete only if no linked orders (ADMIN only)
router.delete(
  "/:id",
  authenticate,
  authorize(["ADMIN"]),
  paymentMethodController.delete,
);

module.exports = router;
