import React, { useState } from "react";

export default function FiltrosTienda({ onBuscar, onFiltrarMarca, onFiltrarPrecio }) {
  const [busqueda, setBusqueda] = useState("");
  const [marca, setMarca] = useState("");
  const [precio, setPrecio] = useState("");

  return (
    <form style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap", alignItems: "center" }}
      onSubmit={e => { e.preventDefault(); onBuscar(busqueda); }}>
      <input
        type="text"
        placeholder="Buscar por nombre..."
        value={busqueda}
        onChange={e => setBusqueda(e.target.value)}
        style={{ padding: 8, borderRadius: 8, border: "1px solid #bbb", fontSize: 16, minWidth: 180 }}
      />
      <select value={marca} onChange={e => { setMarca(e.target.value); onFiltrarMarca(e.target.value); }} style={{ padding: 8, borderRadius: 8, fontSize: 16 }}>
        <option value="">Todas las marcas</option>
        <option value="Yamaha">Yamaha</option>
        <option value="Honda">Honda</option>
        <option value="BMW">BMW</option>
        <option value="Ducati">Ducati</option>
      </select>
      <select value={precio} onChange={e => { setPrecio(e.target.value); onFiltrarPrecio(e.target.value); }} style={{ padding: 8, borderRadius: 8, fontSize: 16 }}>
        <option value="">Todos los precios</option>
        <option value="1">Menos de $10M</option>
        <option value="2">$10M - $30M</option>
        <option value="3">$30M - $60M</option>
        <option value="4">Más de $60M</option>
      </select>
      <button type="submit" style={{ padding: "8px 18px", borderRadius: 8, background: "#0050b3", color: "#fff", border: "none", fontWeight: 700, fontSize: 16 }}>
        Buscar
      </button>
    </form>
  );
}
