const router = require("express").Router();
const {
  authenticate,
  authorize,
  optionalAuthenticate,
} = require("../middlewares/auth.middleware");
const productController = require("../controllers/product.controller");

// Public routes
router.get("/", optionalAuthenticate, productController.getAll);

router.get("/my-favourites", authenticate, productController.getMyFavourites);
router.get(
  "/category/:categoryId",
  optionalAuthenticate,
  productController.getByCategory,
);
router.post("/toggle-like", authenticate, productController.toggleFavourite);
router.get("/:id", optionalAuthenticate, productController.getById);

// ADMIN routes
router.post("/", authenticate, authorize(["ADMIN"]), productController.create);
router.post(
  "/bulk",
  authenticate,
  authorize(["ADMIN"]),
  productController.bulkCreate,
);
router.put(
  "/:id",
  authenticate,
  authorize(["ADMIN"]),
  productController.update,
);
router.delete(
  "/:id",
  authenticate,
  authorize(["ADMIN"]),
  productController.delete,
);

module.exports = router;
