const router = require("express").Router();
const { authenticate, authorize } = require("../middlewares/auth.middleware");
const discountController = require("../controllers/discount.controller");

// Public routes
router.get("/active", discountController.getActiveDiscounts);
router.get("/product/:productId", discountController.getByProductId);

// ADMIN routes
router.post("/", authenticate, authorize(["ADMIN"]), discountController.create);

router.get("/", authenticate, authorize(["ADMIN"]), discountController.getAll);

router.get(
  "/:id",
  authenticate,
  authorize(["ADMIN"]),
  discountController.getById,
);

router.put(
  "/:id",
  authenticate,
  authorize(["ADMIN"]),
  discountController.update,
);

router.delete(
  "/:id",
  authenticate,
  authorize(["ADMIN"]),
  discountController.delete,
);

// Cron job route (can be called by a scheduler or manually by admin)
router.post(
  "/update-statuses",
  authenticate,
  authorize(["ADMIN"]),
  discountController.updateExpiredDiscounts,
);

module.exports = router;
