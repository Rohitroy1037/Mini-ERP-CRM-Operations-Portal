import { Request } from "express";
import { UserRole } from "@prisma/client";

export interface AuthTokenPayload {
  id: string;
  email: string;
  role: UserRole;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthTokenPayload;
}
