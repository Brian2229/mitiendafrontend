import React, { useState } from "react";

export default function FormularioVenta({ carrito, onSubmit, onCancel }) {
  const [nombre, setNombre] = useState("");
  const [cedula, setCedula] = useState("");
  const [correo, setCorreo] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!nombre || !cedula || !correo) {
      setError("Todos los campos son obligatorios");
      return;
    }
    setError("");
    onSubmit({ nombre, cedula, correo });
  }

  return (
    <div style={{
      background: "#fff",
      borderRadius: 16,
      boxShadow: "0 4px 24px #00336622",
      maxWidth: 480,
      margin: "48px auto",
      padding: 32,
      fontFamily: "system-ui,sans-serif"
    }}>
      <h2 style={{textAlign:"center", color:"#0050b3", fontWeight:800}}>Formulario de Venta</h2>
      <form onSubmit={handleSubmit}>
        <div style={{marginBottom:18}}>
          <label>Nombre</label><br/>
          <input type="text" value={nombre} onChange={e=>setNombre(e.target.value)} style={{width:"100%",padding:8,borderRadius:8,border:"1px solid #ccc"}} />
        </div>
        <div style={{marginBottom:18}}>
          <label>Cédula</label><br/>
          <input type="text" value={cedula} onChange={e=>setCedula(e.target.value)} style={{width:"100%",padding:8,borderRadius:8,border:"1px solid #ccc"}} />
        </div>
        <div style={{marginBottom:18}}>
          <label>Correo</label><br/>
          <input type="email" value={correo} onChange={e=>setCorreo(e.target.value)} style={{width:"100%",padding:8,borderRadius:8,border:"1px solid #ccc"}} />
        </div>
        {error && <div style={{color:"#d32f2f",marginBottom:12}}>{error}</div>}
        <button type="submit" style={{background:"#0050b3",color:"#fff",padding:"10px 32px",borderRadius:8,border:"none",fontWeight:700,fontSize:18,cursor:"pointer",marginRight:12}}>Confirmar venta</button>
        <button type="button" onClick={onCancel} style={{background:"#eee",color:"#222",padding:"10px 24px",borderRadius:8,border:"none",fontWeight:600,fontSize:16,cursor:"pointer"}}>Cancelar</button>
      </form>
      <div style={{marginTop:32}}>
        <h4>Resumen de compra</h4>
        <ul>
          {carrito.map((item, i) => (
            <li key={i}>{item.titulo} x {item.qty} - ${item.precio * item.qty}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
