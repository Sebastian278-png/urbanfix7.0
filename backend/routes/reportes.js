const express = require("express");
const router = express.Router();
const db = require("../config/database"); // Tu conexión MySQL
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// 1. Asegurarse de que la carpeta uploads existe
const uploadsDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log("📁 Carpeta 'uploads' creada.");
}

// 2. Configuración de almacenamiento con multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});

const upload = multer({ storage });

// 3. Ruta para crear un nuevo reporte
router.post("/", upload.array("files"), async (req, res) => {
  try {
    const { descripcion, ubicacion, id_usuario, id_tipo_bache } = req.body;

    // ✅ AGREGADO: Debugging completo
    console.log("📨 Body recibido:", req.body);
    console.log("📁 Archivos recibidos:", req.files ? req.files.length : 0);
    console.log("🔍 Campos individuales:", {
      descripcion: descripcion,
      ubicacion: ubicacion,
      id_usuario: id_usuario,
      id_tipo_bache: id_tipo_bache
    });

    // 3.1 Validar campos obligatorios
    if (!descripcion || !ubicacion || !id_usuario || !id_tipo_bache) {
      console.warn("⚠️ Faltan campos obligatorios:", {
        descripcion: !!descripcion,
        ubicacion: !!ubicacion,
        id_usuario: !!id_usuario,
        id_tipo_bache: !!id_tipo_bache
      });
      return res.status(400).json({ success: false, message: "Faltan campos obligatorios" });
    }

    // 3.2 Convertir tipos correctamente
    const idUsuario = parseInt(id_usuario);
    const idTipoBache = parseInt(id_tipo_bache);

    if (isNaN(idUsuario) || isNaN(idTipoBache)) {
      console.warn("⚠️ id_usuario o id_tipo_bache no son números:", { idUsuario, idTipoBache });
      return res.status(400).json({ success: false, message: "ID de usuario o tipo de bache inválido" });
    }

    const estado = "Pendiente";
    const fecha = new Date();

    // 3.3 Mostrar en consola para debug
    console.log("✅ Reporte recibido:");
    console.log("📦 Campos procesados:", { descripcion, ubicacion, estado, fecha, idUsuario, idTipoBache });
    console.log("🖼 Archivos:", req.files);

    // 3.4 Insertar en base de datos
    db.query(
      `INSERT INTO reportes (descripcion, ubicacion, estado, fecha, id_usuario, id_tipo_bache)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [descripcion, ubicacion, estado, fecha, idUsuario, idTipoBache],
      (err, result) => {
        if (err) {
          console.error("❌ Error al insertar reporte en MySQL:");
          console.error("SQL Error:", err.sqlMessage || err.message || err);
          console.error("SQL Query:", err.sql);
          return res.status(500).json({ success: false, message: "Error al guardar el reporte" });
        }

        // Éxito
        console.log("✅ Reporte guardado con ID:", result.insertId);
        res.json({ success: true, id: result.insertId });
      }
    );
  } catch (err) {
    console.error("❌ Error interno inesperado:", err);
    console.error("📋 Stack trace:", err.stack);
    res.status(500).json({ success: false, message: "Error interno del servidor" });
  }
});

module.exports = router;