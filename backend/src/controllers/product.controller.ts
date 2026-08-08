import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../types/auth.types";
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  updateProductStock,
  deleteProduct,
} from "../services/product.service";
import { ProductStatus } from "@prisma/client";

export async function createProductController(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const product = await createProduct(req.body);

    res.status(201).json({
      status: "SUCCESS",
      message: "Product created successfully",
      data: { product },
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Failed to create product",
    });
  }
}

export async function getProductsController(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { search, category, status, lowStock, page, limit } = req.query;

    const result = await getProducts({
      search: search ? String(search) : undefined,
      category: category ? String(category) : undefined,
      status: status ? (status as ProductStatus) : undefined,
      lowStock: lowStock === "true",
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 10,
    });

    res.status(200).json({
      status: "SUCCESS",
      message: "Products fetched successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Failed to fetch products",
    });
  }
}

export async function getProductByIdController(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const product = await getProductById(req.params.id as string);

    res.status(200).json({
      status: "SUCCESS",
      message: "Product fetched successfully",
      data: { product },
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Failed to fetch product",
    });
  }
}

export async function updateProductController(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const product = await updateProduct(req.params.id as string, req.body);

    res.status(200).json({
      status: "SUCCESS",
      message: "Product updated successfully",
      data: { product },
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Failed to update product",
    });
  }
}

export async function updateStockController(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { quantityChange } = req.body;
    const product = await updateProductStock(req.params.id as string, Number(quantityChange));

    res.status(200).json({
      status: "SUCCESS",
      message: "Product stock updated successfully",
      data: { product },
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Failed to update product stock",
    });
  }
}

export async function deleteProductController(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await deleteProduct(req.params.id as string);

    res.status(200).json({
      status: "SUCCESS",
      message: "Product deleted successfully",
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Failed to delete product",
    });
  }
}
