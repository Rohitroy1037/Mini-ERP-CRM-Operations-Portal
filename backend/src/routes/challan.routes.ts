import { Router } from "express";
import { body, param } from "express-validator";
import {
  createChallanController,
  confirmChallanController,
  getChallansController,
  getChallanByIdController,
  updateChallanController,
  deleteChallanController,
} from "../controllers/challan.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { ChallanStatus, UserRole } from "@prisma/client";

const router = Router();

// All challan routes require authentication
router.use(authenticate);

const createChallanValidation = [
  body("customerId").isUUID().withMessage("Valid Customer ID is required"),
  body("items")
    .isArray({ min: 1 })
    .withMessage("Challan must contain at least one item"),
  body("items.*.productId")
    .isUUID()
    .withMessage("Each item must have a valid productId"),
  body("items.*.quantity")
    .isInt({ min: 1 })
    .withMessage("Each item quantity must be at least 1"),
  body("items.*.unitPrice")
    .optional({ checkFalsy: true })
    .isFloat({ min: 0 })
    .withMessage("Unit price must be a non-negative number"),
  body("status")
    .optional()
    .isIn([ChallanStatus.DRAFT, ChallanStatus.CONFIRMED])
    .withMessage("Initial status must be DRAFT or CONFIRMED"),
  body("notes")
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 500 })
    .withMessage("Notes must not exceed 500 characters"),
  validate,
];

const updateChallanValidation = [
  param("id").isUUID().withMessage("Invalid Challan ID format"),
  body("customerId")
    .optional()
    .isUUID()
    .withMessage("Valid Customer ID is required"),
  body("items")
    .optional()
    .isArray({ min: 1 })
    .withMessage("Items must be an array with at least one item"),
  body("items.*.productId")
    .optional()
    .isUUID()
    .withMessage("Each item must have a valid productId"),
  body("items.*.quantity")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Each item quantity must be at least 1"),
  validate,
];

const idParamValidation = [
  param("id").isUUID().withMessage("Invalid Challan ID format"),
  validate,
];

// List & Filter Challans (All roles)
router.get("/", getChallansController);

// Get Challan by ID (All roles)
router.get("/:id", idParamValidation, getChallanByIdController);

// Create Challan (ADMIN & SALES)
router.post(
  "/",
  authorize(UserRole.ADMIN, UserRole.SALES),
  createChallanValidation,
  createChallanController
);

// Confirm Challan (Deduct stock) (ADMIN, SALES, WAREHOUSE)
router.post(
  "/:id/confirm",
  authorize(UserRole.ADMIN, UserRole.SALES, UserRole.WAREHOUSE),
  idParamValidation,
  confirmChallanController
);

// Update DRAFT Challan (ADMIN & SALES)
router.put(
  "/:id",
  authorize(UserRole.ADMIN, UserRole.SALES),
  updateChallanValidation,
  updateChallanController
);

// Delete DRAFT Challan (ADMIN only)
router.delete(
  "/:id",
  authorize(UserRole.ADMIN),
  idParamValidation,
  deleteChallanController
);

export default router;
