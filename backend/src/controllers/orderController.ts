import { Request, Response } from "express";
import Order from "../models/Order";
import { Product } from "../models/Product";

interface CreateOrderBody {
  items: { productId: string; quantity: number }[];
}

export async function createOrder(req: Request, res: Response) {
  try {
    const { items } = req.body as CreateOrderBody;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "El pedido debe incluir al menos un producto" });
    }

    let total = 0;
    const resolvedItems = [];

    for (const entry of items) {
      const product = await Product.findById(entry.productId);
      if (!product) {
        return res.status(404).json({ message: `Producto no encontrado: ${entry.productId}` });
      }
      if (entry.quantity <= 0 || product.stock < entry.quantity) {
        return res
          .status(400)
          .json({ message: `Stock insuficiente para ${product.name} (disponible: ${product.stock})` });
      }

      product.stock -= entry.quantity;
      await product.save();

      total += product.price * entry.quantity;
      resolvedItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: entry.quantity,
      });
    }

    const userId =
      (req as Request & { user?: { id?: string; _id?: string } }).user?.id ||
      (req as Request & { user?: { id?: string; _id?: string } }).user?._id;

    const order = await Order.create({
      user: userId,
      items: resolvedItems,
      total,
      status: "confirmado",
    });

    return res.status(201).json(order);
  } catch {
    return res.status(500).json({ message: "Error al registrar el pedido" });
  }
}

export async function listOrders(_req: Request, res: Response) {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    return res.json(orders);
  } catch {
    return res.status(500).json({ message: "Error al obtener los pedidos" });
  }
}

export async function getOrderById(req: Request, res: Response) {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Pedido no encontrado" });
    }
    return res.json(order);
  } catch {
    return res.status(400).json({ message: "ID de pedido inválido" });
  }
}

export async function updateOrderStatus(req: Request, res: Response) {
  try {
    const { status } = req.body as { status?: string };
    if (!status || !String(status).trim()) {
      return res.status(400).json({ message: "El estado del pedido es obligatorio" });
    }

    const updated = await Order.findByIdAndUpdate(
      req.params.id,
      { status: String(status).trim() },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Pedido no encontrado" });
    }

    return res.json(updated);
  } catch {
    return res.status(400).json({ message: "Error al actualizar el estado del pedido" });
  }
}