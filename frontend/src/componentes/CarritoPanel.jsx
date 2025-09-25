
import { useMemo, useState } from "react";
import { useCart } from "../context/CartContext.jsx";
import ItemCarrito from "./ItemCarrito.jsx";
import Checkout from "./Checkout.jsx";

export default function CarritoPanel({ abierto, onClose, modoPestana, onPagar }) {
  const { items, remove, clear, inc, dec, total } = useCart();
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  function onSuccess(pedidoId) {
    clear();
    alert("Pedido #" + pedidoId + " creado. ¡Gracias!");
  }

  if (modoPestana) {
    return (
      <section style={{ maxWidth: 500, margin: "32px auto", background: "#fff", borderRadius: 16, boxShadow: "0 2px 16px #00336622", padding: 24 }}>
        <header style={{ ...styles.header, marginBottom: 24 }}>
          <h2 style={{ margin:0, fontSize: "2rem", color: "#003366" }}>Mi compra</h2>
          <button onClick={onClose} style={{ fontSize: 18, background: "#eee", border: "none", borderRadius: 8, padding: "6px 16px", cursor: "pointer" }}>Volver</button>
        </header>
        {items.length === 0 ? (
          <p>Tu carrito está vacío.</p>
        ) : (
          <div style={{ display:"grid", gap:12 }}>
            {items.map(it => (
              <ItemCarrito
                key={it.id ?? it.titulo}
                item={it}
                onRemove={() => remove(it)}
                onInc={() => inc(it)}
                onDec={() => dec(it)}
              />
            ))}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <button onClick={clear}>Vaciar</button>
              <div>Total: <b>${new Intl.NumberFormat("es-CO").format(total)}</b></div>
            </div>
            <button
              onClick={() => {
                if (onPagar) {
                  onPagar();
                } else {
                  setCheckoutOpen(true);
                }
              }}
              style={styles.payBtn}
            >
              Pagar
            </button>
          </div>
        )}
        <Checkout abierto={checkoutOpen} onClose={()=>setCheckoutOpen(false)} items={items} total={total} onSuccess={onSuccess} />
      </section>
    );
  }
  // ...modal lateral original
  return (
    <>
      {abierto && (
        <aside style={styles.panel}>
          <header style={styles.header}>
            <h3 style={{ margin:0 }}>Tu carrito</h3>
            <button onClick={onClose}>Cerrar</button>
          </header>
          {items.length === 0 ? (
            <p>Está vacío.</p>
          ) : (
            <div style={{ display:"grid", gap:12 }}>
              {items.map(it => (
                <ItemCarrito
                  key={it.id ?? it.titulo}
                  item={it}
                  onRemove={() => remove(it)}
                  onInc={() => inc(it)}
                  onDec={() => dec(it)}
                />
              ))}
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <button onClick={clear}>Vaciar</button>
                <div>Total: <b>${new Intl.NumberFormat("es-CO").format(total)}</b></div>
              </div>
              <button
                onClick={() => {
                  if (onPagar) {
                    onPagar();
                  } else {
                    setCheckoutOpen(true);
                  }
                }}
                style={styles.payBtn}
              >
                Pagar
              </button>
            </div>
          )}
        </aside>
      )}
      <Checkout abierto={checkoutOpen} onClose={()=>setCheckoutOpen(false)} items={items} total={total} onSuccess={onSuccess} />
    </>
  );
}

const styles = {
  panel: { position:"fixed", right:0, top:0, bottom:0, width:360, background:"#fff", boxShadow:"-8px 0 24px rgba(0,0,0,.1)", padding:16, zIndex:999 },
  header:{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 },
  payBtn:{ background:"#16a34a", color:"#fff", border:"none", padding:"10px 12px", borderRadius:8 }
};
