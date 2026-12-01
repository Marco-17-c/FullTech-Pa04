import dotenv from "dotenv";
dotenv.config();

export const env = {
  port: Number(process.env.PORT) || 4000,
  mongoUri: process.env.MONGODB_URI || "",
  jwtSecret: process.env.JWT_SECRET || "clave_temporal_desarrollo",
  corsOrigins: (process.env.CORS_ORIGINS || "http://localhost:3000,http://localhost:4200")
    .split(",")
    .map((origin) => origin.trim()),
};