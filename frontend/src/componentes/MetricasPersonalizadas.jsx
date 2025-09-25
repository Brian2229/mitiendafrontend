import { useEffect, useState } from "react";

export default function MetricasPersonalizadas() {
  const [data, setData] = useState({});
  useEffect(() => {
    fetch("/api/metricas-mes", { headers: { Accept: "application/json" } })
      .then(r => r.json())
      .then(setData)
      .catch(()=>{});
  }, []);
  return (
    <ul style={{fontSize:18, lineHeight:2}}>
      <li><b>Moto más vendida:</b> {data.moto_mas_vendida || "-"}</li>
      <li><b>Mes con más ventas:</b> {data.mes_mas_ventas || "-"}</li>
      <li><b>Marca más popular:</b> {data.marca_mas_popular || "-"}</li>
      <li><b>Cliente top del mes:</b> {data.cliente_top_mes || "-"}</li>
    </ul>
  );
}
