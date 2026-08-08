import { Response, NextFunction } from "express";
import { UserRole } from "@prisma/client";
import { AuthenticatedRequest } from "../types/auth.types";
import { verifyToken } from "../utils/jwt.utils";

export function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      status: "ERROR",
      message: "Authorization token missing or invalid format. Use 'Bearer <token>'",
    });
    return;
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    res.status(401).json({
      status: "ERROR",
      message: "Token not provided",
    });
    return;
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({
      status: "ERROR",
      message: "Invalid or expired token",
    });
    return;
  }
}

export function authorize(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        status: "ERROR",
        message: "Unauthenticated request",
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        status: "ERROR",
        message: `Forbidden: You do not have permission. Required role: [${allowedRoles.join(", ")}]`,
      });
      return;
    }

    next();
  };
}
