import React from "react";

import AdminProductos from "./AdminProductos.jsx";
import AdminVentas from "./AdminVentas.jsx";

export default function AdminPanel() {
  return (
    <div style={{maxWidth:900, margin:'40px auto', background:'#fff', borderRadius:12, boxShadow:'0 2px 12px #00336611', padding:32}}>
      <h2 style={{textAlign:'center', color:'#0050b3'}}>Panel de Administración</h2>
      <AdminProductos />
      <AdminVentas />
    </div>
  );
}
