"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Product {
  _id: string;
  name: string;
  description?: string;
  price: number;
  stock?: number;
}

interface CartItem {
  product: Product;
  quantity: number;
}

interface OrderItem {
  product?: { name?: string; price?: number } | string;
  name?: string;
  quantity: number;
  price?: number;
}

interface Order {
  _id: string;
  items?: OrderItem[];
  products?: OrderItem[];
  total?: number;
  totalAmount?: number;
  status?: string;
  createdAt?: string;
  user?: { name?: string; email?: string } | string;
}

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [role, setRole] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Campos para crear producto (solo admin)
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");

  // Estado para editar producto (solo admin)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editStock, setEditStock] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${apiUrl}/products`);
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : data.products || []);
    } catch {
      setError("Error al cargar productos");
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async (token: string) => {
    try {
      const res = await fetch(`${apiUrl}/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) return;
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.orders || data.data || [];
      setOrders(list);
    } catch {
      // No bloquea el catálogo si el endpoint de órdenes devuelve error
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedRole = (localStorage.getItem("role") || "cliente").toLowerCase();

    if (!token) {
      router.push("/");
      return;
    }

    setRole(savedRole);
    fetchProducts();
    fetchOrders(token);
  }, [router]);

  const addToCart = (product: Product) => {
    setError("");
    setSuccessMsg("");
    const maxStock = typeof product.stock === "number" ? product.stock : 999;

    if (maxStock <= 0) {
      setError(`"${product.name}" no tiene stock disponible.`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product._id === product._id);
      if (existing) {
        if (existing.quantity >= maxStock) {
          setError(`Solo hay ${maxStock} unidades de "${product.name}".`);
          return prev;
        }
        return prev.map((item) =>
          item.product._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setError("");
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product._id !== productId) return item;
          const maxStock =
            typeof item.product.stock === "number" ? item.product.stock : 999;
          const nextQty = item.quantity + delta;
          if (nextQty > maxStock) {
            setError(`Stock máximo alcanzado (${maxStock}).`);
            return item;
          }
          return { ...item, quantity: nextQty };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product._id !== productId));
  };

  const totalAmount = cart.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setError("");
    setSuccessMsg("");
    setSubmittingOrder(true);

    const token = localStorage.getItem("token") || "";

    try {
      const payload = {
        items: cart.map((item) => ({
          product: item.product._id,
          productId: item.product._id,
          name: item.product.name,
          quantity: item.quantity,
          price: item.product.price,
        })),
        total: totalAmount,
      };

      const res = await fetch(`${apiUrl}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "No se pudo registrar la orden");
        return;
      }

      setCart([]);
      setSuccessMsg("Compra / orden registrada correctamente.");
      fetchProducts();
      fetchOrders(token);
    } catch {
      setError("Error de conexión al enviar la orden");
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(`${apiUrl}/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          description,
          price: Number(price),
          stock: Number(stock || 10),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "No tienes permisos para crear productos");
        return;
      }

      setName("");
      setDescription("");
      setPrice("");
      setStock("");
      setSuccessMsg("Producto creado correctamente.");
      fetchProducts();
    } catch {
      setError("Error de conexión al crear producto");
    }
  };

  const startEditing = (prod: Product) => {
    setError("");
    setSuccessMsg("");
    setEditingId(prod._id);
    setEditName(prod.name);
    setEditDescription(prod.description || "");
    setEditPrice(String(prod.price));
    setEditStock(String(prod.stock ?? 0));
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditName("");
    setEditDescription("");
    setEditPrice("");
    setEditStock("");
  };

  const handleSaveEdit = async (e: React.FormEvent, productId: string) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setSavingEdit(true);

    const token = localStorage.getItem("token") || "";
    const payload = {
      name: editName,
      description: editDescription,
      price: Number(editPrice),
      stock: Number(editStock || 0),
    };

    try {
      let res = await fetch(`${apiUrl}/products/${productId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (res.status === 404 || res.status === 405) {
        res = await fetch(`${apiUrl}/products/${productId}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.message || "No se pudo actualizar el producto");
        return;
      }

      setEditingId(null);
      setCart((prev) => prev.filter((item) => item.product._id !== productId));
      setSuccessMsg("Producto actualizado correctamente.");
      fetchProducts();
    } catch {
      setError("Error de conexión al actualizar el producto");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteProduct = async (productId: string, productName: string) => {
    setError("");
    setSuccessMsg("");
    setDeletingId(productId);

    const token = localStorage.getItem("token") || "";

    try {
      const res = await fetch(`${apiUrl}/products/${productId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.message || "No se pudo eliminar el producto");
        return;
      }

      if (editingId === productId) {
        cancelEditing();
      }
      setCart((prev) => prev.filter((item) => item.product._id !== productId));
      setSuccessMsg(`"${productName}" eliminado correctamente.`);
      fetchProducts();
    } catch {
      setError("Error de conexión al eliminar el producto");
    } finally {
      setDeletingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Encabezado */}
        <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">FullTech - Productos</h1>
            <p className="text-sm text-gray-500">
              Rol activo: <span className="font-semibold uppercase">{role}</span> ·
              Carrito:{" "}
              <span className="font-semibold">
                {cart.reduce((s, i) => s + i.quantity, 0)}
              </span>{" "}
              item(s)
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-4 py-2 rounded font-semibold hover:bg-red-700"
          >
            Cerrar sesión
          </button>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="bg-green-100 border border-green-400 text-green-800 px-4 py-3 rounded mb-4">
            {successMsg}
          </div>
        )}

        {/* Formulario crear producto solo para admin */}
        {role === "admin" && (
          <form
            onSubmit={handleCreateProduct}
            className="bg-white p-6 rounded-lg shadow mb-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-gray-800">Agregar nuevo producto</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Nombre del producto"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border rounded px-3 py-2"
              />
              <input
                type="number"
                placeholder="Precio"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="border rounded px-3 py-2"
              />
              <input
                type="text"
                placeholder="Descripción"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="border rounded px-3 py-2"
              />
              <input
                type="number"
                placeholder="Stock"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="border rounded px-3 py-2"
              />
            </div>
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded font-semibold hover:bg-blue-700"
            >
              Guardar producto
            </button>
          </form>
        )}

        {/* Catálogo + Carrito */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {loading ? (
              <p className="text-center text-gray-600">Cargando catálogo...</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {products.map((prod) => {
                  const outOfStock = (prod.stock ?? 0) <= 0;
                  const isEditing = editingId === prod._id;

                  return (
                    <div
                      key={prod._id}
                      className="bg-white p-4 rounded-lg shadow flex flex-col justify-between"
                    >
                      {role === "admin" && isEditing ? (
                        <form
                          onSubmit={(e) => handleSaveEdit(e, prod._id)}
                          className="space-y-3"
                        >
                          <p className="text-sm font-bold text-gray-800">
                            Editando producto
                          </p>
                          <input
                            type="text"
                            required
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            placeholder="Nombre"
                            className="w-full border rounded px-3 py-1.5 text-sm"
                          />
                          <input
                            type="text"
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            placeholder="Descripción"
                            className="w-full border rounded px-3 py-1.5 text-sm"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="number"
                              required
                              value={editPrice}
                              onChange={(e) => setEditPrice(e.target.value)}
                              placeholder="Precio"
                              className="w-full border rounded px-3 py-1.5 text-sm"
                            />
                            <input
                              type="number"
                              required
                              value={editStock}
                              onChange={(e) => setEditStock(e.target.value)}
                              placeholder="Stock"
                              className="w-full border rounded px-3 py-1.5 text-sm"
                            />
                          </div>
                          <div className="flex gap-2 pt-1">
                            <button
                              type="submit"
                              disabled={savingEdit}
                              className="flex-1 bg-green-600 text-white py-1.5 rounded text-sm font-semibold hover:bg-green-700 disabled:opacity-50"
                            >
                              {savingEdit ? "Guardando..." : "Guardar"}
                            </button>
                            <button
                              type="button"
                              onClick={cancelEditing}
                              className="flex-1 bg-gray-200 text-gray-800 py-1.5 rounded text-sm font-semibold hover:bg-gray-300"
                            >
                              Cancelar
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div>
                            <h3 className="font-bold text-lg text-gray-800">
                              {prod.name}
                            </h3>
                            <p className="text-gray-600 text-sm mt-1">
                              {prod.description || "Sin descripción"}
                            </p>
                            <p className="text-blue-600 font-bold text-xl mt-3">
                              S/ {prod.price}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              Stock: {prod.stock ?? 0}
                            </p>
                          </div>

                          <div className="mt-4 space-y-2">
                            <button
                              type="button"
                              disabled={outOfStock}
                              onClick={() => addToCart(prod)}
                              className="w-full bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                            >
                              {outOfStock ? "Sin stock" : "Agregar al carrito"}
                            </button>

                            {role === "admin" && (
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  type="button"
                                  onClick={() => startEditing(prod)}
                                  className="bg-amber-500 text-white py-1.5 rounded text-sm font-semibold hover:bg-amber-600"
                                >
                                  Editar
                                </button>
                                <button
                                  type="button"
                                  disabled={deletingId === prod._id}
                                  onClick={() =>
                                    handleDeleteProduct(prod._id, prod.name)
                                  }
                                  className="bg-red-600 text-white py-1.5 rounded text-sm font-semibold hover:bg-red-700 disabled:opacity-50"
                                >
                                  {deletingId === prod._id
                                    ? "Eliminando..."
                                    : "Eliminar"}
                                </button>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Panel lateral de Carrito */}
          <div className="bg-white p-5 rounded-lg shadow h-fit">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Carrito de compras</h2>

            {cart.length === 0 ? (
              <p className="text-sm text-gray-500">Tu carrito está vacío.</p>
            ) : (
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.product._id}
                    className="border-b pb-3 flex justify-between items-center gap-2"
                  >
                    <div>
                      <p className="font-semibold text-gray-800 text-sm">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        S/ {item.product.price} c/u
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.product._id, -1)}
                        className="px-2 py-1 bg-gray-200 rounded text-sm font-bold"
                      >
                        -
                      </button>
                      <span className="px-2 text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.product._id, 1)}
                        className="px-2 py-1 bg-gray-200 rounded text-sm font-bold"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product._id)}
                        className="ml-1 text-red-600 text-xs font-semibold"
                      >
                        Quitar
                      </button>
                    </div>
                  </div>
                ))}

                <div className="pt-2 flex justify-between items-center font-bold text-gray-800">
                  <span>Total:</span>
                  <span className="text-lg text-blue-600">S/ {totalAmount}</span>
                </div>

                <button
                  type="button"
                  disabled={submittingOrder}
                  onClick={handleCheckout}
                  className="w-full mt-2 bg-green-600 text-white py-2 rounded font-semibold hover:bg-green-700 disabled:opacity-50"
                >
                  {submittingOrder ? "Procesando..." : "Finalizar compra"}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sección Historial de Órdenes */}
        <div className="bg-white p-6 rounded-lg shadow mt-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            {role === "admin" ? "Órdenes registradas" : "Mis Órdenes"}
          </h2>

          {loadingOrders ? (
            <p className="text-sm text-gray-500">Cargando órdenes...</p>
          ) : orders.length === 0 ? (
            <p className="text-sm text-gray-500">
              Aún no hay órdenes registradas.
            </p>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const orderItems = order.items || order.products || [];
                const orderTotal = order.total ?? order.totalAmount ?? 0;
                return (
                  <div
                    key={order._id}
                    className="border rounded-lg p-4 flex flex-col md:flex-row md:justify-between md:items-center gap-3"
                  >
                    <div>
                      <p className="text-xs text-gray-400">
                        Orden #{order._id.slice(-6).toUpperCase()}
                        {order.createdAt &&
                          ` · ${new Date(order.createdAt).toLocaleString()}`}
                      </p>
                      <ul className="mt-1 text-sm text-gray-700 list-disc list-inside">
                        {orderItems.map((it, idx) => {
                          const prodName =
                            typeof it.product === "object" && it.product?.name
                              ? it.product.name
                              : it.name || "Producto";
                          return (
                            <li key={idx}>
                              {prodName} x{it.quantity}
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    <div className="text-left md:text-right">
                      <span className="inline-block px-2 py-1 text-xs font-semibold rounded bg-blue-100 text-blue-800 uppercase">
                        {order.status || "completada"}
                      </span>
                      <p className="text-lg font-bold text-gray-800 mt-1">
                        Total: S/ {orderTotal}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}