import express, { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import productRoutes from "./routes/product.routes";
import orderRoutes from "./routes/orderRoutes";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "0.0.0.0";
const MONGO_URI =
  process.env.MONGO_URI ||
  process.env.MONGODB_URI ||
  "mongodb://127.0.0.1:27017/fulltech";

const allowedOrigins = (
  process.env.FRONTEND_URLS ||
  "http://localhost:3005,http://127.0.0.1:3005,http://localhost:3001,http://127.0.0.1:3001,http://localhost:4200,http://127.0.0.1:4200"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origen no permitido por CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.use(express.json());

for (const routePath of ["./routes/auth.routes", "./routes/authRoutes"]) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const authMod = require(routePath);
    const authRouter = authMod?.default || authMod;
    if (authRouter) {
      app.use("/api/auth", authRouter);
      break;
    }
  } catch {
    // Continúa si el archivo no existe con ese nombre
  }
}

app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

app.get("/", (_req: Request, res: Response) => {
  res.json({ status: "ok", service: "FullTech API" });
});

app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  res.status(err?.status || 500).json({
    message: err?.message || "Error interno del servidor",
  });
});

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Conectado a MongoDB");
  } catch (err: any) {
    console.error("Error conectando a MongoDB:", err?.message || err);
  }

  app.listen(PORT, HOST, () => {
    console.log(`Servidor corriendo en http://${HOST}:${PORT}`);
  });
}

startServer();

export default app;