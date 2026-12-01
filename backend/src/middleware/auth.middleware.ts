import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const getSecret = () => process.env.JWT_SECRET || "fulltech_secret_key";

export interface JwtUserPayload {
  id: string;
  role: "admin" | "cliente";
  email?: string;
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || req.headers["x-access-token"] || "";
  const rawToken = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  const token = rawToken.startsWith("Bearer ") ? rawToken.slice(7).trim() : rawToken.trim();

  if (!token) {
    return res.status(401).json({ message: "Token de autenticación requerido" });
  }

  try {
    const decoded = jwt.verify(token, getSecret()) as JwtUserPayload;
    (req as Request & { user?: JwtUserPayload }).user = decoded;
    return next();
  } catch {
    return res.status(401).json({ message: "Token inválido o expirado" });
  }
}

export function authorizeRoles(...allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as Request & { user?: JwtUserPayload }).user;

    if (!user) {
      return res.status(401).json({ message: "No autenticado" });
    }

    if (!allowedRoles.includes(user.role)) {
      return res.status(403).json({ message: "No tienes permisos para esta acción" });
    }

    return next();
  };
}

export const authenticate = authMiddleware;
export const verifyToken = authMiddleware;
export const authenticateToken = authMiddleware;
export const protect = authMiddleware;
export default authMiddleware;