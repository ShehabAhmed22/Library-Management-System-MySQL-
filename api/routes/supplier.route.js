const router = require("express").Router();
const { authenticate, authorize } = require("../middlewares/auth.middleware");
const supplierController = require("../controllers/supplier.controller");

router.post("/", authenticate, authorize(["ADMIN"]), supplierController.create);

router.put(
  "/:id",
  authenticate,
  authorize(["ADMIN"]),
  supplierController.update,
);

router.get(
  "/",
  authenticate,
  authorize(["ADMIN", "CASHIER"]),
  supplierController.getAll,
);

router.get(
  "/:id",
  authenticate,
  authorize(["ADMIN", "CASHIER"]),
  supplierController.getById,
);

module.exports = router;
