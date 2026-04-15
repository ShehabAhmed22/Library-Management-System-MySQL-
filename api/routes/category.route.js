const router = require("express").Router();
const { authenticate, authorize } = require("../middlewares/auth.middleware");
const categoryController = require("../controllers/category.controller");

router.post("/", authenticate, authorize(["ADMIN"]), categoryController.create);
router.put(
  "/:id",
  authenticate,
  authorize(["ADMIN"]),
  categoryController.update,
);
router.delete(
  "/:id",
  authenticate,
  authorize(["ADMIN"]),
  categoryController.delete,
);
router.get("/", categoryController.getAll);
router.get("/:id", categoryController.getById);

module.exports = router;
