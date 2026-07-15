const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose(); 

const app = express();
app.use(express.urlencoded({ extended: true })); 

const db = new sqlite3.Database('seguridad.db', (err) => {
    if (err) console.error("Error abriendo BD:", err);
    else console.log("Base de datos SQLite conectada.");
});

db.run(`CREATE TABLE IF NOT EXISTS logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fecha_hora TEXT,
    usuario TEXT,
    evento TEXT,
    nivel TEXT,
    detalle TEXT
)`);

let intentosFallidos = 0;
let perfilUsuario = { usuario: "admin", correo: "viejo_correo@gmail.com", rol: "Usuario" };

function guardarLogDB(usuario, evento, nivel, detalle) {
    const fechaHora = new Date().toISOString();
    const query = `INSERT INTO logs (fecha_hora, usuario, evento, nivel, detalle) VALUES (?, ?, ?, ?, ?)`;
    
    db.run(query, [fechaHora, usuario, evento, nivel, detalle], (err) => {
        if (err) {
            console.error("Error al guardar log en BD:", err.message);
        } else {
            console.log(`[${fechaHora}] [${nivel}] ${evento}. Usuario: '${usuario}' | ${detalle}`);
        }
    });
}

app.get('/logs', (req, res) => {
    res.sendFile(path.join(__dirname, 'logs.html'));
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.post('/login', (req, res) => {
    const { usuario, password } = req.body;

    if (usuario === 'admin' && password === '1234') {
        intentosFallidos = 0; 
        
        guardarLogDB(usuario, "Inicio de Sesión", "INFO", "Login exitoso.");
        
        res.redirect('/perfil');
    } else {
        intentosFallidos++; 
        let motivo = usuario !== 'admin' ? "Usuario no registrado" : "Contraseña incorrecta";
        
        guardarLogDB(usuario, "Fallo de Autenticación", "ERROR", `Motivo: ${motivo} | Intento No: ${intentosFallidos}`);
        
        res.status(401).json({ error: 'Credenciales incorrectas' });
    }
});

app.get('/perfil', (req, res) => {
    res.sendFile(path.join(__dirname, 'perfil.html'));
});

app.post('/actualizar-perfil', (req, res) => {
    const { nuevo_correo } = req.body;
    const valorAnterior = perfilUsuario.correo;
    perfilUsuario.correo = nuevo_correo;

    guardarLogDB(perfilUsuario.usuario, "Modificación de Perfil", "DEBUG", `Campo correo: '${valorAnterior}' -> '${nuevo_correo}'`);
    
    res.send(`<h1>Perfil Actualizado</h1><p>El correo fue modificado temporalmente.</p><a href="/perfil">Volver al perfil</a>`);
});

app.get('/panel-admin', (req, res) => {
    if (perfilUsuario.rol !== "Administrador") {
        
        guardarLogDB(perfilUsuario.usuario, "Violación de Acceso", "WARNING", `Intento de acceso no autorizado a /panel-admin con rol ${perfilUsuario.rol}`);
        
        return res.status(403).send('<h1>Error 403: Acceso Denegado.</h1><a href="/perfil">Regresar</a>');
    }
    res.send('<h1>Panel de Administración Secreto</h1>');
});

app.get('/ver-logs-sql', (req, res) => {
    db.all(`SELECT * FROM logs`, [], (err, filas) => {
        if (err) return res.status(500).send("Error al consultar la BD");
        res.json(filas); 
    });
});

app.listen(3000, () => {
    console.log('Servidor corriendo en http://localhost:3000');
});