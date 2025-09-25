import React, { useEffect, useState } from "react";
import { listPedidos, updatePedido } from "../servicios/api_admin_pedidos.js";

export default function AdminVentas() {
  const [pedidos, setPedidos] = useState([]);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function cargar() {
    setCargando(true);
    try {
      setPedidos(await listPedidos());
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }
  useEffect(() => { cargar(); }, []);

  async function cambiarEstado(id, estado) {
    try {
      await updatePedido(id, estado);
      cargar();
    } catch (e) { setError(e.message); }
  }

  return (
    <div style={{marginTop:40}}>
      <h3>Gestión de ventas y pedidos</h3>
      {error && <div style={{color:'#d32f2f',marginBottom:8}}>{error}</div>}
      {cargando ? <div>Cargando...</div> : (
        <table style={{width:'100%',background:'#f8fafc',borderRadius:8,boxShadow:'0 1px 8px #00336611',fontSize:15}}>
          <thead><tr><th>ID</th><th>Cliente</th><th>Correo</th><th>Fecha</th><th>Estado</th><th>Productos</th><th></th></tr></thead>
          <tbody>
            {pedidos.map(p => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.nombre}</td>
                <td>{p.correo}</td>
                <td>{p.creado_en?.slice(0,16).replace('T',' ')}</td>
                <td>{p.estado || "pendiente"}</td>
                <td>
                  <ul style={{margin:0,padding:0,listStyle:'none'}}>
                    {p.items?.map(i => (
                      <li key={i.id}>{i.titulo} x{i.cantidad} <span style={{color:'#888'}}>(${i.precio_unitario})</span></li>
                    ))}
                  </ul>
                </td>
                <td>
                  <button onClick={()=>cambiarEstado(p.id,"entregado")} disabled={p.estado==="entregado"}>Entregado</button>
                  <button onClick={()=>cambiarEstado(p.id,"cancelado")} disabled={p.estado==="cancelado"} style={{color:'#d32f2f'}}>Cancelar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
