import { CustomerStatus, Prisma } from "@prisma/client";
import prisma from "../config/db";

interface CreateCustomerInput {
  name: string;
  email?: string;
  phone: string;
  company?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  gstin?: string;
  status?: CustomerStatus;
  createdById?: string;
}

interface UpdateCustomerInput {
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  gstin?: string;
  status?: CustomerStatus;
}

interface CustomerQueryParams {
  search?: string;
  status?: CustomerStatus;
  page?: number;
  limit?: number;
}

export async function createCustomer(data: CreateCustomerInput) {
  if (data.email) {
    const existing = await prisma.customer.findUnique({
      where: { email: data.email.toLowerCase() },
    });
    if (existing) {
      const error = new Error("Customer with this email already exists");
      (error as any).statusCode = 409;
      throw error;
    }
  }

  return await prisma.customer.create({
    data: {
      name: data.name,
      email: data.email ? data.email.toLowerCase() : null,
      phone: data.phone,
      company: data.company || null,
      address: data.address || null,
      city: data.city || null,
      state: data.state || null,
      pincode: data.pincode || null,
      gstin: data.gstin || null,
      status: data.status || CustomerStatus.ACTIVE,
      createdById: data.createdById || null,
    },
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
}

export async function getCustomers(params: CustomerQueryParams = {}) {
  const page = Math.max(Number(params.page) || 1, 1);
  const limit = Math.max(Number(params.limit) || 10, 1);
  const skip = (page - 1) * limit;

  const where: Prisma.CustomerWhereInput = {};

  if (params.status) {
    where.status = params.status;
  }

  if (params.search) {
    where.OR = [
      { name: { contains: params.search, mode: "insensitive" } },
      { email: { contains: params.search, mode: "insensitive" } },
      { phone: { contains: params.search, mode: "insensitive" } },
      { company: { contains: params.search, mode: "insensitive" } },
      { city: { contains: params.search, mode: "insensitive" } },
    ];
  }

  const [total, customers] = await Promise.all([
    prisma.customer.count({ where }),
    prisma.customer.findMany({
      where,
      skip,
      take: limit,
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
    }),
  ]);

  return {
    customers,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getCustomerById(id: string) {
  const customer = await prisma.customer.findUnique({
    where: { id },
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

  if (!customer) {
    const error = new Error("Customer not found");
    (error as any).statusCode = 404;
    throw error;
  }

  return customer;
}

export async function updateCustomer(id: string, data: UpdateCustomerInput) {
  await getCustomerById(id);

  if (data.email) {
    const existing = await prisma.customer.findFirst({
      where: {
        email: data.email.toLowerCase(),
        NOT: { id },
      },
    });
    if (existing) {
      const error = new Error("Another customer with this email already exists");
      (error as any).statusCode = 409;
      throw error;
    }
  }

  return await prisma.customer.update({
    where: { id },
    data: {
      ...data,
      email: data.email ? data.email.toLowerCase() : undefined,
    },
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
}

export async function deleteCustomer(id: string) {
  await getCustomerById(id);

  return await prisma.customer.delete({
    where: { id },
  });
}
