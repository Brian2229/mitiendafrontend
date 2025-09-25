import React from "react";

export default function LogoutButton({ onLogout, usuario }) {
  if (!usuario) return null;
  return (
    <button
      style={{
        position: "absolute", right: 120, top: 18, background: "#fff", color: "#d32f2f", border: "1px solid #d32f2f", borderRadius: 20, fontSize: 14, padding: "4px 14px", fontWeight: 600, cursor: "pointer", zIndex: 1000, boxShadow: "0 2px 8px #d32f2f22"
      }}
      onClick={onLogout}
      title="Cerrar sesión"
    >
      Cerrar sesión
    </button>
  );
}
