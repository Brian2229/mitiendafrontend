import React, { useState, useEffect } from "react";
import MetricasPersonalizadas from "./componentes/MetricasPersonalizadas.jsx";
import Encabezado from "./componentes/Encabezado.jsx";
import CuadriculaProductos from "./componentes/CuadriculaProductos.jsx";
import BannerPromo from "./componentes/BannerPromo.jsx";
import FiltrosTienda from "./componentes/FiltrosTienda.jsx";
import CarritoPanel from "./componentes/CarritoPanel.jsx";
import LiveDashboard from "./componentes/LiveDashboard.jsx";
import VentasPanel from "./componentes/VentasPanel.jsx";

import { listProducts, seed, createProduct } from "./servicios/api.js";
import DetallesProducto from "./componentes/DetallesProducto.jsx";
import LoginRegistro from "./componentes/LoginRegistro.jsx";
import AdminPanel from "./componentes/AdminPanel.jsx";
import FormularioVenta from "./componentes/FormularioVenta.jsx";
import { useCart } from "./context/CartContext.jsx";
import { useTheme } from "./context/ThemeContext.jsx";

export default function App() {
  const [vista, setVista] = useState("catalogo"); // "catalogo" | "datos" | "ventas" | "checkout"
  const [productos, setProductos] = useState([]);
  const [productoDetalle, setProductoDetalle] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [marca, setMarca] = useState("");
  const [precio, setPrecio] = useState("");
  const [pagina, setPagina] = useState(1);
  const porPagina = 8;
  const { items, clear, total } = useCart();
  const [ventaEnCurso, setVentaEnCurso] = useState(false);
  const { theme } = useTheme();

  async function cargar() {
    try {
      let ps = await listProducts();
      // Elimina el autoseed de productos por defecto
      setProductos(ps);
    } catch {}
  }
  useEffect(() => { cargar(); }, []);

  useEffect(() => {
    document.body.classList.toggle("dark-theme", theme === "dark");
    document.body.classList.toggle("light-theme", theme === "light");
  }, [theme]);

  // Vista de administración solo para admin
  if (vista === "admin") {
    return (
      <div style={{ maxWidth: 1100, margin:"24px auto", padding:16, fontFamily:"system-ui,sans-serif" }}>
        <Encabezado
          vista={vista}
          onGoCatalogo={() => setVista("catalogo")}
          onGoDatos={() => setVista("datos")}
          onGoVentas={() => setVista("ventas")}
          onGoCheckout={() => setVista("checkout")}
          onGoAdmin={() => setVista("admin")}
        />
        <AdminPanel />
      </div>
    );
  }
  // Vista normal para todos (catálogo, ventas, etc)
  return (
    <div style={{ maxWidth: 1100, margin:"24px auto", padding:16, fontFamily:"system-ui,sans-serif" }}>
      <Encabezado
        vista={vista}
        onGoCatalogo={() => setVista("catalogo")}
        onGoDatos={() => setVista("datos")}
        onGoVentas={() => setVista("ventas")}
        onGoCheckout={() => setVista("checkout")}
        onGoAdmin={() => setVista("admin")}
      />
      {vista === "catalogo" && (
        <>
          {/* Botón para ir al panel de administración */}
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
            <button onClick={() => setVista("admin")}
              style={{ background: "#0050b3", color: "#fff", border: "none", borderRadius: 6, padding: "8px 18px", fontWeight: 700, cursor: "pointer", boxShadow: "0 1px 6px #00336622" }}>
              Ir a Admin
            </button>
          </div>
          <BannerPromo />
          <FiltrosTienda
            onBuscar={txt => { setBusqueda(txt); setPagina(1); }}
            onFiltrarMarca={m => { setMarca(m); setPagina(1); }}
            onFiltrarPrecio={p => { setPrecio(p); setPagina(1); }}
          />
          <CuadriculaProductos
            productos={productos
              .filter(p =>
                (!busqueda || p.titulo.toLowerCase().includes(busqueda.toLowerCase())) &&
                (!marca || p.titulo.toLowerCase().includes(marca.toLowerCase())) &&
                (!precio || 
                  (precio === "1" && p.precio < 10000000) ||
                  (precio === "2" && p.precio >= 10000000 && p.precio <= 30000000) ||
                  (precio === "3" && p.precio > 30000000 && p.precio <= 60000000) ||
                  (precio === "4" && p.precio > 60000000)
                )
              )
              .slice((pagina-1)*porPagina, pagina*porPagina)
            }
            onVerDetalle={setProductoDetalle}
          />
          {/* Paginación */}
          <div style={{ display: "flex", justifyContent: "center", gap: 8, margin: "18px 0" }}>
            {Array.from({length: Math.ceil(productos.filter(p =>
              (!busqueda || p.titulo.toLowerCase().includes(busqueda.toLowerCase())) &&
              (!marca || p.titulo.toLowerCase().includes(marca.toLowerCase())) &&
              (!precio || 
                (precio === "1" && p.precio < 10000000) ||
                (precio === "2" && p.precio >= 10000000 && p.precio <= 30000000) ||
                (precio === "3" && p.precio > 30000000 && p.precio <= 60000000) ||
                (precio === "4" && p.precio > 60000000)
              )
            ).length/porPagina) }, (_,i) => (
              <button key={i} onClick={()=>setPagina(i+1)} style={{
                background: pagina===i+1 ? "#0050b3" : "#eee",
                color: pagina===i+1 ? "#fff" : "#222",
                border: "none",
                borderRadius: 6,
                padding: "6px 14px",
                fontWeight: 700,
                cursor: "pointer"
              }}>{i+1}</button>
            ))}
          </div>
        </>
      )}
      {vista === "datos" && (
        <div>
          <LiveDashboard days={30} initialMetric="cantidad" limit={6} top={5} />
          <div style={{marginTop:32, background:'#f5f5f5', borderRadius:12, padding:24, maxWidth:700, marginLeft:'auto', marginRight:'auto', boxShadow:'0 2px 12px #00336611'}}>
            <h3>Métricas del mes</h3>
            <MetricasPersonalizadas />
          </div>
        </div>
      )}
      {vista === "ventas" && <VentasPanel />}
      {vista === "checkout" && (
        <CarritoPanel
          abierto={true}
          onClose={()=>setVista("catalogo")}
          modoPestana={true}
          onPagar={() => {
            setVentaEnCurso(true);
            setVista("venta");
          }}
        />
      )}
      {vista === "venta" && (
        <FormularioVenta
          carrito={items}
          onSubmit={async ({ nombre, cedula, correo }) => {
            // Enviar venta al backend
            // Refuerza que cada item tenga precio numérico válido
            const itemsConPrecio = items.map(it => ({
              ...it,
              precio: Number(it.precio) > 0 ? Number(it.precio) : 0
            }));
            const res = await fetch("/api/pedidos", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ nombre, cedula, correo, items: itemsConPrecio })
            });
            if (res.ok) {
              clear();
              alert("¡Venta registrada exitosamente!");
              setVista("catalogo");
            } else {
              alert("Error al registrar la venta");
            }
          }}
          onCancel={() => setVista("checkout")}
        />
      )}
      <DetallesProducto producto={productoDetalle} onClose={()=>setProductoDetalle(null)} />
    </div>
  );
}
