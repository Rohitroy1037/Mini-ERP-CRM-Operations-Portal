import { Request, Response, NextFunction } from "express";
import { registerUser, loginUser, getUserById } from "../services/auth.service";
import { AuthenticatedRequest } from "../types/auth.types";

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, email, password, role } = req.body;
    const result = await registerUser({ name, email, password, role });

    res.status(201).json({
      status: "SUCCESS",
      message: "User registered successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Internal server error",
    });
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body;
    const result = await loginUser({ email, password });

    res.status(200).json({
      status: "SUCCESS",
      message: "Logged in successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Internal server error",
    });
  }
}

export async function getMe(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({
        status: "ERROR",
        message: "Unauthorized",
      });
      return;
    }

    const user = await getUserById(req.user.id);

    res.status(200).json({
      status: "SUCCESS",
      message: "User profile fetched successfully",
      data: { user },
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: "ERROR",
      message: error.message || "Internal server error",
    });
  }
}
