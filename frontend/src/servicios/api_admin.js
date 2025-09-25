// src/servicios/api.js (extensión para admin)
import {
  listProducts,
  createProduct,
  seed,
  ventasTop,
  ventasSerie,
  ventasResumen,
  crearPedido
} from "./api.js";

export const deleteProduct = (id) =>
  fetch(`${import.meta.env?.VITE_API_URL || "http://127.0.0.1:5001/api"}/productos/${id}`, {
    method: "DELETE",
    headers: { Accept: "application/json" }
  }).then(async r => {
    const t = await r.text();
    if (!r.ok) throw new Error(t);
    return t ? JSON.parse(t) : null;
  });

export const updateProduct = (id, body) =>
  fetch(`${import.meta.env?.VITE_API_URL || "http://127.0.0.1:5001/api"}/productos/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body)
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
  crearPedido
};
