import React from "react";

export default function BannerPromo() {
  return (
    <div style={{
      background: "linear-gradient(90deg,#0050b3 60%,#ffa726 100%)",
      color: "#fff",
      borderRadius: 18,
      padding: "32px 24px",
      margin: "32px 0 24px 0",
      textAlign: "center",
      fontSize: 28,
      fontWeight: 800,
      letterSpacing: 1,
      boxShadow: "0 4px 24px #00336622"
    }}>
      ¡Aprovecha nuestras promociones de septiembre!<br/>
      <span style={{ fontSize: 20, fontWeight: 500 }}>
        Hasta 20% de descuento en referencias seleccionadas y envío gratis en compras mayores a $50.000.000
      </span>
    </div>
  );
}
