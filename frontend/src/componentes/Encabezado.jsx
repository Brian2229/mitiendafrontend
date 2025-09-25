import { useTheme } from "../context/ThemeContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import LogoutButton from "./LogoutButton.jsx";

export default function Encabezado({ vista, onGoCatalogo, onGoDatos, onGoVentas, onGoCheckout, usuario, onLogout, onGoAdmin }) {
  const { theme, toggleTheme } = useTheme();
  const { count } = useCart();
  const is = (v)=> vista===v;
  // Efecto hover y animación
  const btn = (a)=>({
    opacity:a?0.7:1,
    fontWeight:a?700:500,
    fontSize:20,
    padding:"14px 32px",
    borderRadius:10,
    border:"none",
    background: a ? "#ffb300" : "#ffa726",
    color: "#222",
    cursor: a ? "default" : "pointer",
    margin: "0 8px",
    boxShadow: a ? "none" : "0 2px 8px #ffb30033",
    transition: "background 0.2s, transform 0.2s",
    position: "relative",
    outline: "none"
  });

  // CSS global para hover animado
  if (typeof window !== "undefined") {
    const styleId = "btn-hover-anim-229y";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.innerHTML = `
        nav button:not(:disabled):hover {
          background: #ffd54f !important;
          color: #0050b3 !important;
          transform: translateY(-4px) scale(1.04);
          box-shadow: 0 4px 16px #ffb30055;
        }
      `;
      document.head.appendChild(style);
    }
  }
  const themeBtn = {
    position: "absolute",
    top: 18,
    right: 24,
    background: "#fff",
    color: "#0050b3",
    border: "1px solid #0050b3",
    borderRadius: 20,
    fontSize: 14,
    padding: "4px 14px",
    fontWeight: 600,
    cursor: "pointer",
    zIndex: 1000,
    boxShadow: "0 2px 8px #00336622"
  };

  return (
    <>
      <button style={themeBtn} onClick={toggleTheme} title="Cambiar tema">
        {theme === "dark" ? "☾" : "☀"}
      </button>
      <LogoutButton onLogout={onLogout} usuario={usuario} />
      {usuario && (
        <span style={{position:'absolute', right:260, top:22, color:'#0050b3', fontWeight:600, fontSize:15}}>
          {usuario.nombre || usuario.email}
        </span>
      )}
      <div style={{
        width: "100%",
        background: "#0050b3",
        padding: "36px 0 24px 0",
        borderRadius: "0 0 24px 24px",
        boxShadow: "0 4px 24px 0 rgba(0,0,0,0.08)",
        marginBottom: 0,
        position: "relative"
      }}>
        <h1 style={{
          margin:0,
          fontSize: "4rem",
          color: "#fff",
          letterSpacing:2,
          fontWeight:900,
          textShadow:"0 2px 8px #003366",
          textAlign: "center"
        }}>229Y BIKES</h1>
      </div>
      <nav style={{
        display:"flex",
        justifyContent:"center",
        alignItems:"center",
        gap:24,
        background: "#ffa726",
        padding: "18px 0 18px 0",
        borderRadius: "0 0 18px 18px",
        marginBottom: 32,
        boxShadow: "0 2px 12px #ffb30033"
      }}>
        <button style={btn(is("catalogo"))} onClick={onGoCatalogo} disabled={is("catalogo")}>Inicio</button>
        <button style={btn(is("datos"))} onClick={onGoDatos} disabled={is("datos")}>Datos</button>
        <button style={btn(is("ventas"))} onClick={onGoVentas}>Ventas</button>
        <button style={btn(is("checkout"))} onClick={onGoCheckout}>
          Mi compra
          {count > 0 && (
            <span style={{
              marginLeft: 8,
              background: '#0050b3',
              color: '#fff',
              borderRadius: '50%',
              padding: '2px 10px',
              fontSize: 16,
              fontWeight: 700,
              boxShadow: '0 1px 4px #00336644',
              verticalAlign: 'middle',
              display: 'inline-block',
              minWidth: 24,
              textAlign: 'center',
            }}>{count}</span>
          )}
        </button>
        {usuario?.is_admin === 1 && (
          <button style={btn(is("admin"))} onClick={onGoAdmin}>Admin</button>
        )}
      </nav>
    </>
  );
}
