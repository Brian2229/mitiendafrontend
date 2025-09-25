
import TarjetaProductos from "./TarjetaProductos.jsx";

export default function CuadriculaProductos({ productos, onVerDetalle }) {
  if (!productos?.length) return <p>No hay productos (usa el botón Sembrar en Datos o crea productos por API).</p>;
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(260px,1fr))",
      gap: 24,
      background: "#f8fafc",
      borderRadius: 18,
      padding: 24,
      boxShadow: "0 2px 16px #00336611"
    }}>
      {productos.map(p => <TarjetaProductos key={p.id} producto={p} onVerDetalle={onVerDetalle} />)}
    </div>
  );
}
