const router = require("express").Router();
const {
  updateDiscountStatuses,
  updateOrderStatuses,
} = require("../controllers/cron.controller");

// Discount
router.get("/update-discounts", updateDiscountStatuses);

// Order
router.post("/sync-orders", updateOrderStatuses);

module.exports = router;
