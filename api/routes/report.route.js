const router = require("express").Router();
const { authenticate, authorize } = require("../middlewares/auth.middleware");
const reportsController = require("../controllers/report.controller");

// Statistics Overview
router.get(
  "/statistics",
  authenticate,
  authorize(["ADMIN"]),
  reportsController.getStatisticsOverview,
);

// Daily Report
router.get(
  "/daily",
  authenticate,
  authorize(["ADMIN"]),
  reportsController.getDailyReport,
);

// Monthly Report
router.get(
  "/monthly",
  authenticate,
  authorize(["ADMIN"]),
  reportsController.getMonthlyReport,
);

// Yearly Report
router.get(
  "/yearly",
  authenticate,
  authorize(["ADMIN"]),
  reportsController.getYearlyReport,
);

// Custom Date Range Report
router.get(
  "/custom",
  authenticate,
  authorize(["ADMIN"]),
  reportsController.getCustomRangeReport,
);

// Top Selling Products
router.get(
  "/top-selling",
  authenticate,
  authorize(["ADMIN"]),
  reportsController.getTopSellingProducts,
);

// Low Stock Alert
router.get(
  "/low-stock",
  authenticate,
  authorize(["ADMIN", "CASHIER"]),
  reportsController.getLowStockProducts,
);
module.exports = router;
