const router = require("express").Router();
const { authenticate, authorize } = require("../middlewares/auth.middleware");
const returnInvoiceController = require("../controllers/return-invoice.controller");

// Create return invoice (decrease stock)
router.post(
  "/",
  authenticate,
  authorize(["ADMIN"]),
  returnInvoiceController.create,
);

// Update return invoice status to DELETED (increase stock)
router.put(
  "/:id",
  authenticate,
  authorize(["ADMIN"]),
  returnInvoiceController.update,
);

// Get all return invoices
router.get(
  "/",
  authenticate,
  authorize(["ADMIN"]),
  returnInvoiceController.getAll,
);

// Get single return invoice
router.get(
  "/:id",
  authenticate,
  authorize(["ADMIN"]),
  returnInvoiceController.getById,
);

module.exports = router;
