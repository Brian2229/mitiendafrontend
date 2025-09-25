// src/servicios/api_admin.js (extensión para pedidos)
import {
  listProducts,
  createProduct,
  seed,
  ventasTop,
  ventasSerie,
  ventasResumen,
  crearPedido,
  deleteProduct,
  updateProduct
} from "./api_admin.js";

export const listPedidos = () =>
  fetch(`${import.meta.env?.VITE_API_URL || "http://127.0.0.1:5001/api"}/pedidos`, {
    headers: { Accept: "application/json" }
  }).then(async r => {
    const t = await r.text();
    if (!r.ok) throw new Error(t);
    return t ? JSON.parse(t) : null;
  });

export const updatePedido = (id, estado) =>
  fetch(`${import.meta.env?.VITE_API_URL || "http://127.0.0.1:5001/api"}/pedidos/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ estado })
  }).then(async r => {
    const t = await r.text();
    if (!r.ok) throw new Error(t);
    return t ? JSON.parse(t) : null;
  });

export {
  listProducts,
  createProduct,
  seed,
  ventasTop,
  ventasSerie,
  ventasResumen,
  crearPedido,
  deleteProduct,
  updateProduct
};
