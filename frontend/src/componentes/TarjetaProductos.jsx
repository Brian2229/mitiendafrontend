import { useCart } from "../context/CartContext.jsx";
import { useState } from "react";

export default function TarjetaProductos({ producto, onVerDetalle }) {
  const { add } = useCart();
  const [hover, setHover] = useState(false);
  const [agregado, setAgregado] = useState(false);

  function handleAdd() {
    add({ ...producto, qty: 1 });
    setAgregado(true);
    setTimeout(() => setAgregado(false), 1200);
  }

  return (
    <article
      style={{
        border: hover ? "2px solid #0050b3" : "1px solid #eee",
        borderRadius: 12,
        padding: 16,
        display: "grid",
        gap: 12,
        boxShadow: hover ? "0 4px 24px #0050b344" : "0 2px 12px #e0e7ef33",
        transition: "all .2s"
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <h4 style={{ margin:0, fontSize: "1.3rem", color: "#003366" }}>{producto.titulo}</h4>
      <img src={producto.imagen} alt={producto.titulo} style={{ width: "100%", maxHeight: 120, objectFit: "contain", background: "#f4f8ff", borderRadius:8 }} />
      <div style={{ opacity:.8, fontSize:18, fontWeight:600 }}>${new Intl.NumberFormat("es-CO").format(producto.precio)}</div>
      <button
        onClick={handleAdd}
        style={{
          background: agregado ? "#16a34a" : hover ? "#003366" : "#0050b3",
          color: agregado ? "#fff" : "#fff",
          border: "none",
          padding: "12px 0",
          borderRadius: 8,
          fontSize: 18,
          fontWeight: 700,
          marginBottom: 6,
          cursor: "pointer",
          boxShadow: agregado ? "0 0 0 3px #16a34a55" : hover ? "0 2px 8px #0050b344" : undefined,
          transition: "all .2s"
        }}
        disabled={agregado}
      >
        {agregado ? "¡Agregado!" : "Agregar al carrito"}
      </button>
      <button
        onClick={() => onVerDetalle?.(producto)}
        style={{
          background: hover ? "#ffa726" : "#003366",
          color: hover ? "#222" : "#fff",
          border: "none",
          padding: "10px 0",
          borderRadius: 8,
          fontSize: 16,
          fontWeight: 600,
          cursor: "pointer",
          boxShadow: hover ? "0 2px 8px #ffa72644" : undefined,
          transition: "all .2s"
        }}
      >
        Ver detalles
      </button>
    </article>
  );
}
