import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../types/auth.types";
import {
  createChallan,
  confirmChallan,
  getChallans,
  getChallanById,
  updateChallan,
  deleteChallan,
} from "../services/challan.service";
import { ChallanStatus } from "@prisma/client";

export async function createChallanController(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const createdById = req.user?.id;
    const challan = await createChallan({
      ...req.body,
      createdById,
    });

    res.status(201).json({
      status: "SUCCESS",
      message: `Sales Challan (${challan.challanNumber}) created with status '${challan.status}'`,
      data: { challan },
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Failed to create sales challan",
    });
  }
}

export async function confirmChallanController(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const confirmedById = req.user?.id;
    const challan = await confirmChallan(req.params.id as string, confirmedById);

    res.status(200).json({
      status: "SUCCESS",
      message: `Sales Challan (${challan.challanNumber}) successfully confirmed and stock reduced`,
      data: { challan },
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Failed to confirm sales challan",
    });
  }
}

export async function getChallansController(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { search, customerId, status, startDate, endDate, page, limit } = req.query;

    const result = await getChallans({
      search: search ? String(search) : undefined,
      customerId: customerId ? String(customerId) : undefined,
      status: status ? (status as ChallanStatus) : undefined,
      startDate: startDate ? String(startDate) : undefined,
      endDate: endDate ? String(endDate) : undefined,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 10,
    });

    res.status(200).json({
      status: "SUCCESS",
      message: "Sales Challans fetched successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Failed to fetch sales challans",
    });
  }
}

export async function getChallanByIdController(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const challan = await getChallanById(req.params.id as string);

    res.status(200).json({
      status: "SUCCESS",
      message: "Sales Challan fetched successfully",
      data: { challan },
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Failed to fetch sales challan",
    });
  }
}

export async function updateChallanController(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const challan = await updateChallan(req.params.id as string, req.body);

    res.status(200).json({
      status: "SUCCESS",
      message: `Sales Challan (${challan.challanNumber}) updated successfully`,
      data: { challan },
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Failed to update sales challan",
    });
  }
}

export async function deleteChallanController(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await deleteChallan(req.params.id as string);

    res.status(200).json({
      status: "SUCCESS",
      message: "Sales Challan deleted successfully",
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Failed to delete sales challan",
    });
  }
}
