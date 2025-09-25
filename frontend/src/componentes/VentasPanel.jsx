import { useEffect, useState } from "react";

export default function VentasPanel() {
  const [ventas, setVentas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchVentas() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/pedidos", { headers: { Accept: "application/json" } });
        if (!res.ok) throw new Error("Error al obtener ventas");
        const data = await res.json();
        setVentas(data || []);
      } catch (e) {
        setError(e.message || "Error desconocido");
      } finally {
        setLoading(false);
      }
    }
    fetchVentas();
  }, []);

  return (
    <section style={{ maxWidth: 1100, margin: "24px auto", padding: 16 }}>
      <h2>Ventas realizadas</h2>
      {loading && <p>Cargando ventas...</p>}
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      {ventas.length === 0 && !loading && <p>No hay ventas registradas.</p>}
      {ventas.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
          {ventas.map((v) => {
            const totalVenta = v.items?.reduce((s, it) => s + ((it.cantidad || it.qty || 0) * (it.precio_unitario || it.precio || 0)), 0) || 0;
            return (
              <div key={v.id} style={{ background: "#fff", borderRadius: 12, boxShadow: "0 2px 12px #00336611", padding: 24 }}>
                <h3 style={{ margin: 0, color: "#0050b3" }}>Pedido #{v.id}</h3>
                <div style={{ marginBottom: 8 }}>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: 16 }}>
                    <li><b>Cliente:</b> {v.nombre}</li>
                    <li><b>Cédula:</b> {v.cedula}</li>
                    <li><b>Correo:</b> {v.correo}</li>
                  </ul>
                </div>
                <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 12 }}>
                  <thead style={{ background: "#ffa726" }}>
                    <tr>
                      <th>Producto</th>
                      <th>Cantidad</th>
                      <th>Precio unitario</th>
                      <th>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {v.items?.map((it, idx) => (
                      <tr key={it.id || idx} style={{ borderBottom: "1px solid #eee" }}>
                        <td>{it.titulo}</td>
                        <td>{it.cantidad ?? it.qty}</td>
                        <td>${new Intl.NumberFormat("es-CO").format(it.precio_unitario ?? it.precio ?? 0)}</td>
                        <td>${new Intl.NumberFormat("es-CO").format((it.cantidad ?? it.qty ?? 0) * (it.precio_unitario ?? it.precio ?? 0))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div style={{ fontWeight: 700, fontSize: 18, textAlign: "right" }}>
                  Total venta: ${new Intl.NumberFormat("es-CO").format(totalVenta)}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <div style={{ marginTop: 32, fontWeight: 700, fontSize: 20 }}>
        Total de ventas: ${new Intl.NumberFormat("es-CO").format(
          ventas.reduce((acc, v) => acc + (v.items?.reduce((s, it) => s + ((it.cantidad || it.qty || 0) * (it.precio_unitario || it.precio || 0)), 0) || 0), 0)
        )}
      </div>
    </section>
  );
}
