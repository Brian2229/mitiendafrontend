import React, { useEffect, useState } from "react";
import { listProducts, createProduct, deleteProduct, updateProduct } from "../servicios/api_admin.js";

export default function AdminProductos() {
  const [productos, setProductos] = useState([]);
  const [editando, setEditando] = useState(null); // id o null
  const [nuevo, setNuevo] = useState({ titulo: "", precio: "", imagen: "", caracteristicas: "" });
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function cargar() {
    setCargando(true);
    try {
      setProductos(await listProducts());
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }
  useEffect(() => { cargar(); }, []);

  async function handleCrear(e) {
    e.preventDefault();
    setError("");
    try {
      await createProduct({ ...nuevo, caracteristicas: nuevo.caracteristicas.split(",").map(s=>s.trim()).filter(Boolean) });
      setNuevo({ titulo: "", precio: "", imagen: "", caracteristicas: "" });
      cargar();
    } catch (e) { setError(e.message); }
  }

  async function handleEliminar(id) {
    if (!window.confirm("¿Eliminar producto?")) return;
    try {
      await deleteProduct(id);
      cargar();
    } catch (e) { setError(e.message); }
  }

  async function handleEditar(id, campos) {
    try {
      // Si caracteristicas es array, convertir a string JSON
      let camposEdit = { ...campos };
      if (Array.isArray(camposEdit.caracteristicas)) {
        camposEdit.caracteristicas = JSON.stringify(camposEdit.caracteristicas);
      }
      await updateProduct(id, camposEdit);
      setEditando(null);
      cargar();
    } catch (e) { setError(e.message); }
  }

  return (
    <div style={{marginTop:24}}>
      <h3>Gestión de productos</h3>
      <form onSubmit={handleCrear} style={{display:'flex',gap:8,marginBottom:16,flexWrap:'wrap'}}>
        <input required placeholder="Título" value={nuevo.titulo} onChange={e=>setNuevo(v=>({...v,titulo:e.target.value}))} />
        <input required type="number" min={0} placeholder="Precio" value={nuevo.precio} onChange={e=>setNuevo(v=>({...v,precio:e.target.value}))} />
        <input placeholder="URL Imagen" value={nuevo.imagen} onChange={e=>setNuevo(v=>({...v,imagen:e.target.value}))} />
        <input placeholder="Características (coma)" value={nuevo.caracteristicas} onChange={e=>setNuevo(v=>({...v,caracteristicas:e.target.value}))} />
        <button type="submit">Crear</button>
      </form>
      {error && <div style={{color:'#d32f2f',marginBottom:8}}>{error}</div>}
      {cargando ? <div>Cargando...</div> : (
        <table style={{width:'100%',background:'#f8fafc',borderRadius:8,boxShadow:'0 1px 8px #00336611',fontSize:15}}>
          <thead><tr><th>ID</th><th>Título</th><th>Precio</th><th>Imagen</th><th>Características</th><th></th></tr></thead>
          <tbody>
            {productos.map(p => editando===p.id ? (
              <tr key={p.id} style={{background:'#fffbe7'}}>
                <td>{p.id}</td>
                <td><input value={p.titulo} onChange={e=>setProductos(ps=>ps.map(x=>x.id===p.id?{...x,titulo:e.target.value}:x))} /></td>
                <td><input type="number" value={p.precio} onChange={e=>setProductos(ps=>ps.map(x=>x.id===p.id?{...x,precio:e.target.value}:x))} /></td>
                <td><input value={p.imagen||""} onChange={e=>setProductos(ps=>ps.map(x=>x.id===p.id?{...x,imagen:e.target.value}:x))} /></td>
                <td><input value={Array.isArray(p.caracteristicas)?p.caracteristicas.join(", "):p.caracteristicas||""} onChange={e=>setProductos(ps=>ps.map(x=>x.id===p.id?{...x,caracteristicas:e.target.value.split(",").map(s=>s.trim()).filter(Boolean)}:x))} /></td>
                <td>
                  <button onClick={()=>handleEditar(p.id,{
                    titulo:p.titulo, precio:p.precio, imagen:p.imagen, caracteristicas:p.caracteristicas
                  })}>Guardar</button>
                  <button onClick={()=>setEditando(null)}>Cancelar</button>
                </td>
              </tr>
            ) : (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.titulo}</td>
                <td>{p.precio}</td>
                <td>
                  {p.imagen ? (
                    <>
                      <a href={p.imagen} target="_blank" rel="noopener noreferrer">Ver</a>
                      <br />
                      <img src={p.imagen} alt="img" style={{maxWidth:60,maxHeight:40,marginTop:2,borderRadius:4,boxShadow:'0 1px 4px #0002'}} onError={e=>e.target.style.display='none'} />
                    </>
                  ) : ""}
                </td>
                <td>{Array.isArray(p.caracteristicas)?p.caracteristicas.join(", "):p.caracteristicas}</td>
                <td>
                  <button onClick={()=>setEditando(p.id)}>Editar</button>
                  <button onClick={()=>handleEliminar(p.id)} style={{color:'#d32f2f'}}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
