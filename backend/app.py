# --- ENDPOINTS ADMIN: deben ir al final del archivo ---

def registrar_endpoints_admin(app):
    # Endpoint para eliminar producto por id
    @app.delete("/api/productos/<int:pid>")
    def productos_eliminar(pid):
        with get_conn() as conn:
            cur = conn.execute("DELETE FROM productos WHERE id=?", (pid,))
            if cur.rowcount == 0:
                return jsonify({"error": "Producto no encontrado"}), 404
            return jsonify({"ok": True})

    # Endpoint para editar producto por id
    @app.put("/api/productos/<int:pid>")
    def productos_editar(pid):
        data = request.get_json(force=True) or {}
        campos = []
        valores = []
        for campo in ["titulo", "precio", "imagen", "caracteristicas"]:
            if campo in data:
                campos.append(f"{campo}=?")
                valores.append(data[campo])
        if not campos:
            return jsonify({"error": "Nada para actualizar"}), 400
        valores.append(pid)
        with get_conn() as conn:
            conn.execute(f"UPDATE productos SET {', '.join(campos)} WHERE id=?", valores)
            row = conn.execute("SELECT id, titulo, precio, imagen, caracteristicas FROM productos WHERE id=?", (pid,)).fetchone()
            if not row:
                return jsonify({"error": "Producto no encontrado"}), 404
            import json
            prod = dict(row)
            if prod.get("caracteristicas"):
                try:
                    prod["caracteristicas"] = json.loads(prod["caracteristicas"])
                except Exception:
                    pass
            return jsonify(prod)

    # Endpoint para listar pedidos con sus items
    @app.get("/api/pedidos")
    def pedidos_listar():
        with get_conn() as conn:
            pedidos = conn.execute("SELECT * FROM pedidos ORDER BY creado_en DESC").fetchall()
            pedidos = [dict(p) for p in pedidos]
            for p in pedidos:
                items = conn.execute("SELECT pi.*, pr.titulo FROM pedido_items pi JOIN productos pr ON pr.id=pi.producto_id WHERE pedido_id=?", (p["id"],)).fetchall()
                p["items"] = [dict(i) for i in items]
            return jsonify(pedidos)

    # Endpoint para actualizar estado de pedido (entregado/cancelado)
    @app.put("/api/pedidos/<int:pid>")
    def pedidos_actualizar(pid):
        data = request.get_json(force=True) or {}
        estado = data.get("estado")
        if estado not in ("entregado", "cancelado"):
            return jsonify({"error": "Estado inválido"}), 400
        with get_conn() as conn:
            try:
                conn.execute("ALTER TABLE pedidos ADD COLUMN estado TEXT DEFAULT ''")
            except Exception:
                pass
            conn.execute("UPDATE pedidos SET estado=? WHERE id=?", (estado, pid))
            ped = conn.execute("SELECT * FROM pedidos WHERE id=?", (pid,)).fetchone()
            if not ped:
                return jsonify({"error": "Pedido no encontrado"}), 404
            return jsonify(dict(ped))



# Al final del archivo, después de todas las rutas y de la creación de app:


# --- REGISTRO DE ENDPOINTS ADMIN ---


# --- Endpoint para limpiar productos repetidos y asignar imágenes únicas ---




# backend/app.py

import os
import time
import sqlite3
import random
import json
from datetime import datetime, timedelta
from threading import Event as ThreadEvent
from flask import Flask, request, jsonify, Response
from flask_cors import CORS
from werkzeug.exceptions import HTTPException

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH  = os.path.join(BASE_DIR, "tienda.db")


app = Flask(__name__)
CORS(app)
ventas_event = ThreadEvent()

# --- MÉTRICAS PERSONALIZADAS DEL MES ---
@app.get("/api/metricas-mes")
def metricas_mes():
    with get_conn() as conn:
        # Mes actual
        from datetime import datetime
        hoy = datetime.now()
        mes_actual = hoy.strftime("%Y-%m")
        # Ventas del mes actual
        ventas_mes = conn.execute(
            """
            SELECT pi.*, p.nombre, p.correo, pr.titulo, pr.caracteristicas
            FROM pedidos p
            JOIN pedido_items pi ON pi.pedido_id = p.id
            JOIN productos pr ON pr.id = pi.producto_id
            WHERE substr(p.creado_en,1,7)=?
            """, (mes_actual,)
        ).fetchall()
        # Moto más vendida
        from collections import Counter
        motos = [v["titulo"] for v in ventas_mes]
        moto_mas_vendida = Counter(motos).most_common(1)
        # Marca más popular (si hay caracteristicas y alguna es "Marca: ...")
        marcas = []
        for v in ventas_mes:
            carac = v.get("caracteristicas")
            if carac:
                import json
                try:
                    carac_list = json.loads(carac) if isinstance(carac, str) else carac
                    for c in carac_list:
                        if isinstance(c, str) and c.lower().startswith("marca:"):
                            marcas.append(c.split(":",1)[-1].strip())
                except Exception:
                    pass
        marca_mas_popular = Counter(marcas).most_common(1)
        # Cliente top del mes (más compras)
        clientes = [v["nombre"] for v in ventas_mes]
        cliente_top_mes = Counter(clientes).most_common(1)
        # Mes con más ventas históricamente
        meses = conn.execute("SELECT substr(creado_en,1,7) as mes, COUNT(*) as c FROM pedidos GROUP BY mes ORDER BY c DESC").fetchall()
        mes_mas_ventas = meses[0]["mes"] if meses else None
        return {
            "moto_mas_vendida": moto_mas_vendida[0][0] if moto_mas_vendida else None,
            "mes_mas_ventas": mes_mas_ventas,
            "marca_mas_popular": marca_mas_popular[0][0] if marca_mas_popular else None,
            "cliente_top_mes": cliente_top_mes[0][0] if cliente_top_mes else None
        }

# --- REGISTRO DE ENDPOINTS ADMIN ---
registrar_endpoints_admin(app)

def get_conn():
    conn = sqlite3.connect(DB_PATH, timeout=15, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn

@app.errorhandler(Exception)
def handle_any_error(e):
    if isinstance(e, HTTPException):
        return e
    app.logger.exception("Unhandled error")
    return jsonify({"error": type(e).__name__, "message": str(e)}), 500

# Bootstrap DB
with get_conn() as conn:
    conn.execute("PRAGMA journal_mode = WAL;")
    conn.executescript("""
        CREATE TABLE IF NOT EXISTS productos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            titulo TEXT NOT NULL,
            precio REAL NOT NULL
        );
        CREATE TABLE IF NOT EXISTS pedidos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT NOT NULL,

        
            correo TEXT NOT NULL,
            creado_en TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS pedido_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            pedido_id INTEGER NOT NULL,
            producto_id INTEGER NOT NULL,
            cantidad INTEGER NOT NULL,
            precio_unitario REAL NOT NULL,
            FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
            FOREIGN KEY (producto_id) REFERENCES productos(id)
        );
    """)

# --- ACTUALIZACIÓN: Soporte para imagen y caracteristicas ---
# 1. Modificar la tabla productos para agregar columnas imagen y caracteristicas
with get_conn() as conn:
    try:
        conn.execute("ALTER TABLE productos ADD COLUMN imagen TEXT")
    except Exception: pass
    try:
        conn.execute("ALTER TABLE productos ADD COLUMN caracteristicas TEXT")
    except Exception: pass
    conn.commit()

# --- ACTUALIZACIÓN: Soporte para cédula en pedidos ---
with get_conn() as conn:
    try:
        conn.execute("ALTER TABLE pedidos ADD COLUMN cedula TEXT")
    except Exception: pass
    conn.commit()

@app.get("/")
def home():
    return "<h2>API Tienda OK</h2><ul><li>/api/health</li><li>/api/productos</li><li>/api/pedidos (POST)</li><li>/api/ventas-top</li><li>/api/ventas-serie</li><li>/api/seed (POST)</li></ul>"

@app.get("/api/health")
def health():
    return {"ok": True}

# -------- Productos --------
@app.get("/api/productos")
def productos_listar():
    with get_conn() as conn:
        rows = conn.execute("SELECT id, titulo, precio, imagen, caracteristicas FROM productos ORDER BY id").fetchall()
        import json
        productos = []
        for r in rows:
            prod = dict(r)
            if prod.get("caracteristicas"):
                try:
                    prod["caracteristicas"] = json.loads(prod["caracteristicas"])
                except Exception:
                    pass
            productos.append(prod)
        return jsonify(productos)

@app.post("/api/productos")
def productos_crear():
    data = request.get_json(force=True) or {}
    titulo = str(data.get("titulo") or "").strip()
    try:
        precio = float(data.get("precio"))
    except Exception:
        return jsonify({"error": "Precio inválido"}), 400
    imagen = data.get("imagen")
    caracteristicas = data.get("caracteristicas")
    if not titulo:
        return jsonify({"error": "Título requerido"}), 400
    # Guardar caracteristicas como JSON string si es lista
    import json
    if isinstance(caracteristicas, list):
        caracteristicas = json.dumps(caracteristicas, ensure_ascii=False)
    with get_conn() as conn:
        cur = conn.execute(
            "INSERT INTO productos(titulo, precio, imagen, caracteristicas) VALUES(?,?,?,?)",
            (titulo, precio, imagen, caracteristicas)
        )
        new_id = cur.lastrowid
        row = conn.execute("SELECT id, titulo, precio, imagen, caracteristicas FROM productos WHERE id=?", (new_id,)).fetchone()
        # Decodificar caracteristicas si es JSON
        prod = dict(row)
        if prod.get("caracteristicas"):
            try:
                prod["caracteristicas"] = json.loads(prod["caracteristicas"])
            except Exception:
                pass
        return jsonify(prod), 201

# -------- Pedidos (pago simple) --------
@app.post("/api/pedidos")
def pedidos_crear():
    data = request.get_json(force=True) or {}
    nombre = str(data.get("nombre") or "").strip()
    correo = str(data.get("correo") or "").strip()
    cedula = str(data.get("cedula") or "").strip()
    items  = data.get("items") or []
    if not nombre or not correo or not cedula or not isinstance(items, list) or len(items) == 0:
        return jsonify({"error":"Datos incompletos"}), 400

    with get_conn() as conn:
        cur = conn.cursor()
        ts = datetime.now().isoformat(timespec="seconds")
        cur.execute("INSERT INTO pedidos(nombre, correo, cedula, creado_en) VALUES(?,?,?,?)", (nombre, correo, cedula, ts))
        pedido_id = cur.lastrowid

        for it in items:
            pid = it.get("id")
            titulo = str(it.get("titulo") or "").strip()
            qty = int(it.get("qty") or 1)
            try:
                precio_unit = float(it.get("precio") or 0)
            except Exception:
                precio_unit = 0
            if precio_unit <= 0:
                continue  # ignora productos sin precio válido
            # Si el producto no existe, lo crea; si existe, actualiza el precio
            prod_row = None
            if pid is not None:
                prod_row = cur.execute("SELECT id FROM productos WHERE id=?", (int(pid),)).fetchone()
            if prod_row is None and titulo:
                prod_row = cur.execute(
                    "SELECT id FROM productos WHERE lower(trim(titulo))=lower(trim(?))", (titulo,)
                ).fetchone()
            if prod_row is None:
                cur.execute("INSERT INTO productos(titulo, precio) VALUES(?,?)", (titulo, precio_unit))
                producto_id = cur.lastrowid
            else:
                producto_id = prod_row["id"]
                cur.execute("UPDATE productos SET precio=? WHERE id=?", (precio_unit, producto_id))
            cur.execute(
                "INSERT INTO pedido_items(pedido_id, producto_id, cantidad, precio_unitario) VALUES(?,?,?,?)",
                (pedido_id, producto_id, qty, precio_unit)
            )
        conn.commit()
        ventas_event.set()  # notifica dashboards

    return jsonify({"ok": True, "pedido_id": pedido_id})

# -------- Analítica para Recharts --------
@app.get("/api/ventas-top")
def ventas_top():
    try:
        days = int(request.args.get("days", 30))
        metric = request.args.get("metric", "cantidad")
        limit = int(request.args.get("limit", 6))
        if metric not in ("cantidad","ingreso"):
            metric = "cantidad"
    except Exception:
        return jsonify({"error":"params inválidos"}), 400

    with get_conn() as conn:
        rows = conn.execute(
            """
                SELECT prod.titulo AS titulo,
                       SUM(pi.cantidad) AS cantidad,
                       SUM(pi.cantidad * pi.precio_unitario) AS ingreso
                FROM pedidos ped
                JOIN pedido_items pi ON pi.pedido_id = ped.id
                JOIN productos prod  ON prod.id = pi.producto_id
                WHERE ped.creado_en >= DATETIME('now', ?)
                GROUP BY prod.titulo
                ORDER BY CASE WHEN ?='cantidad' THEN SUM(pi.cantidad)
                              ELSE SUM(pi.cantidad * pi.precio_unitario) END DESC
                LIMIT ?
            """, (f"-{days} days", metric, limit)
        ).fetchall()
    return jsonify([dict(r) for r in rows])

@app.get("/api/ventas-serie")
def ventas_serie():
    try:
        days = int(request.args.get("days", 30))
        metric = request.args.get("metric", "cantidad")
        top_n = int(request.args.get("top", 5))
        if metric not in ("cantidad","ingreso"):
            metric = "cantidad"
    except Exception:
        return jsonify({"error":"params inválidos"}), 400

    with get_conn() as conn:
        top_rows = conn.execute(
            """
            SELECT prod.titulo AS titulo,
                   SUM(pi.cantidad) AS cantidad,
                   SUM(pi.cantidad * pi.precio_unitario) AS ingreso
            FROM pedidos ped
            JOIN pedido_items pi ON pi.pedido_id = ped.id
            JOIN productos prod  ON prod.id = pi.producto_id
            WHERE ped.creado_en >= DATETIME('now', ?)
            GROUP BY prod.titulo
            ORDER BY CASE WHEN ?='cantidad' THEN SUM(pi.cantidad)
                          ELSE SUM(pi.cantidad * pi.precio_unitario) END DESC
            LIMIT ?
            """, (f"-{days} days", metric, top_n)
        ).fetchall()
        top_titulos = [r["titulo"] for r in top_rows]
        if not top_titulos:
            return jsonify({"labels": [], "series": []})

        qmarks = ",".join(["?"]*len(top_titulos))
        detalle = conn.execute(
            f"""
            SELECT DATE(ped.creado_en) AS fecha, prod.titulo AS titulo,
                   SUM(pi.cantidad) AS cantidad,
                   SUM(pi.cantidad * pi.precio_unitario) AS ingreso
            FROM pedidos ped
            JOIN pedido_items pi ON pi.pedido_id = ped.id
            JOIN productos prod  ON prod.id = pi.producto_id
            WHERE ped.creado_en >= DATETIME('now', ?) AND prod.titulo IN ({qmarks})
            GROUP BY fecha, titulo
            ORDER BY fecha ASC, titulo ASC
            """, (f"-{days} days", *top_titulos)
        ).fetchall()

    from collections import defaultdict, OrderedDict
    by_title = defaultdict(lambda: OrderedDict())
    fechas_set = set()
    for r in detalle:
        f = r["fecha"]; t = r["titulo"]; val = r[metric]
        fechas_set.add(f); by_title[t][f] = float(val or 0.0)

    labels = sorted(list(fechas_set))
    series = []
    for t in top_titulos:
        od = by_title.get(t, {})
        data = [float(od.get(f, 0.0)) for f in labels]
        series.append({"titulo": t, "data": data})
    return jsonify({"labels": labels, "series": series})

# -------- SSE: refresco en vivo --------
@app.get("/api/ventas-sse")
def ventas_sse():
    def generate():
        yield "retry: 3000\n\n"
        yield f"data: {int(time.time())}\n\n"
        while True:
            ventas_event.wait(timeout=60)
            ventas_event.clear()
            yield f"data: {int(time.time())}\n\n"
    headers = {"Cache-Control": "no-cache", "X-Accel-Buffering": "no"}
    return Response(generate(), mimetype="text/event-stream", headers=headers)

# -------- Seed de datos --------
@app.post("/api/seed")
def seed():
    titles = ["Leggings Pro", "Top Compresión", "Jogger Fit", "Short Runner", "Camiseta Dry"]
    precios = [120000, 90000, 135000, 80000, 70000]
    hoy = datetime.now()

    with get_conn() as conn:
        cur = conn.cursor()
        for t, p in zip(titles, precios):
            cur.execute("INSERT INTO productos(titulo, precio) VALUES(?,?)", (t, p))
        for _ in range(12):
            fecha = (hoy - timedelta(days=random.randint(0, 14))).replace(hour=12, minute=0, second=0)
            cur.execute("INSERT INTO pedidos(nombre, correo, creado_en) VALUES(?,?,?)",
                        (f"Cliente {_+1}", f"c{_+1}@mail.com", fecha.isoformat(timespec="seconds")))
            pedido_id = cur.lastrowid
            for __ in range(random.randint(1, 3)):
                prod = cur.execute("SELECT id, precio FROM productos ORDER BY RANDOM() LIMIT 1").fetchone()
                qty = random.randint(1, 4)
                cur.execute(
                    "INSERT INTO pedido_items(pedido_id, producto_id, cantidad, precio_unitario) VALUES(?,?,?,?)",
                    (pedido_id, prod["id"], qty, prod["precio"])
                )
        conn.commit()
    try: ventas_event.set()
    except: pass
    return {"ok": True, "msg": "Sembrado con éxito"}

# --- Ruta temporal para borrar todos los productos, pedidos y items ---
@app.post("/api/borrar-todo-productos")
def borrar_todo_productos():
    with get_conn() as conn:
        conn.execute("DELETE FROM pedido_items")
        conn.execute("DELETE FROM pedidos")
        conn.execute("DELETE FROM productos")
        conn.commit()
    return {"msg": "Todos los productos, pedidos y items han sido eliminados"}

@app.delete("/api/borrar-todo-pedidos")
def borrar_todo_pedidos():
    with get_conn() as conn:
        conn.execute("DELETE FROM pedido_items")
        conn.execute("DELETE FROM pedidos")
        conn.commit()
    return jsonify({"ok": True})

@app.post("/api/cargar-productos")
def cargar_productos():
    data = request.get_json(force=True) or []
    if not isinstance(data, list):
        return jsonify({"error": "Se espera una lista de productos"}), 400
    import json
    insertados = 0
    with get_conn() as conn:
        for prod in data:
            try:
                titulo = str(prod.get("titulo") or "").strip()
                marca = str(prod.get("marca") or "").strip()
                precio = float(prod.get("precio") or 0)
                imagen = prod.get("imagen")
                caracteristicas = prod.get("caracteristicas")
                if isinstance(caracteristicas, list):
                    caracteristicas = json.dumps(caracteristicas, ensure_ascii=False)
                if not titulo or not precio:
                    continue
                # Guardar marca como parte de caracteristicas si no hay columna marca
                if marca:
                    if caracteristicas:
                        try:
                            carac_list = json.loads(caracteristicas)
                        except Exception:
                            carac_list = []
                        if isinstance(carac_list, list):
                            carac_list.insert(0, f"Marca: {marca}")
                            caracteristicas = json.dumps(carac_list, ensure_ascii=False)
                    else:
                        caracteristicas = json.dumps([f"Marca: {marca}"], ensure_ascii=False)
                conn.execute(
                    "INSERT INTO productos (titulo, precio, imagen, caracteristicas) VALUES (?, ?, ?, ?)",
                    (titulo, precio, imagen, caracteristicas)
                )
                insertados += 1
            except Exception as e:
                continue
        conn.commit()
    return jsonify({"ok": True, "insertados": insertados})

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5001, debug=True)
