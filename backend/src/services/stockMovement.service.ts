import { StockMovementType, ProductStatus, Prisma } from "@prisma/client";
import prisma from "../config/db";

interface RecordStockMovementInput {
  productId: string;
  type: StockMovementType;
  quantity: number;
  reason?: string;
  reference?: string;
  createdById?: string;
}

interface StockMovementQueryParams {
  productId?: string;
  type?: StockMovementType;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export async function recordStockMovement(data: RecordStockMovementInput) {
  if (data.quantity <= 0 && data.type !== StockMovementType.ADJUSTMENT) {
    const error = new Error("Movement quantity must be greater than 0");
    (error as any).statusCode = 400;
    throw error;
  }

  // Execute in an atomic transaction to ensure data integrity
  return await prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({
      where: { id: data.productId },
    });

    if (!product) {
      const error = new Error("Product not found");
      (error as any).statusCode = 404;
      throw error;
    }

    const previousStock = product.stock;
    let newStock = previousStock;

    if (data.type === StockMovementType.IN) {
      newStock = previousStock + data.quantity;
    } else if (data.type === StockMovementType.OUT) {
      if (previousStock < data.quantity) {
        const error = new Error(
          `Insufficient stock for '${product.name}'. Available: ${previousStock}, Requested: ${data.quantity}`
        );
        (error as any).statusCode = 400;
        throw error;
      }
      newStock = previousStock - data.quantity;
    } else if (data.type === StockMovementType.ADJUSTMENT) {
      // In adjustment, quantity is the net change (+/-) or target difference
      newStock = previousStock + data.quantity;
      if (newStock < 0) {
        const error = new Error(
          `Invalid stock adjustment. Resulting stock cannot be negative (Current: ${previousStock}, Adjustment: ${data.quantity})`
        );
        (error as any).statusCode = 400;
        throw error;
      }
    }

    const productStatus =
      newStock === 0 ? ProductStatus.OUT_OF_STOCK : ProductStatus.ACTIVE;

    // Update Product stock
    const updatedProduct = await tx.product.update({
      where: { id: data.productId },
      data: {
        stock: newStock,
        status: productStatus,
      },
    });

    // Create Movement Record
    const movement = await tx.stockMovement.create({
      data: {
        productId: data.productId,
        type: data.type,
        quantity: Math.abs(data.quantity),
        previousStock,
        newStock,
        reason: data.reason || null,
        reference: data.reference || null,
        createdById: data.createdById || null,
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true,
            stock: true,
            unit: true,
            status: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    return {
      movement,
      product: updatedProduct,
    };
  });
}

export async function getStockMovements(params: StockMovementQueryParams = {}) {
  const page = Math.max(Number(params.page) || 1, 1);
  const limit = Math.max(Number(params.limit) || 10, 1);
  const skip = (page - 1) * limit;

  const where: Prisma.StockMovementWhereInput = {};

  if (params.productId) {
    where.productId = params.productId;
  }

  if (params.type) {
    where.type = params.type;
  }

  if (params.startDate || params.endDate) {
    where.createdAt = {};
    if (params.startDate) {
      where.createdAt.gte = new Date(params.startDate);
    }
    if (params.endDate) {
      where.createdAt.lte = new Date(params.endDate);
    }
  }

  const [total, movements] = await Promise.all([
    prisma.stockMovement.count({ where }),
    prisma.stockMovement.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true,
            stock: true,
            unit: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    }),
  ]);

  return {
    movements,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getStockMovementById(id: string) {
  const movement = await prisma.stockMovement.findUnique({
    where: { id },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          sku: true,
          stock: true,
          unit: true,
        },
      },
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
  });

  if (!movement) {
    const error = new Error("Stock movement not found");
    (error as any).statusCode = 404;
    throw error;
  }

  return movement;
}

export async function getProductStockHistory(productId: string) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product) {
    const error = new Error("Product not found");
    (error as any).statusCode = 404;
    throw error;
  }

  const movements = await prisma.stockMovement.findMany({
    where: { productId },
    orderBy: { createdAt: "desc" },
    include: {
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
  });

  return {
    product: {
      id: product.id,
      name: product.name,
      sku: product.sku,
      currentStock: product.stock,
      unit: product.unit,
      status: product.status,
    },
    movements,
  };
}
