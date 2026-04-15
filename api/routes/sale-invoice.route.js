const router = require("express").Router();
const { authenticate, authorize } = require("../middlewares/auth.middleware");
const saleInvoiceController = require("../controllers/sale-invoice.controller");

// Create Sale Invoice (reduce stock) - with customer create/select
router.post(
  "/",
  authenticate,
  authorize(["ADMIN", "CASHIER"]),
  saleInvoiceController.create,
);

// Update invoice status to DELETED (restore stock)
router.put(
  "/:id",
  authenticate,
  authorize(["ADMIN", "CASHIER"]),
  saleInvoiceController.update,
);

// Get all invoices (with pagination and search)
router.get(
  "/",
  authenticate,
  authorize(["ADMIN", "CASHIER"]),
  saleInvoiceController.getAll,
);

// Get single invoice by ID
router.get(
  "/:id",
  authenticate,
  authorize(["ADMIN", "CASHIER"]),
  saleInvoiceController.getById,
);

module.exports = router;
