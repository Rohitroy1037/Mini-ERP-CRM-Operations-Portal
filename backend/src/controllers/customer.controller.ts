import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../types/auth.types";
import {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
} from "../services/customer.service";
import { CustomerStatus } from "@prisma/client";

export async function createCustomerController(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const createdById = req.user?.id;
    const customer = await createCustomer({
      ...req.body,
      createdById,
    });

    res.status(201).json({
      status: "SUCCESS",
      message: "Customer created successfully",
      data: { customer },
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Failed to create customer",
    });
  }
}

export async function getCustomersController(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { search, status, page, limit } = req.query;

    const result = await getCustomers({
      search: search ? String(search) : undefined,
      status: status ? (status as CustomerStatus) : undefined,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 10,
    });

    res.status(200).json({
      status: "SUCCESS",
      message: "Customers fetched successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Failed to fetch customers",
    });
  }
}

export async function getCustomerByIdController(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const customer = await getCustomerById(req.params.id as string);

    res.status(200).json({
      status: "SUCCESS",
      message: "Customer fetched successfully",
      data: { customer },
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Failed to fetch customer",
    });
  }
}

export async function updateCustomerController(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const customer = await updateCustomer(req.params.id as string, req.body);

    res.status(200).json({
      status: "SUCCESS",
      message: "Customer updated successfully",
      data: { customer },
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Failed to update customer",
    });
  }
}

export async function deleteCustomerController(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await deleteCustomer(req.params.id as string);

    res.status(200).json({
      status: "SUCCESS",
      message: "Customer deleted successfully",
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Failed to delete customer",
    });
  }
}
