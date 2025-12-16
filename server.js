// server.js
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "frontend"), { index: false }));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "frontend", "welcome.html"));
});

app.get("/login", (req, res) => {
    res.sendFile(path.join(__dirname, "frontend", "login.html"));
});

app.get("/admin", (req, res) => {
    res.sendFile(path.join(__dirname, "frontend", "index.html"));
});

// Conexión a MySQL
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "tienda_videojuegos"
});

db.connect(err => {
    if (err) {
        console.error("Error conectando a MySQL:", err);
        return;
    }
    console.log("🔥 Conectado a MySQL");
});

// ==================== PERSONAS ====================
app.get("/api/personas", (req, res) => {
    db.query("SELECT * FROM personas ORDER BY id_persona DESC", (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get("/api/personas/:id", (req, res) => {
    db.query("SELECT * FROM personas WHERE id_persona = ?", [req.params.id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows[0] || {});
    });
});

app.post("/api/personas", (req, res) => {
    const { nombres, apellidos, telefono, direccion, edad, estado } = req.body;
    db.query(
        "INSERT INTO personas (nombres, apellidos, telefono, direccion, edad, estado) VALUES (?, ?, ?, ?, ?, ?)",
        [nombres, apellidos, telefono, direccion, edad, estado || 'Activo'],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ mensaje: "Persona agregada", id: result.insertId });
        }
    );
});

app.put("/api/personas/:id", (req, res) => {
    const { nombres, apellidos, telefono, direccion, edad, estado } = req.body;
    db.query(
        "UPDATE personas SET nombres=?, apellidos=?, telefono=?, direccion=?, edad=?, estado=? WHERE id_persona=?",
        [nombres, apellidos, telefono, direccion, edad, estado, req.params.id],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ mensaje: "Persona actualizada" });
        }
    );
});

app.delete("/api/personas/:id", (req, res) => {
    db.query("DELETE FROM personas WHERE id_persona = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ mensaje: "Persona eliminada" });
    });
});

// ==================== LOGIN ====================
app.post("/api/login", (req, res) => {
    const { nombre_usuario, contraseña } = req.body;

    console.log("Login attempt:", { nombre_usuario, contraseña }); // DEBUG

    if (!nombre_usuario || !contraseña) {
        console.log("Login failed: Missing credentials");
        return res.status(400).json({ error: "Nombre de usuario y contraseña son requeridos" });
    }

    db.query(
        "SELECT * FROM usuarios WHERE nombre_usuario = ? AND contraseña = ?",
        [nombre_usuario, contraseña],
        (err, rows) => {
            if (err) {
                console.error("Login DB Error:", err);
                return res.status(500).json({ error: err.message });
            }

            if (rows.length === 0) {
                console.log("Login failed: Incorrect credentials for", nombre_usuario);
                return res.status(401).json({ error: "Contraseña incorrecta" });
            }

            const usuario = rows[0];
            // No enviar la contraseña en la respuesta
            delete usuario.contraseña;
            console.log("Login success:", usuario.nombre_usuario);
            res.json({
                success: true,
                mensaje: "Inicio de sesión exitoso",
                usuario: usuario
            });
        }
    );
});

// ==================== USUARIOS ====================
app.get("/api/usuarios", (req, res) => {
    db.query(`
        SELECT u.*, p.nombres, p.apellidos 
        FROM usuarios u 
        LEFT JOIN personas p ON u.id_persona = p.id_persona 
        ORDER BY u.id_usuario DESC
    `, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get("/api/usuarios/:id", (req, res) => {
    db.query(`
        SELECT u.*, p.nombres, p.apellidos 
        FROM usuarios u 
        LEFT JOIN personas p ON u.id_persona = p.id_persona 
        WHERE u.id_usuario = ?
    `, [req.params.id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows[0] || {});
    });
});

app.post("/api/usuarios", (req, res) => {
    const { id_persona, nombre_usuario, contraseña, email, direccion } = req.body;
    db.query(
        "INSERT INTO usuarios (id_persona, nombre_usuario, contraseña, email, direccion) VALUES (?, ?, ?, ?, ?)",
        [id_persona, nombre_usuario, contraseña, email, direccion],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ mensaje: "Usuario agregado", id: result.insertId });
        }
    );
});

app.put("/api/usuarios/:id", (req, res) => {
    const { id_persona, nombre_usuario, contraseña, email, direccion } = req.body;
    const updateQuery = contraseña
        ? "UPDATE usuarios SET id_persona=?, nombre_usuario=?, contraseña=?, email=?, direccion=? WHERE id_usuario=?"
        : "UPDATE usuarios SET id_persona=?, nombre_usuario=?, email=?, direccion=? WHERE id_usuario=?";
    const params = contraseña
        ? [id_persona, nombre_usuario, contraseña, email, direccion, req.params.id]
        : [id_persona, nombre_usuario, email, direccion, req.params.id];

    db.query(updateQuery, params, (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ mensaje: "Usuario actualizado" });
    });
});

app.delete("/api/usuarios/:id", (req, res) => {
    db.query("DELETE FROM usuarios WHERE id_usuario = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ mensaje: "Usuario eliminado" });
    });
});

// ==================== CLIENTES ====================
app.get("/api/clientes", (req, res) => {
    db.query(`
        SELECT c.*, u.nombre_usuario, u.email, p.nombres, p.apellidos
        FROM clientes c
        LEFT JOIN usuarios u ON c.id_usuario = u.id_usuario
        LEFT JOIN personas p ON u.id_persona = p.id_persona
        ORDER BY c.id_cliente DESC
    `, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get("/api/clientes/:id", (req, res) => {
    db.query(`
        SELECT c.*, u.nombre_usuario, u.email, p.nombres, p.apellidos
        FROM clientes c
        LEFT JOIN usuarios u ON c.id_usuario = u.id_usuario
        LEFT JOIN personas p ON u.id_persona = p.id_persona
        WHERE c.id_cliente = ?
    `, [req.params.id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows[0] || {});
    });
});

app.post("/api/clientes", (req, res) => {
    const { id_usuario, historial_compra, favoritos, carrito, notificaciones } = req.body;
    db.query(
        "INSERT INTO clientes (id_usuario, historial_compra, favoritos, carrito, notificaciones) VALUES (?, ?, ?, ?, ?)",
        [id_usuario, historial_compra, favoritos, carrito, notificaciones],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ mensaje: "Cliente agregado", id: result.insertId });
        }
    );
});

app.put("/api/clientes/:id", (req, res) => {
    const { id_usuario, historial_compra, favoritos, carrito, notificaciones } = req.body;
    db.query(
        "UPDATE clientes SET id_usuario=?, historial_compra=?, favoritos=?, carrito=?, notificaciones=? WHERE id_cliente=?",
        [id_usuario, historial_compra, favoritos, carrito, notificaciones, req.params.id],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ mensaje: "Cliente actualizado" });
        }
    );
});

app.delete("/api/clientes/:id", (req, res) => {
    db.query("DELETE FROM clientes WHERE id_cliente = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ mensaje: "Cliente eliminado" });
    });
});

// ==================== CATEGORIAS ====================
app.get("/api/categorias", (req, res) => {
    db.query("SELECT * FROM categorias ORDER BY id_categoria DESC", (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get("/api/categorias/:id", (req, res) => {
    db.query("SELECT * FROM categorias WHERE id_categoria = ?", [req.params.id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows[0] || {});
    });
});

app.post("/api/categorias", (req, res) => {
    const { nombre, descripcion } = req.body;
    db.query(
        "INSERT INTO categorias (nombre, descripcion) VALUES (?, ?)",
        [nombre, descripcion],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ mensaje: "Categoría agregada", id: result.insertId });
        }
    );
});

app.put("/api/categorias/:id", (req, res) => {
    const { nombre, descripcion } = req.body;
    db.query(
        "UPDATE categorias SET nombre=?, descripcion=? WHERE id_categoria=?",
        [nombre, descripcion, req.params.id],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ mensaje: "Categoría actualizada" });
        }
    );
});

app.delete("/api/categorias/:id", (req, res) => {
    db.query("DELETE FROM categorias WHERE id_categoria = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ mensaje: "Categoría eliminada" });
    });
});

// ==================== VIDEOJUEGOS ====================
app.get("/api/videojuegos", (req, res) => {
    db.query(`
        SELECT v.*, c.nombre as categoria_nombre
        FROM videojuegos v
        LEFT JOIN categorias c ON v.id_categoria = c.id_categoria
        ORDER BY v.id_juego DESC
    `, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get("/api/videojuegos/:id", (req, res) => {
    db.query(`
        SELECT v.*, c.nombre as categoria_nombre
        FROM videojuegos v
        LEFT JOIN categorias c ON v.id_categoria = c.id_categoria
        WHERE v.id_juego = ?
    `, [req.params.id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows[0] || {});
    });
});

app.post("/api/videojuegos", (req, res) => {
    const { nombre, descripcion, precio, stock, plataforma, fecha_lanzamiento, id_categoria, activo } = req.body;

    // Convertir id_categoria vacío a null
    const categoriaId = (id_categoria === "" || id_categoria === null || id_categoria === undefined) ? null : id_categoria;

    db.query(
        "INSERT INTO videojuegos (nombre, descripcion, precio, stock, plataforma, fecha_lanzamiento, id_categoria, activo) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [nombre, descripcion, precio, stock, plataforma, fecha_lanzamiento || null, categoriaId, activo !== undefined ? activo : 1],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ mensaje: "Videojuego agregado", id: result.insertId });
        }
    );
});

app.put("/api/videojuegos/:id", (req, res) => {
    const { nombre, descripcion, precio, stock, plataforma, fecha_lanzamiento, id_categoria, activo } = req.body;

    // Convertir id_categoria vacío a null
    const categoriaId = (id_categoria === "" || id_categoria === null || id_categoria === undefined) ? null : id_categoria;

    db.query(
        "UPDATE videojuegos SET nombre=?, descripcion=?, precio=?, stock=?, plataforma=?, fecha_lanzamiento=?, id_categoria=?, activo=? WHERE id_juego=?",
        [nombre, descripcion, precio, stock, plataforma, fecha_lanzamiento || null, categoriaId, activo, req.params.id],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ mensaje: "Videojuego actualizado" });
        }
    );
});

app.delete("/api/videojuegos/:id", (req, res) => {
    db.query("DELETE FROM videojuegos WHERE id_juego = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ mensaje: "Videojuego eliminado" });
    });
});

// ==================== PEDIDOS ====================
app.get("/api/pedidos", (req, res) => {
    db.query(`
        SELECT p.*, c.id_cliente, u.nombre_usuario, per.nombres, per.apellidos
        FROM pedidos p
        LEFT JOIN clientes c ON p.id_cliente = c.id_cliente
        LEFT JOIN usuarios u ON c.id_usuario = u.id_usuario
        LEFT JOIN personas per ON u.id_persona = per.id_persona
        ORDER BY p.id_pedido DESC
    `, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get("/api/pedidos/:id", (req, res) => {
    db.query(`
        SELECT p.*, c.id_cliente, u.nombre_usuario, per.nombres, per.apellidos
        FROM pedidos p
        LEFT JOIN clientes c ON p.id_cliente = c.id_cliente
        LEFT JOIN usuarios u ON c.id_usuario = u.id_usuario
        LEFT JOIN personas per ON u.id_persona = per.id_persona
        WHERE p.id_pedido = ?
    `, [req.params.id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows[0] || {});
    });
});

app.post("/api/pedidos", (req, res) => {
    const { id_cliente, estado, total, direccion_envio } = req.body;
    db.query(
        "INSERT INTO pedidos (id_cliente, estado, total, direccion_envio) VALUES (?, ?, ?, ?)",
        [id_cliente, estado || 'Pendiente', total || 0, direccion_envio],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ mensaje: "Pedido agregado", id: result.insertId });
        }
    );
});

app.put("/api/pedidos/:id", (req, res) => {
    const { id_cliente, estado, total, direccion_envio } = req.body;
    db.query(
        "UPDATE pedidos SET id_cliente=?, estado=?, total=?, direccion_envio=? WHERE id_pedido=?",
        [id_cliente, estado, total, direccion_envio, req.params.id],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ mensaje: "Pedido actualizado" });
        }
    );
});

app.delete("/api/pedidos/:id", (req, res) => {
    db.query("DELETE FROM pedidos WHERE id_pedido = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ mensaje: "Pedido eliminado" });
    });
});

// ==================== DETALLE_PEDIDO ====================
app.get("/api/detalle_pedido", (req, res) => {
    const pedidoId = req.query.pedido_id;
    let query = `
        SELECT d.*, v.nombre as juego_nombre, p.id_pedido, p.total as pedido_total
        FROM detalle_pedido d
        LEFT JOIN videojuegos v ON d.id_juego = v.id_juego
        LEFT JOIN pedidos p ON d.id_pedido = p.id_pedido
    `;
    const params = [];
    if (pedidoId) {
        query += " WHERE d.id_pedido = ?";
        params.push(pedidoId);
    }
    query += " ORDER BY d.id_detalle DESC";

    db.query(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get("/api/detalle_pedido/:id", (req, res) => {
    db.query(`
        SELECT d.*, v.nombre as juego_nombre
        FROM detalle_pedido d
        LEFT JOIN videojuegos v ON d.id_juego = v.id_juego
        WHERE d.id_detalle = ?
    `, [req.params.id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows[0] || {});
    });
});

app.post("/api/detalle_pedido", (req, res) => {
    const { id_pedido, id_juego, cantidad, precio_unitario, subtotal } = req.body;
    db.query(
        "INSERT INTO detalle_pedido (id_pedido, id_juego, cantidad, precio_unitario, subtotal) VALUES (?, ?, ?, ?, ?)",
        [id_pedido, id_juego, cantidad, precio_unitario, subtotal],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ mensaje: "Detalle agregado", id: result.insertId });
        }
    );
});

app.put("/api/detalle_pedido/:id", (req, res) => {
    const { id_pedido, id_juego, cantidad, precio_unitario, subtotal } = req.body;
    db.query(
        "UPDATE detalle_pedido SET id_pedido=?, id_juego=?, cantidad=?, precio_unitario=?, subtotal=? WHERE id_detalle=?",
        [id_pedido, id_juego, cantidad, precio_unitario, subtotal, req.params.id],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ mensaje: "Detalle actualizado" });
        }
    );
});

app.delete("/api/detalle_pedido/:id", (req, res) => {
    db.query("DELETE FROM detalle_pedido WHERE id_detalle = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ mensaje: "Detalle eliminado" });
    });
});

// ==================== PAGOS ====================
app.get("/api/pagos", (req, res) => {
    db.query(`
        SELECT pa.*, pe.id_pedido, pe.total as pedido_total, pe.estado as pedido_estado
        FROM pagos pa
        LEFT JOIN pedidos pe ON pa.id_pedido = pe.id_pedido
        ORDER BY pa.id_pago DESC
    `, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get("/api/pagos/:id", (req, res) => {
    db.query(`
        SELECT pa.*, pe.id_pedido, pe.total as pedido_total
        FROM pagos pa
        LEFT JOIN pedidos pe ON pa.id_pedido = pe.id_pedido
        WHERE pa.id_pago = ?
    `, [req.params.id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows[0] || {});
    });
});

app.post("/api/pagos", (req, res) => {
    const { id_pedido, metodo_pago, monto, referencia } = req.body;
    db.query(
        "INSERT INTO pagos (id_pedido, metodo_pago, monto, referencia) VALUES (?, ?, ?, ?)",
        [id_pedido, metodo_pago, monto, referencia],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ mensaje: "Pago agregado", id: result.insertId });
        }
    );
});

app.put("/api/pagos/:id", (req, res) => {
    const { id_pedido, metodo_pago, monto, referencia } = req.body;
    db.query(
        "UPDATE pagos SET id_pedido=?, metodo_pago=?, monto=?, referencia=? WHERE id_pago=?",
        [id_pedido, metodo_pago, monto, referencia, req.params.id],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ mensaje: "Pago actualizado" });
        }
    );
});

app.delete("/api/pagos/:id", (req, res) => {
    db.query("DELETE FROM pagos WHERE id_pago = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ mensaje: "Pago eliminado" });
    });
});

// ==================== OBTENER OPCIONES PARA SELECTS ====================
app.get("/api/opciones/personas", (req, res) => {
    db.query("SELECT id_persona, nombres, apellidos FROM personas ORDER BY nombres", (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get("/api/opciones/usuarios", (req, res) => {
    db.query("SELECT id_usuario, nombre_usuario FROM usuarios ORDER BY nombre_usuario", (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get("/api/opciones/clientes", (req, res) => {
    db.query(`
        SELECT c.id_cliente, u.nombre_usuario, p.nombres, p.apellidos
        FROM clientes c
        LEFT JOIN usuarios u ON c.id_usuario = u.id_usuario
        LEFT JOIN personas p ON u.id_persona = p.id_persona
        ORDER BY u.nombre_usuario
    `, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get("/api/opciones/categorias", (req, res) => {
    db.query("SELECT id_categoria, nombre FROM categorias ORDER BY nombre", (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get("/api/opciones/videojuegos", (req, res) => {
    db.query("SELECT id_juego, nombre FROM videojuegos ORDER BY nombre", (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get("/api/opciones/pedidos", (req, res) => {
    db.query("SELECT id_pedido, id_pedido as display FROM pedidos ORDER BY id_pedido DESC", (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Servidor
app.listen(3000, () => {
    console.log("🚀 Servidor corriendo en http://localhost:3000");
});
