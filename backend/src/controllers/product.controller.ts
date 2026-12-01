import { Request, Response } from "express";
import { Product } from "../models/Product";

export async function getProducts(_req: Request, res: Response) {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    return res.json(products);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Error al obtener productos" });
  }
}

export async function getProductById(req: Request, res: Response) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }
    return res.json(product);
  } catch {
    return res.status(400).json({ message: "ID de producto inválido" });
  }
}

export async function createProduct(req: Request, res: Response) {
  try {
    const { name, description, price, stock, category, imageUrl } = req.body;

    if (!name || price === undefined || stock === undefined) {
      return res.status(400).json({ message: "Nombre, precio y stock son obligatorios" });
    }

    const product = await Product.create({
      name: String(name).trim(),
      description: description ? String(description).trim() : "",
      price: Number(price),
      stock: Number(stock),
      category: category ? String(category).trim() : "General",
      imageUrl: imageUrl ? String(imageUrl).trim() : "",
    });

    return res.status(201).json(product);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Error al crear producto" });
  }
}

export async function updateProduct(req: Request, res: Response) {
  try {
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    return res.json(updated);
  } catch {
    return res.status(400).json({ message: "Datos o ID de producto inválidos" });
  }
}

export async function deleteProduct(req: Request, res: Response) {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }
    return res.json({ message: "Producto eliminado correctamente" });
  } catch {
    return res.status(400).json({ message: "ID de producto inválido" });
  }
}   