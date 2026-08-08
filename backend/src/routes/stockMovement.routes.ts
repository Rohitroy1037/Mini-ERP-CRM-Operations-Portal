import { Router } from "express";
import { body, param, query } from "express-validator";
import {
  recordStockMovementController,
  getStockMovementsController,
  getStockMovementByIdController,
  getProductStockHistoryController,
} from "../controllers/stockMovement.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { StockMovementType, UserRole } from "@prisma/client";

const router = Router();

// All stock movement routes require authentication
router.use(authenticate);

const recordMovementValidation = [
  body("productId").isUUID().withMessage("Valid Product ID is required"),
  body("type")
    .isIn(Object.values(StockMovementType))
    .withMessage(`Type must be one of: ${Object.values(StockMovementType).join(", ")}`),
  body("quantity")
    .isInt()
    .withMessage("Quantity must be an integer"),
  body("reason")
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 255 })
    .withMessage("Reason must not exceed 255 characters"),
  body("reference")
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage("Reference must not exceed 100 characters"),
  validate,
];

const idParamValidation = [
  param("id").isUUID().withMessage("Invalid movement ID format"),
  validate,
];

const productParamValidation = [
  param("productId").isUUID().withMessage("Invalid product ID format"),
  validate,
];

// List & Filter Stock Movements (All roles)
router.get("/", getStockMovementsController);

// Get Product Stock History / Timeline (All roles)
router.get("/product/:productId", productParamValidation, getProductStockHistoryController);

// Get Stock Movement by ID (All roles)
router.get("/:id", idParamValidation, getStockMovementByIdController);

// Record Stock Movement (ADMIN & WAREHOUSE)
router.post(
  "/",
  authorize(UserRole.ADMIN, UserRole.WAREHOUSE),
  recordMovementValidation,
  recordStockMovementController
);

export default router;
