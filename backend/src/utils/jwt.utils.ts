import jwt from "jsonwebtoken";
import { AuthTokenPayload } from "../types/auth.types";

const JWT_SECRET: string = process.env.JWT_SECRET || "fallback_secret_key";
const JWT_EXPIRES_IN: string = process.env.JWT_EXPIRES_IN || "7d";

export function generateToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN as any,
  });
}

export function verifyToken(token: string): AuthTokenPayload {
  return jwt.verify(token, JWT_SECRET) as AuthTokenPayload;
}
