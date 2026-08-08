import { Router } from "express";
import { body, param, query } from "express-validator";
import {
  createCustomerController,
  getCustomersController,
  getCustomerByIdController,
  updateCustomerController,
  deleteCustomerController,
} from "../controllers/customer.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { CustomerStatus, UserRole } from "@prisma/client";

const router = Router();

// All customer routes require authentication
router.use(authenticate);

const createCustomerValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Customer name is required")
    .isLength({ min: 2 })
    .withMessage("Customer name must be at least 2 characters long"),
  body("phone")
    .trim()
    .notEmpty()
    .withMessage("Phone number is required"),
  body("email")
    .optional({ checkFalsy: true })
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),
  body("status")
    .optional()
    .isIn(Object.values(CustomerStatus))
    .withMessage(`Status must be one of: ${Object.values(CustomerStatus).join(", ")}`),
  validate,
];

const updateCustomerValidation = [
  param("id").isUUID().withMessage("Invalid customer ID format"),
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage("Customer name must be at least 2 characters long"),
  body("email")
    .optional({ checkFalsy: true })
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),
  body("status")
    .optional()
    .isIn(Object.values(CustomerStatus))
    .withMessage(`Status must be one of: ${Object.values(CustomerStatus).join(", ")}`),
  validate,
];

const idParamValidation = [
  param("id").isUUID().withMessage("Invalid customer ID format"),
  validate,
];

// List & Search Customers (all roles)
router.get("/", getCustomersController);

// Get Customer by ID (all roles)
router.get("/:id", idParamValidation, getCustomerByIdController);

// Create Customer (ADMIN & SALES)
router.post(
  "/",
  authorize(UserRole.ADMIN, UserRole.SALES),
  createCustomerValidation,
  createCustomerController
);

// Update Customer (ADMIN & SALES)
router.put(
  "/:id",
  authorize(UserRole.ADMIN, UserRole.SALES),
  updateCustomerValidation,
  updateCustomerController
);

// Delete Customer (ADMIN only)
router.delete(
  "/:id",
  authorize(UserRole.ADMIN),
  idParamValidation,
  deleteCustomerController
);

export default router;
