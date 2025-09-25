// src/componentes/DetallesProducto.jsx
import React from "react";

export default function DetallesProducto({ producto, onClose }) {
  if (!producto) return null;
  return (
    <div style={styles.backdrop} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
          <h2 style={{margin:0, color:'#0050b3'}}>{producto.titulo}</h2>
          <button onClick={onClose} style={{background:'#eee',border:'none',borderRadius:8,padding:'4px 14px',fontWeight:700,cursor:'pointer'}}>×</button>
        </div>
        <img src={producto.imagen} alt={producto.titulo} style={{ width: "100%", maxHeight: 220, objectFit: "contain", borderRadius:10, background:'#f4f8ff', marginBottom:16 }} />
        <div style={{marginBottom:12}}>
          <b>Precio:</b> <span style={{fontSize:20,color:'#0050b3',fontWeight:700}}>${new Intl.NumberFormat("es-CO").format(producto.precio)}</span>
        </div>
        <div style={{marginBottom:12}}>
          <b>Características:</b>
          <ul style={{marginTop:6,marginBottom:0,paddingLeft:18}}>
            {producto.caracteristicas?.map((c, i) => <li key={i}>{c}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

const styles = {
  backdrop: { position: "fixed", inset: 0, background: "rgba(0,0,0,.4)", display: "grid", placeItems: "center", zIndex: 1000 },
  modal: { background: "#fff", padding: 28, borderRadius: 16, minWidth: 340, maxWidth: 420, boxShadow: "0 10px 30px rgba(0,0,0,.2)" }
};
