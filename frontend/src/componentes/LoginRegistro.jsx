import React, { useState } from "react";

export default function LoginRegistro({ onLogin }) {
  const [modo, setModo] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nombre, setNombre] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setCargando(true);
    const url = modo === "login" ? "/api/login" : "/api/registro";
    const body = modo === "login"
      ? { email, password }
      : { email, password, nombre };
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error");
      if (modo === "login") {
        onLogin && onLogin(data.user);
      } else {
        setModo("login");
        setError("Registro exitoso. Inicia sesión.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div style={{ maxWidth: 340, margin: "40px auto", padding: 24, background: "#fff", borderRadius: 8, boxShadow: "0 2px 8px #0001" }}>
      <h2 style={{ textAlign: "center" }}>{modo === "login" ? "Iniciar sesión" : "Registrarse"}</h2>
      <form onSubmit={handleSubmit}>
        {modo === "registro" && (
          <input
            type="text"
            placeholder="Nombre"
            value={nombre}
            onChange={e => setNombre(e.target.value)}
            style={{ width: "100%", marginBottom: 8, padding: 8 }}
            autoFocus
          />
        )}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          style={{ width: "100%", marginBottom: 8, padding: 8 }}
          autoFocus={modo === "login"}
        />
        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={e => setPassword(e.target.value)}
          style={{ width: "100%", marginBottom: 8, padding: 8 }}
        />
        {error && <div style={{ color: "#d32f2f", marginTop: 10, textAlign: "center" }}>{error}</div>}
        <button type="submit" style={{ width: "100%", padding: 10, background: "#1976d2", color: "#fff", border: 0, borderRadius: 4, fontWeight: 600, marginBottom: 8 }} disabled={cargando}>
          {cargando ? "Cargando..." : modo === "login" ? "Entrar" : "Registrarse"}
        </button>
        <button
          type="button"
          style={{ width: "100%", padding: 8, background: "#eee", color: "#0050b3", border: "none", borderRadius: 6, fontWeight: 600, fontSize: 15 }}
          onClick={() => setModo(modo === "login" ? "registro" : "login")}
        >
          {modo === "login" ? "¿No tienes cuenta? Regístrate" : "¿Ya tienes cuenta? Inicia sesión"}
        </button>
      </form>
    </div>
  );
}
