"use client";

export default function AddToCartButton({ productId }: { productId?: string }) {
  function handleAdd() {
    if (!productId) return;
    const raw = localStorage.getItem("cart") || "[]";
    const items = JSON.parse(raw);
    items.push(productId);
    localStorage.setItem("cart", JSON.stringify(items));
  }

  return (
    <button
      type="button"
      onClick={handleAdd}
      className="px-3 py-1.5 rounded bg-blue-600 text-white text-sm hover:bg-blue-700"
    >
      Agregar al carrito
    </button>
  );
}