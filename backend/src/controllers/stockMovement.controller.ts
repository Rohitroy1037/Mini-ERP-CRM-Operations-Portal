import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../types/auth.types";
import {
  recordStockMovement,
  getStockMovements,
  getStockMovementById,
  getProductStockHistory,
} from "../services/stockMovement.service";
import { StockMovementType } from "@prisma/client";

export async function recordStockMovementController(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const createdById = req.user?.id;
    const result = await recordStockMovement({
      ...req.body,
      createdById,
    });

    res.status(201).json({
      status: "SUCCESS",
      message: `Stock movement (${req.body.type}) recorded successfully`,
      data: result,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Failed to record stock movement",
    });
  }
}

export async function getStockMovementsController(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { productId, type, startDate, endDate, page, limit } = req.query;

    const result = await getStockMovements({
      productId: productId ? String(productId) : undefined,
      type: type ? (type as StockMovementType) : undefined,
      startDate: startDate ? String(startDate) : undefined,
      endDate: endDate ? String(endDate) : undefined,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 10,
    });

    res.status(200).json({
      status: "SUCCESS",
      message: "Stock movements fetched successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Failed to fetch stock movements",
    });
  }
}

export async function getStockMovementByIdController(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const movement = await getStockMovementById(req.params.id as string);

    res.status(200).json({
      status: "SUCCESS",
      message: "Stock movement fetched successfully",
      data: { movement },
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Failed to fetch stock movement",
    });
  }
}

export async function getProductStockHistoryController(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await getProductStockHistory(req.params.productId as string);

    res.status(200).json({
      status: "SUCCESS",
      message: "Product stock history fetched successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Failed to fetch product stock history",
    });
  }
}
