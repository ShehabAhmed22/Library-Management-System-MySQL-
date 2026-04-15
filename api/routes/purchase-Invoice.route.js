const router = require("express").Router();
const { authenticate, authorize } = require("../middlewares/auth.middleware");
const purchaseInvoiceController = require("../controllers/purchase-invoice.controller");

// Create purchase invoice (increase stock)
router.post(
  "/",
  authenticate,
  authorize(["ADMIN"]),
  purchaseInvoiceController.create,
);

// Update purchase invoice status to DELETED (decrease stock)
router.put(
  "/:id",
  authenticate,
  authorize(["ADMIN"]),
  purchaseInvoiceController.update,
);

// Get all purchase invoices
router.get(
  "/",
  authenticate,
  authorize(["ADMIN"]),
  purchaseInvoiceController.getAll,
);

// Get single purchase invoice
router.get(
  "/:id",
  authenticate,
  authorize(["ADMIN"]),
  purchaseInvoiceController.getById,
);

module.exports = router;
