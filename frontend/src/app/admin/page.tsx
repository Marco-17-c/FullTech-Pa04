"use client";

import { useEffect, useState, FormEvent } from "react";
import { Product } from "@/types/product";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:3000/api";

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [category, setCategory] = useState("Periféricos");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadProducts() {
    const res = await fetch(`${API_URL}/products`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setProducts(data);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function resetForm() {
    setEditingId(null);
    setName("");
    setDescription("");
    setPrice("");
    setStock("");
    setCategory("Periféricos");
  }

  function startEdit(product: Product) {
    setError("");
    setMessage("");
    setEditingId(product._id);
    setName(product.name);
    setDescription(product.description || "");
    setPrice(String(product.price));
    setStock(String(product.stock));
    setCategory(product.category || "Periféricos");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");

    const token = localStorage.getItem("token");
    if (!token) {
      setError("Primero inicia sesión en /login con una cuenta admin.");
      return;
    }

    const payload = {
      name,
      description,
      price: Number(price),
      stock: Number(stock),
      category,
    };

    const url = editingId ? `${API_URL}/products/${editingId}` : `${API_URL}/products`;
    const method = editingId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.message || "No se pudo guardar el producto");
      return;
    }

    setMessage(editingId ? "Producto actualizado correctamente." : "Producto creado correctamente.");
    resetForm();
    await loadProducts();
  }

  async function handleDelete(id: string) {
    setError("");
    setMessage("");

    const token = localStorage.getItem("token");
    if (!token) {
      setError("Primero inicia sesión en /login.");
      return;
    }

    const res = await fetch(`${API_URL}/products/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.message || "No se pudo eliminar el producto");
      return;
    }

    if (editingId === id) {
      resetForm();
    }
    setMessage("Producto eliminado.");
    await loadProducts();
  }

  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="mb-6 text-2xl font-bold">Panel Admin — Productos</h1>

      <form onSubmit={handleSubmit} className="mb-8 space-y-4 rounded-lg border p-5">
        <p className="text-sm font-medium text-gray-500">
          {editingId ? "Editando producto seleccionado" : "Nuevo producto"}
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            placeholder="Nombre del producto"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded border px-3 py-2 text-black"
          />
          <input
            type="text"
            placeholder="Categoría"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded border px-3 py-2 text-black"
          />
          <input
            type="number"
            required
            step="0.01"
            placeholder="Precio (S/)"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="rounded border px-3 py-2 text-black"
          />
          <input
            type="number"
            required
            placeholder="Stock"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="rounded border px-3 py-2 text-black"
          />
        </div>

        <input
          type="text"
          placeholder="Descripción"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded border px-3 py-2 text-black"
        />

        {error && <p className="text-sm text-red-600">{error}</p>}
        {message && <p className="text-sm text-green-600">{message}</p>}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
          >
            {editingId ? "Actualizar producto" : "Guardar producto"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded border px-4 py-2 text-sm hover:bg-gray-100"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      <div className="space-y-3">
        {products.map((item) => (
          <div
            key={item._id}
            className="flex items-center justify-between rounded-lg border p-4"
          >
            <div>
              <p className="font-semibold">{item.name}</p>
              <p className="text-sm text-gray-500">
                S/ {item.price} — Stock: {item.stock}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => startEdit(item)}
                className="rounded bg-amber-500 px-3 py-1.5 text-sm text-white hover:bg-amber-600"
              >
                Editar
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item._id)}
                className="rounded bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700"
              >
                Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}