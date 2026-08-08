import { Router } from "express";
import { body, param } from "express-validator";
import {
  createProductController,
  getProductsController,
  getProductByIdController,
  updateProductController,
  updateStockController,
  deleteProductController,
} from "../controllers/product.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { ProductStatus, UserRole } from "@prisma/client";

const router = Router();

// All product routes require authentication
router.use(authenticate);

const createProductValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Product name is required")
    .isLength({ min: 2 })
    .withMessage("Product name must be at least 2 characters long"),
  body("sku")
    .trim()
    .notEmpty()
    .withMessage("SKU is required")
    .isLength({ min: 2 })
    .withMessage("SKU must be at least 2 characters long"),
  body("price")
    .isFloat({ min: 0 })
    .withMessage("Price must be a non-negative number"),
  body("costPrice")
    .optional({ checkFalsy: true })
    .isFloat({ min: 0 })
    .withMessage("Cost price must be a non-negative number"),
  body("stock")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Stock must be an integer >= 0"),
  body("minStockThreshold")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Minimum stock threshold must be an integer >= 0"),
  body("status")
    .optional()
    .isIn(Object.values(ProductStatus))
    .withMessage(`Status must be one of: ${Object.values(ProductStatus).join(", ")}`),
  validate,
];

const updateProductValidation = [
  param("id").isUUID().withMessage("Invalid product ID format"),
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage("Product name must be at least 2 characters long"),
  body("sku")
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage("SKU must be at least 2 characters long"),
  body("price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Price must be a non-negative number"),
  body("costPrice")
    .optional({ checkFalsy: true })
    .isFloat({ min: 0 })
    .withMessage("Cost price must be a non-negative number"),
  body("stock")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Stock must be an integer >= 0"),
  body("minStockThreshold")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Minimum stock threshold must be an integer >= 0"),
  body("status")
    .optional()
    .isIn(Object.values(ProductStatus))
    .withMessage(`Status must be one of: ${Object.values(ProductStatus).join(", ")}`),
  validate,
];

const updateStockValidation = [
  param("id").isUUID().withMessage("Invalid product ID format"),
  body("quantityChange")
    .isInt()
    .withMessage("quantityChange must be an integer (positive to add, negative to subtract)"),
  validate,
];

const idParamValidation = [
  param("id").isUUID().withMessage("Invalid product ID format"),
  validate,
];

// List & Search Products (All authenticated roles)
router.get("/", getProductsController);

// Get Product by ID (All authenticated roles)
router.get("/:id", idParamValidation, getProductByIdController);

// Create Product (ADMIN & WAREHOUSE)
router.post(
  "/",
  authorize(UserRole.ADMIN, UserRole.WAREHOUSE),
  createProductValidation,
  createProductController
);

// Update Product (ADMIN & WAREHOUSE)
router.put(
  "/:id",
  authorize(UserRole.ADMIN, UserRole.WAREHOUSE),
  updateProductValidation,
  updateProductController
);

// Adjust Stock (ADMIN & WAREHOUSE)
router.patch(
  "/:id/stock",
  authorize(UserRole.ADMIN, UserRole.WAREHOUSE),
  updateStockValidation,
  updateStockController
);

// Delete Product (ADMIN only)
router.delete(
  "/:id",
  authorize(UserRole.ADMIN),
  idParamValidation,
  deleteProductController
);

export default router;
