const router = require("express").Router();
const { authenticate, authorize } = require("../middlewares/auth.middleware");
const customerController = require("../controllers/customer.controller");

router.post(
  "/",
  authenticate,
  authorize(["ADMIN", "CASHIER"]),
  customerController.create,
);

router.put(
  "/:id",
  authenticate,
  authorize(["ADMIN", "CASHIER"]),
  customerController.update,
);

router.get(
  "/",
  authenticate,
  authorize(["ADMIN", "CASHIER"]),
  customerController.getAll,
);

router.get(
  "/:id",
  authenticate,
  authorize(["ADMIN", "CASHIER"]),
  customerController.getById,
);

module.exports = router;
