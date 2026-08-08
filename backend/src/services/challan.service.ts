import { ChallanStatus, StockMovementType, ProductStatus, Prisma } from "@prisma/client";
import prisma from "../config/db";

interface ChallanItemInput {
  productId: string;
  quantity: number;
  unitPrice?: number;
}

interface CreateChallanInput {
  customerId: string;
  items: ChallanItemInput[];
  dispatchDate?: string;
  notes?: string;
  status?: ChallanStatus;
  createdById?: string;
}

interface UpdateChallanInput {
  customerId?: string;
  items?: ChallanItemInput[];
  dispatchDate?: string;
  notes?: string;
}

interface ChallanQueryParams {
  search?: string;
  customerId?: string;
  status?: ChallanStatus;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

/**
 * Auto-generate next sequential Challan number: CH-YYYYMM-XXXX
 */
export async function generateNextChallanNumber(): Promise<string> {
  const now = new Date();
  const yearMonth = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
  const prefix = `CH-${yearMonth}-`;

  const latestChallan = await prisma.challan.findFirst({
    where: {
      challanNumber: { startsWith: prefix },
    },
    orderBy: { challanNumber: "desc" },
  });

  let nextSequence = 1;
  if (latestChallan) {
    const parts = latestChallan.challanNumber.split("-");
    const lastSeq = parseInt(parts[2], 10);
    if (!isNaN(lastSeq)) {
      nextSequence = lastSeq + 1;
    }
  }

  return `${prefix}${String(nextSequence).padStart(4, "0")}`;
}

export async function createChallan(data: CreateChallanInput) {
  if (!data.items || data.items.length === 0) {
    const error = new Error("Challan must contain at least one product item");
    (error as any).statusCode = 400;
    throw error;
  }

  // Validate customer exists
  const customer = await prisma.customer.findUnique({
    where: { id: data.customerId },
  });
  if (!customer) {
    const error = new Error("Customer not found");
    (error as any).statusCode = 404;
    throw error;
  }

  const requestedStatus = data.status || ChallanStatus.DRAFT;

  return await prisma.$transaction(async (tx) => {
    // 1. Fetch products and prepare snapshots & calculations
    const preparedItems: {
      productId: string;
      productName: string;
      productSku: string;
      unitPrice: number;
      quantity: number;
      total: number;
    }[] = [];

    let totalAmount = 0;

    for (const item of data.items) {
      if (item.quantity <= 0) {
        const error = new Error("Item quantity must be greater than 0");
        (error as any).statusCode = 400;
        throw error;
      }

      const product = await tx.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        const error = new Error(`Product with ID '${item.productId}' not found`);
        (error as any).statusCode = 404;
        throw error;
      }

      // Check stock if creating directly as CONFIRMED
      if (requestedStatus === ChallanStatus.CONFIRMED) {
        if (product.stock < item.quantity) {
          const error = new Error(
            `Insufficient stock for '${product.name}'. Available: ${product.stock}, Requested: ${item.quantity}`
          );
          (error as any).statusCode = 400;
          throw error;
        }
      }

      const unitPrice = item.unitPrice !== undefined ? Number(item.unitPrice) : product.price;
      const itemTotal = unitPrice * item.quantity;
      totalAmount += itemTotal;

      // Product snapshot at time of challan creation
      preparedItems.push({
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        unitPrice,
        quantity: item.quantity,
        total: itemTotal,
      });
    }

    const challanNumber = await generateNextChallanNumber();

    // 2. If CONFIRMED immediately, deduct stock and record stock movements
    if (requestedStatus === ChallanStatus.CONFIRMED) {
      for (const item of preparedItems) {
        const product = (await tx.product.findUnique({
          where: { id: item.productId },
        }))!;

        const newStock = product.stock - item.quantity;
        const newStatus = newStock === 0 ? ProductStatus.OUT_OF_STOCK : ProductStatus.ACTIVE;

        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: newStock,
            status: newStatus,
          },
        });

        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            type: StockMovementType.OUT,
            quantity: item.quantity,
            previousStock: product.stock,
            newStock,
            reason: `Sales Challan Confirmation (${challanNumber})`,
            reference: challanNumber,
            createdById: data.createdById || null,
          },
        });
      }
    }

    // 3. Create the Challan with snapshot items
    const challan = await tx.challan.create({
      data: {
        challanNumber,
        customerId: data.customerId,
        status: requestedStatus,
        dispatchDate: data.dispatchDate ? new Date(data.dispatchDate) : null,
        notes: data.notes || null,
        totalAmount,
        createdById: data.createdById || null,
        items: {
          create: preparedItems,
        },
      },
      include: {
        customer: true,
        items: {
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

    return challan;
  });
}

/**
 * Confirm a DRAFT Challan - Validates stock, deducts inventory, creates stock movements atomically
 */
export async function confirmChallan(challanId: string, confirmedById?: string) {
  return await prisma.$transaction(async (tx) => {
    const challan = await tx.challan.findUnique({
      where: { id: challanId },
      include: {
        items: true,
        customer: true,
      },
    });

    if (!challan) {
      const error = new Error("Challan not found");
      (error as any).statusCode = 404;
      throw error;
    }

    if (challan.status === ChallanStatus.CONFIRMED) {
      const error = new Error(`Challan '${challan.challanNumber}' is already confirmed`);
      (error as any).statusCode = 400;
      throw error;
    }

    if (challan.status === ChallanStatus.CANCELLED) {
      const error = new Error(`Cannot confirm cancelled Challan '${challan.challanNumber}'`);
      (error as any).statusCode = 400;
      throw error;
    }

    // Step 1: Pre-validation of stock for ALL items before deducting any stock (Atomic check)
    for (const item of challan.items) {
      const product = await tx.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        const error = new Error(`Product '${item.productName}' (${item.productSku}) no longer exists`);
        (error as any).statusCode = 404;
        throw error;
      }

      if (product.stock < item.quantity) {
        const error = new Error(
          `Insufficient stock for '${item.productName}' (${item.productSku}). Available: ${product.stock}, Required: ${item.quantity}. Challan confirmation aborted.`
        );
        (error as any).statusCode = 400;
        throw error;
      }
    }

    // Step 2: Deduct stock and log stock movements
    for (const item of challan.items) {
      const product = (await tx.product.findUnique({
        where: { id: item.productId },
      }))!;

      const previousStock = product.stock;
      const newStock = previousStock - item.quantity;
      const newStatus = newStock === 0 ? ProductStatus.OUT_OF_STOCK : ProductStatus.ACTIVE;

      await tx.product.update({
        where: { id: item.productId },
        data: {
          stock: newStock,
          status: newStatus,
        },
      });

      await tx.stockMovement.create({
        data: {
          productId: item.productId,
          type: StockMovementType.OUT,
          quantity: item.quantity,
          previousStock,
          newStock,
          reason: `Sales Challan Confirmation (${challan.challanNumber})`,
          reference: challan.challanNumber,
          createdById: confirmedById || null,
        },
      });
    }

    // Step 3: Update Challan status to CONFIRMED
    const updatedChallan = await tx.challan.update({
      where: { id: challanId },
      data: {
        status: ChallanStatus.CONFIRMED,
        dispatchDate: challan.dispatchDate || new Date(),
      },
      include: {
        customer: true,
        items: {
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

    return updatedChallan;
  });
}

export async function getChallans(params: ChallanQueryParams = {}) {
  const page = Math.max(Number(params.page) || 1, 1);
  const limit = Math.max(Number(params.limit) || 10, 1);
  const skip = (page - 1) * limit;

  const where: Prisma.ChallanWhereInput = {};

  if (params.status) {
    where.status = params.status;
  }

  if (params.customerId) {
    where.customerId = params.customerId;
  }

  if (params.search) {
    where.OR = [
      { challanNumber: { contains: params.search, mode: "insensitive" } },
      { customer: { name: { contains: params.search, mode: "insensitive" } } },
      { customer: { company: { contains: params.search, mode: "insensitive" } } },
    ];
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

  const [total, challans] = await Promise.all([
    prisma.challan.count({ where }),
    prisma.challan.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            company: true,
            phone: true,
            email: true,
          },
        },
        items: true,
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
    challans,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getChallanById(id: string) {
  const challan = await prisma.challan.findUnique({
    where: { id },
    include: {
      customer: true,
      items: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              sku: true,
              stock: true,
              unit: true,
              price: true,
            },
          },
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

  if (!challan) {
    const error = new Error("Challan not found");
    (error as any).statusCode = 404;
    throw error;
  }

  return challan;
}

export async function updateChallan(id: string, data: UpdateChallanInput) {
  const existing = await getChallanById(id);

  if (existing.status !== ChallanStatus.DRAFT) {
    const error = new Error(`Cannot modify Challan with status '${existing.status}'. Only DRAFT challans can be edited.`);
    (error as any).statusCode = 400;
    throw error;
  }

  return await prisma.$transaction(async (tx) => {
    let totalAmount = existing.totalAmount;

    // If updating items in draft
    if (data.items && data.items.length > 0) {
      await tx.challanItem.deleteMany({ where: { challanId: id } });

      const preparedItems: {
        challanId: string;
        productId: string;
        productName: string;
        productSku: string;
        unitPrice: number;
        quantity: number;
        total: number;
      }[] = [];

      totalAmount = 0;

      for (const item of data.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });

        if (!product) {
          const error = new Error(`Product with ID '${item.productId}' not found`);
          (error as any).statusCode = 404;
          throw error;
        }

        const unitPrice = item.unitPrice !== undefined ? Number(item.unitPrice) : product.price;
        const itemTotal = unitPrice * item.quantity;
        totalAmount += itemTotal;

        preparedItems.push({
          challanId: id,
          productId: product.id,
          productName: product.name,
          productSku: product.sku,
          unitPrice,
          quantity: item.quantity,
          total: itemTotal,
        });
      }

      await tx.challanItem.createMany({
        data: preparedItems,
      });
    }

    return await tx.challan.update({
      where: { id },
      data: {
        customerId: data.customerId || undefined,
        dispatchDate: data.dispatchDate ? new Date(data.dispatchDate) : undefined,
        notes: data.notes !== undefined ? data.notes : undefined,
        totalAmount,
      },
      include: {
        customer: true,
        items: true,
      },
    });
  });
}

export async function deleteChallan(id: string) {
  const existing = await getChallanById(id);

  if (existing.status === ChallanStatus.CONFIRMED) {
    const error = new Error("Confirmed Challan cannot be deleted because stock has already been dispatched. Cancel it instead.");
    (error as any).statusCode = 400;
    throw error;
  }

  return await prisma.challan.delete({
    where: { id },
  });
}
