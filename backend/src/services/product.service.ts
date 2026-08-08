import { ProductStatus, Prisma } from "@prisma/client";
import prisma from "../config/db";

interface CreateProductInput {
  name: string;
  sku: string;
  description?: string;
  price: number;
  costPrice?: number;
  stock?: number;
  minStockThreshold?: number;
  category?: string;
  unit?: string;
  status?: ProductStatus;
}

interface UpdateProductInput {
  name?: string;
  sku?: string;
  description?: string;
  price?: number;
  costPrice?: number;
  stock?: number;
  minStockThreshold?: number;
  category?: string;
  unit?: string;
  status?: ProductStatus;
}

interface ProductQueryParams {
  search?: string;
  category?: string;
  status?: ProductStatus;
  lowStock?: boolean;
  page?: number;
  limit?: number;
}

export async function createProduct(data: CreateProductInput) {
  const existingSku = await prisma.product.findUnique({
    where: { sku: data.sku.toUpperCase() },
  });

  if (existingSku) {
    const error = new Error(`Product with SKU '${data.sku.toUpperCase()}' already exists`);
    (error as any).statusCode = 409;
    throw error;
  }

  const stock = data.stock ?? 0;
  let status = data.status || ProductStatus.ACTIVE;
  if (stock === 0) {
    status = ProductStatus.OUT_OF_STOCK;
  }

  return await prisma.product.create({
    data: {
      name: data.name,
      sku: data.sku.toUpperCase(),
      description: data.description || null,
      price: data.price,
      costPrice: data.costPrice ?? null,
      stock,
      minStockThreshold: data.minStockThreshold ?? 5,
      category: data.category || null,
      unit: data.unit || "pcs",
      status,
    },
  });
}

export async function getProducts(params: ProductQueryParams = {}) {
  const page = Math.max(Number(params.page) || 1, 1);
  const limit = Math.max(Number(params.limit) || 10, 1);
  const skip = (page - 1) * limit;

  const where: Prisma.ProductWhereInput = {};

  if (params.status) {
    where.status = params.status;
  }

  if (params.category) {
    where.category = { equals: params.category, mode: "insensitive" };
  }

  if (params.search) {
    where.OR = [
      { name: { contains: params.search, mode: "insensitive" } },
      { sku: { contains: params.search, mode: "insensitive" } },
      { category: { contains: params.search, mode: "insensitive" } },
    ];
  }

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const filteredProducts = params.lowStock
    ? products.filter((p) => p.stock <= p.minStockThreshold)
    : products;

  return {
    products: filteredProducts,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getProductById(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
  });

  if (!product) {
    const error = new Error("Product not found");
    (error as any).statusCode = 404;
    throw error;
  }

  return product;
}

export async function updateProduct(id: string, data: UpdateProductInput) {
  await getProductById(id);

  if (data.sku) {
    const existing = await prisma.product.findFirst({
      where: {
        sku: data.sku.toUpperCase(),
        NOT: { id },
      },
    });

    if (existing) {
      const error = new Error(`Product with SKU '${data.sku.toUpperCase()}' already exists`);
      (error as any).statusCode = 409;
      throw error;
    }
  }

  let status = data.status;
  if (data.stock !== undefined) {
    if (data.stock === 0) {
      status = ProductStatus.OUT_OF_STOCK;
    } else if (status === ProductStatus.OUT_OF_STOCK && data.stock > 0) {
      status = ProductStatus.ACTIVE;
    }
  }

  return await prisma.product.update({
    where: { id },
    data: {
      ...data,
      sku: data.sku ? data.sku.toUpperCase() : undefined,
      status,
    },
  });
}

export async function updateProductStock(id: string, quantityChange: number) {
  const product = await getProductById(id);
  const newStock = product.stock + quantityChange;

  if (newStock < 0) {
    const error = new Error(`Insufficient stock for '${product.name}'. Current stock: ${product.stock}, requested reduction: ${Math.abs(quantityChange)}`);
    (error as any).statusCode = 400;
    throw error;
  }

  const status = newStock === 0 ? ProductStatus.OUT_OF_STOCK : ProductStatus.ACTIVE;

  return await prisma.product.update({
    where: { id },
    data: {
      stock: newStock,
      status,
    },
  });
}

export async function deleteProduct(id: string) {
  await getProductById(id);

  return await prisma.product.delete({
    where: { id },
  });
}
