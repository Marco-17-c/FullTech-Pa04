import { Router } from "express";
import { verifyToken, authorizeRoles } from "../middleware/auth.middleware";
import {
  createOrder,
  listOrders,
  getOrderById,
  updateOrderStatus,
} from "../controllers/orderController";

const router = Router();

router.post("/", verifyToken, createOrder);
router.get("/", verifyToken, listOrders);
router.get("/:id", verifyToken, getOrderById);
router.patch("/:id/status", verifyToken, authorizeRoles("admin"), updateOrderStatus);
router.put("/:id/status", verifyToken, authorizeRoles("admin"), updateOrderStatus);

export default router;